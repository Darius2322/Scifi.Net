import { supabase } from '@/lib/supabase';
import type { Voucher, VoucherStatus, GenerateVouchersInput, VoucherLogEntry } from '@/types/voucher';

// Matches the real schema. No RPCs exist besides the `prevent_voucher_reuse`
// trigger, so writes go straight to the tables — consistent with the
// current RLS (`auth.role() = 'authenticated'` on everything). The trigger
// blocks re-assigning a voucher whose status is already 'sent', so
// `assignVoucher` only ever targets 'available' vouchers.

export interface VoucherFilters {
  search?: string;
  status?: VoucherStatus | 'all';
  page?: number;
  pageSize?: number;
}

export interface VoucherPage {
  vouchers: Voucher[];
  total: number;
}

function mapRow(row: any): Voucher {
  return {
    id: row.id,
    voucherCode: row.voucher_code,
    packageName: row.package_name,
    duration: row.duration,
    durationDays: row.duration_days,
    status: row.status,
    expiryDate: row.expiry_date,
    expiresAt: row.expires_at,
    assignedAgentId: row.assigned_agent_id,
    assignedAgentName: row.agents?.full_name ?? null,
    sentAt: row.sent_at,
    dateAdded: row.date_added,
    createdAt: row.created_at,
    faultReason: row.fault_reason,
    faultAt: row.fault_at,
  };
}

export async function fetchVouchers(filters: VoucherFilters = {}): Promise<VoucherPage> {
  const { search = '', status = 'all', page = 1, pageSize = 25 } = filters;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('vouchers')
    .select('*, agents(full_name)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (status !== 'all') query = query.eq('status', status);
  if (search) query = query.or(`voucher_code.ilike.%${search}%,package_name.ilike.%${search}%`);

  const { data, error, count } = await query;
  if (error) throw error;

  return { vouchers: (data ?? []).map(mapRow), total: count ?? 0 };
}

export async function fetchVoucherById(id: string): Promise<Voucher> {
  const { data, error } = await supabase.from('vouchers').select('*, agents(full_name)').eq('id', id).single();
  if (error) throw error;
  return mapRow(data);
}

export async function fetchVoucherLogs(voucherId: string): Promise<VoucherLogEntry[]> {
  const { data, error } = await supabase
    .from('voucher_logs')
    .select('id, voucher_id, agent_id, action, performed_by, timestamp')
    .eq('voucher_id', voucherId)
    .order('timestamp', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r: any) => ({
    id: r.id,
    voucherId: r.voucher_id,
    agentId: r.agent_id,
    action: r.action,
    performedBy: r.performed_by,
    timestamp: r.timestamp,
  }));
}

function randomVoucherCode(): string {
  // No unique constraint is visible in the schema dump we have — this
  // generates a large enough random space to make collisions practically
  // unlikely, but if you have a real uniqueness requirement, add a unique
  // index on vouchers.voucher_code and handle 23505 errors here.
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 10; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return `SFN-${code.slice(0, 5)}-${code.slice(5)}`;
}

/**
 * Generates `quantity` vouchers as individual rows (no batch table exists).
 * Each insert is logged to voucher_logs with action 'generated'.
 */
export async function generateVouchers(
  input: GenerateVouchersInput,
  performedBy: string
): Promise<Voucher[]> {
  const rows = Array.from({ length: input.quantity }, () => ({
    voucher_code: randomVoucherCode(),
    package_name: input.packageName,
    duration: input.duration,
    duration_days: input.durationDays,
    expiry_date: input.expiryDate ?? null,
    status: 'available',
  }));

  const { data, error } = await supabase.from('vouchers').insert(rows).select('*');
  if (error) throw error;

  const logs = (data ?? []).map((v: any) => ({
    voucher_id: v.id,
    action: 'generated',
    performed_by: performedBy,
  }));
  if (logs.length > 0) {
    const { error: logError } = await supabase.from('voucher_logs').insert(logs);
    if (logError) {
      // Vouchers were created successfully; the audit trail write failing
      // shouldn't roll that back or be reported as a full failure — but it
      // should be visible somewhere.
      // eslint-disable-next-line no-console
      console.error('Vouchers generated but voucher_logs insert failed', logError);
    }
  }

  return (data ?? []).map(mapRow);
}

/** Assigns and sends a voucher to an agent in one step, matching the DB trigger's expectations. */
export async function assignVoucherToAgent(
  voucherId: string,
  agentId: string,
  performedBy: string
): Promise<void> {
  const { error } = await supabase
    .from('vouchers')
    .update({ assigned_agent_id: agentId, status: 'sent', sent_at: new Date().toISOString() })
    .eq('id', voucherId)
    .eq('status', 'available'); // belt-and-suspenders alongside the DB trigger
  if (error) throw error;

  const { error: logError } = await supabase.from('voucher_logs').insert({
    voucher_id: voucherId,
    agent_id: agentId,
    action: 'assigned',
    performed_by: performedBy,
  });
  if (logError) {
    // eslint-disable-next-line no-console
    console.error('Voucher assigned but voucher_logs insert failed', logError);
  }
}

export async function markVoucherFaulty(voucherId: string, reason: string, performedBy: string): Promise<void> {
  const { error } = await supabase
    .from('vouchers')
    .update({ status: 'faulty', fault_reason: reason, fault_at: new Date().toISOString() })
    .eq('id', voucherId);
  if (error) throw error;

  const { error: logError } = await supabase.from('voucher_logs').insert({
    voucher_id: voucherId,
    action: 'marked_faulty',
    performed_by: performedBy,
  });
  if (logError) {
    // eslint-disable-next-line no-console
    console.error('Voucher marked faulty but voucher_logs insert failed', logError);
  }
}
