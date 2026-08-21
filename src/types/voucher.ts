// Matches the real schema (dumped 2026-08-20). `vouchers` has no
// package/batch FK — package_name and duration are plain text on the row,
// and there is no batch grouping at all. Reference: schema dump — tables
// `vouchers`, `voucher_logs`, `agents`; trigger `trg_prevent_voucher_reuse`.

export type VoucherStatus = 'available' | 'sent' | 'faulty';

export interface Voucher {
  id: string;
  voucherCode: string;
  packageName: string;
  duration: string;
  durationDays: number;
  status: VoucherStatus;
  expiryDate: string | null; // date column
  expiresAt: string | null; // timestamptz column — prefer this when present
  assignedAgentId: string | null;
  assignedAgentName: string | null;
  sentAt: string | null;
  dateAdded: string | null;
  createdAt: string;
  faultReason: string | null;
  faultAt: string | null;
}

export interface VoucherLogEntry {
  id: string;
  voucherId: string;
  agentId: string | null;
  action: string;
  performedBy: string;
  timestamp: string;
}

export interface GenerateVouchersInput {
  packageName: string;
  duration: string;
  durationDays: number;
  quantity: number;
  expiryDate?: string;
}

/** Common package presets for the generate flow's UI only — not DB-backed, since no `packages` table exists. */
export const PACKAGE_PRESETS: { name: string; duration: string; durationDays: number }[] = [
  { name: 'Daily Hotspot', duration: '1 Day', durationDays: 1 },
  { name: 'Weekly Hotspot', duration: '7 Days', durationDays: 7 },
  { name: 'Monthly Hotspot', duration: '30 Days', durationDays: 30 },
];

export function isVoucherExpired(v: Voucher): boolean {
  const expiry = v.expiresAt ?? v.expiryDate;
  if (!expiry) return false;
  return new Date(expiry).getTime() < Date.now();
}
