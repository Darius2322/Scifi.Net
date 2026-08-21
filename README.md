# SciFi Networks — Operations Platform

Vite + React + TypeScript + Tailwind + Supabase foundation for the SciFi
Networks ISP management platform rebuild.

## What's in this pass (Phase 1–4 of the spec)

- **Project setup**: Vite, TypeScript, Tailwind, PWA plugin, ESLint config.
- **Design system**: color/type tokens in `tailwind.config.js` and
  `src/index.css`, derived from the existing product's navy/cyan identity
  (kept, not reinvented) — `Exo 2` for UI, `Share Tech Mono` for codes/data.
- **App shell**: `Sidebar` (desktop, collapsible sections), `TopBar`
  (search + notifications), `MobileNav` (bottom nav + "More" sheet),
  composed in `AppShell`.
- **Auth**: `AuthContext` wraps Supabase Auth (session + profile/role),
  `RequireAuth` gates the whole app behind login, `Login` page replaces
  browser-native prompts.
- **Navigation**: single source of truth in `src/lib/navigation.ts`,
  filtered by role, shared between desktop sidebar and mobile nav.
- **UI primitives**: `Button`, `Card`, `Badge` (with status→tone mapping),
  `StatCard`, `EmptyState`, `Skeleton` — every module should build on these
  rather than one-off styling.
- **Dashboard**: real structure (stat grid, quick actions, chart cards) but
  placeholder values (`—`) and empty states, since no live schema is wired
  yet. No fabricated numbers, per spec §70.
- **Stub pages**: every nav route resolves to a real page so nothing
  404s, but modules are explicitly marked "not yet migrated" rather than
  pretending to be finished.

## Real schema arrived — Phase 1 audit findings (important)

The schema you sent differs from my earlier guesses in ways that matter.
Documenting these per spec §77 Phase 1 (audit before building):

