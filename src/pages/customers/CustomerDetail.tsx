import { useEffect, useState } from 'react';
import { Phone, MapPin, Router as RouterIcon, Calendar, Loader2, Wallet } from 'lucide-react';
import { SlideOver } from '@/components/ui/SlideOver';
import { Badge, toneForStatus } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useFeedback } from '@/context/FeedbackContext';
import { fetchCustomerById, updateCustomerStatus, recordPayment } from '@/lib/customers';
import type { PppoeCustomer } from '@/types/customer';
import { daysSinceLastPay } from '@/types/customer';

const STATUS_ACTIONS: { status: string; label: string; destructive?: boolean }[] = [
  { status: 'active', label: 'Activate' },
  { status: 'suspended', label: 'Suspend', destructive: true },
  { status: 'disconnected', label: 'Disconnect', destructive: true },
];

export function CustomerDetail({
  customerId,
  onClose,
  onChanged,
}: {
  customerId: string | null;
  onClose: () => void;
  onChanged: () => void;
}) {
  const { toast, confirm } = useFeedback();
  const [customer, setCustomer] = useState<PppoeCustomer | null>(null);
  const [loading, setLoading] = useState(false);
  const [errored, setErrored] = useState(false);
  const [actingStatus, setActingStatus] = useState<string | null>(null);
  const [recordingPayment, setRecordingPayment] = useState(false);

  useEffect(() => {
    if (!customerId) return;
    setLoading(true);
    setErrored(false);
    fetchCustomerById(customerId)
      .then(setCustomer)
      .catch(() => setErrored(true))
      .finally(() => setLoading(false));
  }, [customerId]);

  async function handleStatusChange(status: string, destructive?: boolean) {
    if (!customer) return;
    if (destructive) {
      const ok = await confirm({
        title: `${status === 'suspended' ? 'Suspend' : 'Disconnect'} ${customer.fullName}?`,
        description: `This will change the account status to "${status}" immediately.`,
        confirmLabel: status === 'suspended' ? 'Suspend' : 'Disconnect',
        destructive: true,
      });
      if (!ok) return;
    }
    setActingStatus(status);
    try {
      await updateCustomerStatus(customer.id, status);
      setCustomer({ ...customer, status });
      toast('success', `Account ${status}`);
      onChanged();
    } catch {
      toast('error', "Couldn't update status. Please try again.");
    } finally {
      setActingStatus(null);
    }
  }

  async function handleRecordPayment() {
    if (!customer) return;
    setRecordingPayment(true);
    try {
      await recordPayment(customer.id);
      setCustomer({ ...customer, lastPay: new Date().toISOString().slice(0, 10), status: 'active' });
      toast('success', 'Payment recorded');
      onChanged();
    } catch {
      toast('error', "Couldn't record payment. Please try again.");
    } finally {
      setRecordingPayment(false);
    }
  }

  const daysSince = customer ? daysSinceLastPay(customer) : null;

  return (
    <SlideOver open={!!customerId} onClose={onClose} title={customer?.fullName ?? 'Customer'} subtitle={customer?.username ?? undefined}>
      {loading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : errored || !customer ? (
        <EmptyState icon={Loader2} title="Couldn't load this customer" description="Please close this panel and try again." />
      ) : (
        <div className="flex flex-col gap-6">
          <Badge tone={toneForStatus(customer.status)}>{customer.status}</Badge>

          <div className="flex flex-col gap-2.5 text-xs">
            <DetailRow icon={Phone} label="Phone" value={customer.phone} />
            {customer.whatsappNumber && <DetailRow icon={Phone} label="WhatsApp" value={customer.whatsappNumber} />}
            {customer.location && <DetailRow icon={MapPin} label="Location" value={customer.location} />}
            {customer.routerAgentName && <DetailRow icon={RouterIcon} label="Router" value={customer.routerAgentName} />}
            {customer.region && <DetailRow icon={MapPin} label="Region" value={customer.region} />}
          </div>

          <div>
            <div className="text-[10px] text-ink-muted uppercase tracking-wider font-semibold mb-2">Billing</div>
            <div className="bg-bg-surface2 border border-border rounded-md px-3.5 py-3 flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-ink-muted">Monthly fee</span>
                <span className="text-ink font-mono font-medium">
                  {customer.monthlyFee != null
                    ? customer.monthlyFee.toLocaleString(undefined, { style: 'currency', currency: 'KES' })
                    : 'Not set'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-ink-muted">Last paid</span>
                <span className="text-ink font-medium">
                  {customer.lastPay
                    ? `${new Date(customer.lastPay).toLocaleDateString()}${daysSince != null ? ` · ${daysSince}d ago` : ''}`
                    : 'Never'}
                </span>
              </div>
              <Button size="sm" variant="secondary" loading={recordingPayment} onClick={handleRecordPayment} className="mt-1">
                <Wallet size={13} /> Record payment today
              </Button>
            </div>
          </div>

          <div>
            <div className="text-[10px] text-ink-muted uppercase tracking-wider font-semibold mb-2">Actions</div>
            <div className="flex flex-wrap gap-2">
              {STATUS_ACTIONS.filter((a) => a.status !== customer.status).map((a) => (
                <Button
                  key={a.status}
                  size="sm"
                  variant={a.destructive ? 'danger' : 'secondary'}
                  loading={actingStatus === a.status}
                  onClick={() => handleStatusChange(a.status, a.destructive)}
                >
                  {a.label}
                </Button>
              ))}
            </div>
          </div>

          {customer.notes && (
            <div>
              <div className="text-[10px] text-ink-muted uppercase tracking-wider font-semibold mb-2">Notes</div>
              <p className="text-xs text-ink-muted leading-relaxed">{customer.notes}</p>
            </div>
          )}
        </div>
      )}
    </SlideOver>
  );
}

function DetailRow({ icon: Icon, label, value }: { icon: typeof Phone; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <Icon size={13} className="text-ink-muted flex-shrink-0" />
      <span className="text-ink-muted w-16 flex-shrink-0">{label}</span>
      <span className="text-ink font-medium truncate">{value}</span>
    </div>
  );
}
