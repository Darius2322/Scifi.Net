import { supabase } from '@/lib/supabase';
import { genId } from '@/lib/id';
import type { PppoeCustomer, CreatePppoeCustomerInput } from '@/types/customer';

// `pppoe_customers.id` has no DB default (text NOT NULL DEFAULT NULL) — the
// client must generate an id before insert, via genId().

function mapRow(row: any): PppoeCustomer {
  return {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    whatsappNumber: row.whatsapp_number,
    username: row.username,
    region: row.region,
    location: row.location,
    routerAgentId: row.router_agent_id,
    routerAgentName: row.agents?.full_name ?? null,
    monthlyFee: row.monthly_fee,
    lastPay: row.last_pay,
    status: row.status,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

export interface CustomerFilters {
  search?: string;
  status?: string | 'all';
  page?: number;
  pageSize?: number;
}

export interface CustomerPage {
  customers: PppoeCustomer[];
  total: number;
}

export async function fetchCustomers(filters: CustomerFilters = {}): Promise<CustomerPage> {
  const { search = '', status = 'all', page = 1, pageSize = 25 } = filters;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('pppoe_customers')
    .select('*, agents(full_name)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (status !== 'all') query = query.eq('status', status);
  if (search) query = query.or(`full_name.ilike.%${search}%,phone.ilike.%${search}%,username.ilike.%${search}%`);

  const { data, error, count } = await query;
  if (error) throw error;

  return { customers: (data ?? []).map(mapRow), total: count ?? 0 };
}

export async function fetchCustomerById(id: string): Promise<PppoeCustomer> {
  const { data, error } = await supabase.from('pppoe_customers').select('*, agents(full_name)').eq('id', id).single();
  if (error) throw error;
  return mapRow(data);
}

export async function createCustomer(input: CreatePppoeCustomerInput): Promise<{ id: string }> {
  const id = genId('cust');
  const { error } = await supabase.from('pppoe_customers').insert({
    id,
    full_name: input.fullName,
    phone: input.phone,
    whatsapp_number: input.whatsappNumber ?? null,
    username: input.username ?? null,
    region: input.region ?? null,
    location: input.location ?? null,
    router_agent_id: input.routerAgentId ?? null,
    monthly_fee: input.monthlyFee ?? null,
    status: 'active',
  });
  if (error) throw error;
  return { id };
}

export async function updateCustomerStatus(customerId: string, status: string): Promise<void> {
  const { error } = await supabase.from('pppoe_customers').update({ status }).eq('id', customerId);
  if (error) throw error;
}

/** Records a payment as of today — the only billing signal this schema supports (no payments ledger). */
export async function recordPayment(customerId: string, payDate: string = new Date().toISOString().slice(0, 10)): Promise<void> {
  const { error } = await supabase.from('pppoe_customers').update({ last_pay: payDate, status: 'active' }).eq('id', customerId);
  if (error) throw error;
}
