import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { fetchActiveAgents } from '@/lib/agents';
import { createCustomer } from '@/lib/customers';
import type { Agent } from '@/types/agent';
import { useFeedback } from '@/context/FeedbackContext';

export function AddCustomerModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const { toast } = useFeedback();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [username, setUsername] = useState('');
  const [location, setLocation] = useState('');
  const [routerAgentId, setRouterAgentId] = useState('');
  const [monthlyFee, setMonthlyFee] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFullName('');
    setPhone('');
    setWhatsapp('');
    setUsername('');
    setLocation('');
    setRouterAgentId('');
    setMonthlyFee('');
    setError(null);
    fetchActiveAgents()
      .then(setAgents)
      .catch(() => setError('Could not load router locations.'));
  }, [open]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      setError('Name and phone are required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await createCustomer({
        fullName: fullName.trim(),
        phone: phone.trim(),
        whatsappNumber: whatsapp.trim() || undefined,
        username: username.trim() || undefined,
        location: location.trim() || undefined,
        routerAgentId: routerAgentId || undefined,
        monthlyFee: monthlyFee ? Number(monthlyFee) : undefined,
      });
      onCreated();
    } catch {
      setError("Couldn't add this customer. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Customer"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" loading={saving} type="submit" form="add-customer-form">
            Add Customer
          </Button>
        </>
      }
    >
      {error && (
        <div className="bg-danger/10 border border-danger/30 rounded-md px-3.5 py-2.5 text-xs text-danger mb-4">{error}</div>
      )}

      <form id="add-customer-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Group 1 — identity */}
        <div className="flex flex-col gap-3">
          <Field label="Full name" required>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Jane Wanjiru"
              className="w-full bg-bg-surface2 border border-border rounded px-3 py-2.5 text-xs text-ink outline-none focus:border-accent"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Phone" required>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0712 345 678"
                className="w-full bg-bg-surface2 border border-border rounded px-3 py-2.5 text-xs text-ink outline-none focus:border-accent"
              />
            </Field>
            <Field label="WhatsApp">
              <input
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Optional"
                className="w-full bg-bg-surface2 border border-border rounded px-3 py-2.5 text-xs text-ink outline-none focus:border-accent"
              />
            </Field>
          </div>
        </div>

        {/* Group 2 — service */}
        <div className="flex flex-col gap-3 pt-1 border-t border-border/60">
          <div className="grid grid-cols-2 gap-3">
            <Field label="PPPoE username">
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Optional"
                className="w-full bg-bg-surface2 border border-border rounded px-3 py-2.5 text-xs text-ink outline-none focus:border-accent"
              />
            </Field>
            <Field label="Monthly fee">
              <input
                type="number"
                min={0}
                value={monthlyFee}
                onChange={(e) => setMonthlyFee(e.target.value)}
                placeholder="KES"
                className="w-full bg-bg-surface2 border border-border rounded px-3 py-2.5 text-xs text-ink outline-none focus:border-accent"
              />
            </Field>
          </div>
          <Field label="Location">
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Kileleshwa, Nairobi"
              className="w-full bg-bg-surface2 border border-border rounded px-3 py-2.5 text-xs text-ink outline-none focus:border-accent"
            />
          </Field>
          <Field label="Router / agent location">
            <select
              value={routerAgentId}
              onChange={(e) => setRouterAgentId(e.target.value)}
              className="w-full bg-bg-surface2 border border-border rounded px-3 py-2.5 text-xs text-ink outline-none focus:border-accent"
            >
              <option value="">Unassigned</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.fullName}
                  {a.apartment ? ` — ${a.apartment}` : ''}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </form>
    </Modal>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[10px] font-bold tracking-wider text-ink-muted uppercase mb-1.5">
        {label}
        {required && <span className="text-danger ml-0.5">*</span>}
      </span>
      {children}
    </label>
  );
}
