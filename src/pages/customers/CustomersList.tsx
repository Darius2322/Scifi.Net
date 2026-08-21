import { useEffect, useState, useCallback } from 'react';
import { Users, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Badge, toneForStatus } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { DataToolbar, Pagination } from '@/components/ui/DataToolbar';
import { fetchCustomers } from '@/lib/customers';
import type { PppoeCustomer } from '@/types/customer';
import { daysSinceLastPay } from '@/types/customer';
import { CustomerDetail } from './CustomerDetail';
import { AddCustomerModal } from './AddCustomerModal';
import { useFeedback } from '@/context/FeedbackContext';

// Schema has no fixed status enum — these are the values `status` defaults
// to / is expected to hold based on spec §14, kept as filter presets.
const STATUS_FILTERS = ['all', 'active', 'suspended', 'expired', 'disconnected'];

const PAGE_SIZE = 25;

export function CustomersList() {
  const { toast } = useFeedback();
  const [customers, setCustomers] = useState<PppoeCustomer[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errored, setErrored] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setErrored(false);
    fetchCustomers({ search, status, page, pageSize: PAGE_SIZE })
      .then((res) => {
        setCustomers(res.customers);
        setTotal(res.total);
      })
      .catch(() => setErrored(true))
      .finally(() => setLoading(false));
  }, [search, status, page]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <AppShell title="PPPoE Customers" subtitle="Customer accounts by router location">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1">
            <DataToolbar
              search={search}
              onSearchChange={(v) => {
                setSearch(v);
                setPage(1);
              }}
              searchPlaceholder="Search by name, phone, or PPPoE username…"
              filters={STATUS_FILTERS.map((s) => ({
                label: s === 'all' ? 'All' : s[0].toUpperCase() + s.slice(1),
                active: status === s,
                onClick: () => {
                  setStatus(s);
                  setPage(1);
                },
              }))}
            />
          </div>
          <Button onClick={() => setAddOpen(true)} className="flex-shrink-0">
            <Plus size={15} /> Add Customer
          </Button>
        </div>

        <Card className="p-0 overflow-hidden">
          {loading ? (
            <div className="p-5 flex flex-col gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-11 w-full" />
              ))}
            </div>
          ) : errored ? (
            <EmptyState
              icon={Users}
              title="Something went wrong"
              description="We couldn't load customers right now. Please try again."
              actionLabel="Retry"
              onAction={load}
            />
          ) : customers.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No customers yet"
              description="Add your first customer to start managing your network."
              actionLabel="Add Customer"
              onAction={() => setAddOpen(true)}
            />
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr>
                      {['Customer', 'Phone', 'Router / Location', 'Monthly Fee', 'Last Paid', 'Status'].map((h) => (
                        <th
                          key={h}
                          className="text-[10px] text-ink-muted uppercase tracking-wider font-semibold px-4 py-2.5 border-b border-border whitespace-nowrap"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((c) => {
                      const daysSince = daysSinceLastPay(c);
                      return (
                        <tr
                          key={c.id}
                          onClick={() => setSelectedId(c.id)}
                          className="hover:bg-bg-surface2/50 transition-colors cursor-pointer"
                        >
                          <td className="px-4 py-2.5 border-b border-border/50">
                            <div className="text-xs font-semibold text-ink">{c.fullName}</div>
                            <div className="text-[10px] text-ink-muted">{c.username ?? 'No PPPoE username'}</div>
                          </td>
                          <td className="px-4 py-2.5 border-b border-border/50 text-xs text-ink-muted font-mono">{c.phone}</td>
                          <td className="px-4 py-2.5 border-b border-border/50 text-xs text-ink">
                            {c.routerAgentName ?? c.location ?? '—'}
                          </td>
                          <td className="px-4 py-2.5 border-b border-border/50 text-xs text-ink font-mono">
                            {c.monthlyFee != null
                              ? c.monthlyFee.toLocaleString(undefined, { style: 'currency', currency: 'KES' })
                              : '—'}
                          </td>
                          <td className="px-4 py-2.5 border-b border-border/50 text-xs text-ink-muted">
                            {c.lastPay ? `${new Date(c.lastPay).toLocaleDateString()}${daysSince != null ? ` (${daysSince}d ago)` : ''}` : 'Never'}
                          </td>
                          <td className="px-4 py-2.5 border-b border-border/50">
                            <Badge tone={toneForStatus(c.status)}>{c.status}</Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="md:hidden divide-y divide-border">
                {customers.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className="w-full text-left p-4 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-ink">{c.fullName}</span>
                      <Badge tone={toneForStatus(c.status)}>{c.status}</Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs text-ink-muted">
                      <span className="font-mono">{c.phone}</span>
                      <span>{c.routerAgentName ?? c.location ?? '—'}</span>
                    </div>
                    <div className="text-[11px] text-ink-muted">
                      {c.lastPay ? `Paid ${new Date(c.lastPay).toLocaleDateString()}` : 'No payment recorded'}
                    </div>
                  </button>
                ))}
              </div>

              <div className="px-4 pb-4">
                <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
              </div>
            </>
          )}
        </Card>
      </div>

      <AddCustomerModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreated={() => {
          setAddOpen(false);
          toast('success', 'Customer added');
          load();
        }}
      />

      <CustomerDetail customerId={selectedId} onClose={() => setSelectedId(null)} onChanged={load} />
    </AppShell>
  );
}
