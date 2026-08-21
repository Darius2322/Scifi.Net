import {
  Wallet, Ticket, Users, UserPlus, Clock, ShieldCheck,
  AlertTriangle, Wifi, Radio, TrendingUp, Wrench,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { StatCard } from '@/components/ui/StatCard';
import { Card, CardTitle } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';

/**
 * Stat values are placeholders (—) until wired to real Supabase queries.
 * Per spec §70/§8: never show fabricated numbers. Replace each `value="—"`
 * with a live aggregate query once the schema is available, and each
 * chart's EmptyState with the real chart component.
 */
const STATS = [
  { label: "Today's Revenue", value: '—', icon: Wallet, accent: 'accent' as const },
  { label: "Today's Voucher Sales", value: '—', icon: Ticket, accent: 'accent' as const },
  { label: 'Active Customers', value: '—', icon: Users, accent: 'green' as const },
  { label: 'New Customers', value: '—', icon: UserPlus, accent: 'green' as const },
  { label: 'Expiring Soon', value: '—', icon: Clock, accent: 'warn' as const },
  { label: 'Pending Installs', value: '—', icon: Wrench, accent: 'warn' as const },
  { label: 'Active Vouchers', value: '—', icon: ShieldCheck, accent: 'accent' as const },
  { label: 'Faulty Vouchers', value: '—', icon: AlertTriangle, accent: 'danger' as const },
  { label: 'Online Customers', value: '—', icon: Wifi, accent: 'green' as const },
  { label: 'Network Alerts', value: '—', icon: Radio, accent: 'danger' as const },
];

const QUICK_ACTIONS = [
  'Generate Voucher',
  'Sell Voucher',
  'Add Customer',
  'Add Agent',
  'New Installation',
  'Record Payment',
  'Send Message',
];

export function Dashboard() {
  return (
    <AppShell title="Dashboard" subtitle="How SciFi Networks is performing today">
      <div className="flex flex-col gap-6">
        {/* Quick actions */}
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {QUICK_ACTIONS.map((label) => (
            <Button key={label} variant="secondary" size="sm" className="whitespace-nowrap flex-shrink-0">
              {label}
            </Button>
          ))}
        </div>

        {/* Stat grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {STATS.map((s) => (
            <StatCard key={s.label} {...s} />
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <div className="flex items-center justify-between mb-1">
              <CardTitle className="mb-0">Revenue Trend</CardTitle>
              <TrendingUp size={14} className="text-ink-muted" />
            </div>
            <EmptyState
              icon={TrendingUp}
              title="Not enough data yet"
              description="Revenue trend will appear here once payments start coming in."
            />
          </Card>

          <Card>
            <CardTitle>Customer Growth</CardTitle>
            <EmptyState
              icon={Users}
              title="No customer data yet"
              description="Add your first customer to start tracking growth."
              actionLabel="Add Customer"
              onAction={() => {}}
            />
          </Card>

          <Card>
            <CardTitle>Voucher Performance</CardTitle>
            <EmptyState
              icon={Ticket}
              title="No vouchers generated yet"
              description="Generate your first batch to see sales performance here."
              actionLabel="Generate Voucher"
              onAction={() => {}}
            />
          </Card>

          <Card>
            <CardTitle>Top Agents</CardTitle>
            <EmptyState
              icon={Users}
              title="No agent activity yet"
              description="Agent performance will show up once vouchers are assigned and sold."
            />
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
