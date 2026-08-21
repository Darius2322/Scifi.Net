// Matches the real `pppoe_customers` table. Notable differences from my
// earlier guess: no email, no separate account/connection status split
// (just one `status` field), no package FK (no packages table exists at
// all), and no payments table — `monthly_fee` + `last_pay` are the only
// billing signal. `router_agent_id` ties a customer to the agent/hotspot
// location serving them.

export interface PppoeCustomer {
  id: string;
  fullName: string;
  phone: string;
  whatsappNumber: string | null;
  username: string | null;
  region: string | null;
  location: string | null;
  routerAgentId: string | null;
  routerAgentName: string | null;
  monthlyFee: number | null;
  lastPay: string | null;
  status: string; // default 'active' — no fixed enum observed in schema
  notes: string | null;
  createdAt: string;
}

export interface CreatePppoeCustomerInput {
  fullName: string;
  phone: string;
  whatsappNumber?: string;
  username?: string;
  region?: string;
  location?: string;
  routerAgentId?: string;
  monthlyFee?: number;
}

/** Rough day count since last payment — used for expiry-style badges since there's no explicit expiry_date column. */
export function daysSinceLastPay(customer: PppoeCustomer): number | null {
  if (!customer.lastPay) return null;
  const diffMs = Date.now() - new Date(customer.lastPay).getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}
