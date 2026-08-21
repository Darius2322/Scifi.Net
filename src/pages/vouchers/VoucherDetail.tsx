import { useEffect, useState } from 'react';
import { Copy, Loader2, ScrollText, AlertTriangle } from 'lucide-react';
import { SlideOver } from '@/components/ui/SlideOver';
import { Badge, toneForStatus } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useFeedback } from '@/context/FeedbackContext';
import { fetchVoucherById, fetchVoucherLogs, assignVoucherToAgent, markVoucherFaulty } from '@/lib/vouchers';
import { fetchActiveAgents } from '@/lib/agents';
import type { Voucher, VoucherLogEntry } from '@/types/voucher';
import { isVoucherExpired } from '@/types/voucher';
import type { Agent } from '@/types/agent';

export function VoucherDetail({
  voucherId,
  onClose,
  onChanged,
  performedBy,
}: {
  voucherId: string | null;
  onClose: () => void;
  onChanged: () => void;
  performedBy: string;
}) {
  const { toast, confirm } = useFeedback();
  const [voucher, setVoucher] = useState<Voucher | null>(null);
  const [logs, setLogs] = useState<VoucherLogEntry[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(false);
  const [errored, setErrored] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState('');
  const [markingFaulty, setMarkingFaulty] = useState(false);
  const [faultReason, setFaultReason] = useState('');
  const [showFaultForm, setShowFaultForm] = useState(false);

  useEffect(() => {
    if (!voucherId) return;
    setLoading(true);
    setErrored(false);
    setShowFaultForm(false);
    setFaultReason('');
    setSelectedAgent('');

    Promise.all([fetchVoucherById(voucherId), fetchVoucherLogs(voucherId), fetchActiveAgents()])
      .then(([v, logEntries, activeAgents]) => {
        setVoucher(v);
        setLogs(logEntries);
        setAgents(activeAgents);
      })
      .catch(() => setErrored(true))
      .finally(() => setLoading(false));
  }, [voucherId]);

  async function handleAssign() {
    if (!voucher || !selectedAgent) return;
    setAssigning(true);
    try {
      await assignVoucherToAgent(voucher.id, selectedAgent, performedBy);
      toast('success', 'Voucher assigned and marked sent');
      onChanged();
      onClose();
    } catch {
      toast('error', "Couldn't assign this voucher. Please try again.");
    } finally {
      setAssigning(false);
    }
  }

  async function handleMarkFaulty() {
    if (!voucher || !faultReason.trim()) return;
    const ok = await confirm({
      title: 'Mark voucher as faulty?',
      description: `${voucher.voucherCode} will be marked faulty and removed from active circulation.`,
      confirmLabel: 'Mark Faulty',
      destructive: true,
    });
    if (!ok) return;

    setMarkingFaulty(true);
    try {
      await markVoucherFaulty(voucher.id, faultReason.trim(), performedBy);
      toast('success', 'Voucher marked faulty');
      onChanged();
      onClose();
    } catch {
      toast('error', "Couldn't update this voucher. Please try again.");
    } finally {
      setMarkingFaulty(false);
    }
  }

  return (
    <SlideOver open={!!voucherId} onClose={onClose} title={voucher?.voucherCode ?? 'Voucher'} subtitle={voucher?.packageName}>
      {loading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : errored || !voucher ? (
        <EmptyState icon={Loader2} title="Couldn't load this voucher" description="Please close this panel and try again." />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-2">
            <Badge tone={isVoucherExpired(voucher) ? 'danger' : toneForStatus(voucher.status)}>
              {isVoucherExpired(voucher) ? 'expired' : voucher.status}
            </Badge>
            <button
              onClick={() => {
                navigator.clipboard.writeText(voucher.voucherCode);
                toast('success', 'Code copied');
              }}
              className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted hover:text-accent"
            >
              <Copy size={11} /> Copy code
            </button>
          </div>

          <div className="flex flex-col gap-2.5 text-xs">
            <Row label="Package" value={voucher.packageName} />
            <Row label="Duration" value={voucher.duration} />
            <Row label="Added" value={voucher.dateAdded ? new Date(voucher.dateAdded).toLocaleDateString() : '—'} />
            <Row
              label="Expires"
              value={voucher.expiresAt || voucher.expiryDate ? new Date(voucher.expiresAt ?? voucher.expiryDate!).toLocaleDateString() : 'No expiry'}
            />
            <Row label="Assigned to" value={voucher.assignedAgentName ?? 'Unassigned'} />
            {voucher.faultReason && <Row label="Fault reason" value={voucher.faultReason} />}
          </div>

          {voucher.status === 'available' && (
            <div>
              <div className="text-[10px] text-ink-muted uppercase tracking-wider font-semibold mb-2">Assign to agent</div>
              <div className="flex gap-2">
                <select
                  value={selectedAgent}
                  onChange={(e) => setSelectedAgent(e.target.value)}
                  className="flex-1 bg-bg-surface2 border border-border rounded px-3 py-2.5 text-xs text-ink outline-none focus:border-accent"
                >
                  <option value="">Select agent…</option>
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.fullName}
                    </option>
                  ))}
                </select>
                <Button size="sm" disabled={!selectedAgent} loading={assigning} onClick={handleAssign}>
                  Assign
                </Button>
              </div>
            </div>
          )}

          {voucher.status !== 'faulty' && (
            <div>
              {!showFaultForm ? (
                <Button variant="ghost" size="sm" onClick={() => setShowFaultForm(true)}>
                  <AlertTriangle size={13} /> Mark as faulty
                </Button>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="text-[10px] text-ink-muted uppercase tracking-wider font-semibold">Fault reason</div>
                  <textarea
                    value={faultReason}
                    onChange={(e) => setFaultReason(e.target.value)}
                    rows={2}
                    placeholder="What went wrong with this voucher?"
                    className="w-full bg-bg-surface2 border border-border rounded px-3 py-2.5 text-xs text-ink outline-none focus:border-accent resize-none"
                  />
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setShowFaultForm(false)}>
                      Cancel
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={!faultReason.trim()}
                      loading={markingFaulty}
                      onClick={handleMarkFaulty}
                    >
                      Confirm faulty
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div>
            <div className="text-[10px] text-ink-muted uppercase tracking-wider font-semibold mb-2">Activity</div>
            {logs.length === 0 ? (
              <EmptyState icon={ScrollText} title="No activity yet" description="Actions on this voucher will appear here." />
            ) : (
              <div className="flex flex-col divide-y divide-border">
                {logs.map((l) => (
                  <div key={l.id} className="py-2.5 text-xs">
                    <div className="text-ink font-medium capitalize">{l.action.replace(/_/g, ' ')}</div>
                    <div className="text-[10px] text-ink-muted mt-0.5">
                      {l.performedBy} · {new Date(l.timestamp).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </SlideOver>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-ink-muted">{label}</span>
      <span className="text-ink font-medium">{value}</span>
    </div>
  );
}