- **No `profiles`/roles table exists.** Every table's RLS policy is just
  `auth.role() = 'authenticated'` — any signed-in user currently has full
  read/write access to everything. `AuthContext.tsx` no longer queries a
  `profiles` table (it doesn't exist); it derives a minimal profile from
  the Supabase auth user directly. Role-gated nav (`roles: [...]` on some
  `NAV` entries in `src/lib/navigation.ts`) is **disabled** via the
  `ROLES_ENABLED = false` flag — left in place, not deleted, so it can be
  turned back on once real role data exists. **This is a real gap against
  spec §31/§32 (granular RBAC)** worth a decision from you: add a
  `profiles` + roles table with matching RLS, or keep the current flat
  access model intentionally.
- **No `packages` table.** `vouchers.package_name` and `duration` are
  plain text columns, not a foreign key. The Generate flow now has 3
  hardcoded UI presets (`PACKAGE_PRESETS` in `src/types/voucher.ts`) plus
  a custom-entry option, rather than a package picker backed by the DB.
- **No batch concept.** `vouchers` has no `batch_id`. Generation creates
  individual rows; each is logged separately to `voucher_logs`. Removed
  "Batches" from the nav and routes.
- **No `payments` table.** `pppoe_customers` has only `monthly_fee` +
  `last_pay`. The customer detail panel's "payment history" became a
  single "record payment" action that stamps `last_pay = today` — there's
  no ledger to show.
- **No RPCs exist** except the `prevent_voucher_reuse` trigger. Voucher
  generation, assignment, and status changes are now direct table
  operations (matching what the current blanket RLS actually permits),
  not calls to invented RPCs like `generate_voucher_batch`.
- **The `prevent_voucher_reuse` trigger** blocks updating a voucher's
  `assigned_agent_id` once `status = 'sent'`. `assignVoucherToAgent()` in
  `src/lib/vouchers.ts` sets `status: 'sent'` and `assigned_agent_id`
  together in one update — assignment and "sending" are the same action
  in this schema, not two steps.
- **Several tables use app-generated text IDs**, not DB-default UUIDs:
  `installation_requests`, `pppoe_customers`, `random_sends`,
  `router_photos`, `router_configs`, `router_config_links`,
  `network_issues`, `activity_logs`. New helper `src/lib/id.ts` (`genId`)
  handles this — used already in `createCustomer()`. `agents`, `vouchers`,
  `voucher_logs`, and `communications` do have real UUID defaults and
  should never pass a client-generated id.
- **`agents` doubles as router/hotspot locations** (`apartment`, `lat`,
  `lng` columns) — not just sales reps. `pppoe_customers.router_agent_id`
  points here, which is why the customer "Router / agent location" picker
  in `AddCustomerModal.tsx` pulls from `fetchActiveAgents()`.
- **`communications`** (the likely home for the Messaging module) only
  has `agent_id` as a recipient FK — no direct link to `pppoe_customers`
  or `random_sends`. Worth confirming with you before I build Messaging.

## Vouchers module — rebuilt against real schema

- `src/types/voucher.ts` + `src/lib/vouchers.ts` — matches `vouchers` +
  `voucher_logs` + `agents` exactly as dumped.
- `VouchersList.tsx` — search/status filter/pagination, computed "expired"
  badge (derived from `expires_at`/`expiry_date`, not a stored status).
- `GenerateVouchersModal.tsx` — 3-step flow (package → quantity → review),
  package presets are UI-only.
- `VoucherDetail.tsx` (new slide-over) — assign-to-agent (only shown when
  `status = 'available'`, matching the trigger), mark-faulty with a reason
  and confirm dialog, and the real `voucher_logs` activity trail.

## Customers module — rebuilt against real `pppoe_customers`

- `src/types/customer.ts` + `src/lib/customers.ts` — matches the real
  table; `daysSinceLastPay()` helper replaces the expiry-date logic I'd
  guessed at before, since there's no `expiry_date` column here.
- `CustomersList.tsx` — same list pattern, columns updated to real fields
  (router/location instead of package, monthly fee, last paid).
- `CustomerDetail.tsx` — billing section shows fee + last-paid with a
  "record payment today" action (no ledger exists to list history from).
- `AddCustomerModal.tsx` — router/agent picker (`fetchActiveAgents()`)
  instead of a package select; generates the row's `id` client-side via
  `genId('cust')` since the table has no default.

## What's NOT done yet — and why

I don't have network access in this environment, so I could not:
- Connect to your actual Supabase project or inspect its schema/RLS.
- Run `npm install` or `vite dev` to verify the build compiles.

Everything here is hand-written against the TypeScript/Tailwind APIs as I
know them. Please run a local build before trusting it fully.

## Setup

```bash
npm install
cp .env.example .env.local
# edit .env.local with your Supabase project URL + anon key
npm run dev
```

## Next steps (in order)

1. **Decide on RBAC.** Do you want a `profiles` + roles table added (with
   RLS tightened per-table beyond the current blanket
   `auth.role() = 'authenticated'`), or is the current flat access model
   intentional for now? This affects how much of spec §31 is worth
   building UI for.
2. **Pick the next module**: candidates from the real schema are
   **Agents** (list/detail for the `agents` table — also unblocks a
   proper agent picker everywhere `fetchActiveAgents()` is used),
   **Installations** (`installation_requests` — has a clear status flow:
   pending → scheduled → completed/cancelled), or **Network Issues**
   (`network_issues` — closest thing to spec §28's faulty-voucher-style
   workflow, but for general problems). Say which, or I'll default to
   Agents next since three other modules already depend on it.
3. **Confirm the Messaging model.** `communications` only has `agent_id`
   as a recipient — before I build the Messaging module I want to confirm
   whether customer messaging is meant to go through `random_sends`
   (which does have `phone`/`customer_name`) or something not yet in this
   dump.
4. **PWA icons**: `vite.config.ts` references `/icons/icon-192.png`,
   `icon-512.png`, and a maskable variant that don't exist yet.
5. **Edge functions** for anything privileged (SMS/WhatsApp delivery
   behind `communications`/`random_sends`, router config handling) — none
   exist yet.
6. **Run it locally** — I still can't `npm install`/build from here.
