import { useEffect, useState, useCallback } from 'react';
import { Ticket, Plus, Copy, MoreVertical } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Badge, toneForStatus } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { DataToolbar, Pagination } from '@/components/ui/DataToolbar';
import { useFeedback } from '@/context/FeedbackContext';
import { useAuth } from '@/context/AuthContext';
import { fetchVouchers } from '@/lib/vouchers';
import type { Voucher, VoucherStatus } from '@/types/voucher';
import { isVoucherExpired } from '@/types/voucher';
import { GenerateVouchersModal } from './GenerateVouchersModal';
import { VoucherDetail } from './VoucherDetail';

const STATUS_FILTERS: { label: string; value: VoucherStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Available', value: 'available' },
  { label: 'Sent', value: 'sent' },
  { label: 'Faulty', value: 'faulty' },
];

const PAGE_SIZE = 25;

export function VouchersList() {
  const { toast } = useFeedback();
  const { profile } = useAuth();
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errored, setErrored] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<VoucherStatus | 'all'>('all');
  const [page, setPage] = useState(1);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setErrored(false);
    fetchVouchers({ search, status, page, pageSize: PAGE_SIZE })
      .then((res) => {
        setVouchers(res.vouchers);
        setTotal(res.total);
      })
      .catch(() => setErrored(true))
      .finally(() => setLoading(false));
  }, [search, status, page]);

  useEffect(() => {
    load();
  }, [load]);

  function handleCopy(code: string) {
    navigator.clipboard.writeText(code).then(() => toast('success', `Copied ${code} to clipboard`));
  }

  return (
    <AppShell title="Vouchers" subtitle="Generate, assign, and track vouchers">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1">
            <DataToolbar
              search={search}
              onSearchChange={(v) => {
                setSearch(v);
                setPage(1);
              }}
              searchPlaceholder="Search by voucher code or package…"
              filters={STATUS_FILTERS.map((f) => ({
                label: f.label,
                active: status === f.value,
                onClick: () => {
                  setStatus(f.value);
                  setPage(1);
                },
              }))}
            />
          </div>
          <Button onClick={() => setGenerateOpen(true)} className="flex-shrink-0">
            <Plus size={15} /> Generate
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
              icon={Ticket}
              title="Something went wrong"
              description="We couldn't load vouchers right now. Please try again."
              actionLabel="Retry"
              onAction={load}
            />
          ) : vouchers.length === 0 ? (
            <EmptyState
              icon={Ticket}
              title="No vouchers yet"
              description="Generate your first vouchers to start selling access."
              actionLabel="Generate Vouchers"
              onAction={() => setGenerateOpen(true)}
            />
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr>
                      {['Code', 'Package', 'Duration', 'Status', 'Agent', 'Added', 'Expires', ''].map((h) => (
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
                    {vouchers.map((v) => {
                      const expired = isVoucherExpired(v);
                      return (
                        <tr
                          key={v.id}
                          onClick={() => setSelectedId(v.id)}
                          className="hover:bg-bg-surface2/50 transition-colors cursor-pointer"
                        >
                          <td className="px-4 py-2.5 border-b border-border/50">
                            <span className="font-mono text-accent text-[11px] font-semibold tracking-wide">{v.voucherCode}</span>
                          </td>
                          <td className="px-4 py-2.5 border-b border-border/50 text-xs text-ink">{v.packageName}</td>
                          <td className="px-4 py-2.5 border-b border-border/50 text-xs text-ink-muted">{v.duration}</td>
                          <td className="px-4 py-2.5 border-b border-border/50">
                            <Badge tone={expired ? 'danger' : toneForStatus(v.status)}>{expired ? 'expired' : v.status}</Badge>
                          </td>
                          <td className="px-4 py-2.5 border-b border-border/50 text-xs text-ink-muted">
                            {v.assignedAgentName ?? '—'}
                          </td>
                          <td className="px-4 py-2.5 border-b border-border/50 text-xs text-ink-muted">
                            {v.dateAdded ? new Date(v.dateAdded).toLocaleDateString() : '—'}
                          </td>
                          <td className="px-4 py-2.5 border-b border-border/50 text-xs text-ink-muted">
                            {v.expiresAt || v.expiryDate ? new Date(v.expiresAt ?? v.expiryDate!).toLocaleDateString() : '—'}
                          </td>
                          <td className="px-4 py-2.5 border-b border-border/50">
                            <div className="flex items-center gap-1 justify-end">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCopy(v.voucherCode);
                                }}
                                className="p-1.5 text-ink-muted hover:text-accent transition-colors"
                                aria-label="Copy code"
                              >
                                <Copy size={13} />
                              </button>
                              <button className="p-1.5 text-ink-muted hover:text-accent transition-colors" aria-label="More actions">
                                <MoreVertical size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="md:hidden divide-y divide-border">
                {vouchers.map((v) => {
                  const expired = isVoucherExpired(v);
                  return (
                    <button key={v.id} onClick={() => setSelectedId(v.id)} className="w-full text-left p-4 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-accent text-sm font-semibold tracking-wide">{v.voucherCode}</span>
                        <Badge tone={expired ? 'danger' : toneForStatus(v.status)}>{expired ? 'expired' : v.status}</Badge>
                      </div>
                      <div className="flex items-center justify-between text-xs text-ink-muted">
                        <span>{v.packageName}</span>
                        <span>{v.duration}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-ink-muted">
                        <span>{v.assignedAgentName ?? 'Unassigned'}</span>
                        <span>{v.dateAdded ? new Date(v.dateAdded).toLocaleDateString() : '—'}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="px-4 pb-4">
                <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
              </div>
            </>
          )}
        </Card>
      </div>

      <GenerateVouchersModal
        open={generateOpen}
        onClose={() => setGenerateOpen(false)}
        performedBy={profile?.email ?? 'unknown'}
        onGenerated={() => {
          setGenerateOpen(false);
          toast('success', 'Vouchers generated');
          load();
        }}
      />

      <VoucherDetail
        voucherId={selectedId}
        onClose={() => setSelectedId(null)}
        onChanged={load}
        performedBy={profile?.email ?? 'unknown'}
      />
    </AppShell>
  );
}
