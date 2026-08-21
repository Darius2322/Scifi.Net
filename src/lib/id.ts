/**
 * Several tables in the real schema (installation_requests, pppoe_customers,
 * random_sends, router_photos, router_configs, router_config_links,
 * network_issues, activity_logs) declare `id text NOT NULL DEFAULT NULL` —
 * i.e. no server-side default. The client must generate an ID before insert.
 * Tables with `uuid_generate_v4()` defaults (agents, vouchers, voucher_logs,
 * communications) should NOT use this — let Postgres generate those.
 */
export function genId(prefix: string): string {
  const rand = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
  return `${prefix}_${Date.now().toString(36)}${rand}`;
}
