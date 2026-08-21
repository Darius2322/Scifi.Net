import { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, PartyPopper } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { generateVouchers } from '@/lib/vouchers';
import { PACKAGE_PRESETS } from '@/types/voucher';

type Step = 1 | 2 | 3 | 4;
const STEP_LABELS = ['Package', 'Quantity', 'Review', 'Done'];

export function GenerateVouchersModal({
  open,
  onClose,
  onGenerated,
  performedBy,
}: {
  open: boolean;
  onClose: () => void;
  onGenerated: () => void;
  performedBy: string;
}) {
  const [step, setStep] = useState<Step>(1);

  const [packageName, setPackageName] = useState('');
  const [duration, setDuration] = useState('');
  const [durationDays, setDurationDays] = useState(7);
  const [quantity, setQuantity] = useState(10);
  const [expiryDate, setExpiryDate] = useState('');

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setStep(1);
    setPackageName('');
    setDuration('');
    setDurationDays(7);
    setQuantity(10);
    setExpiryDate('');
    setError(null);
  }, [open]);

  async function handleGenerate() {
    setGenerating(true);
    setError(null);
    try {
      await generateVouchers(
        { packageName, duration, durationDays, quantity, expiryDate: expiryDate || undefined },
        performedBy
      );
      setStep(4);
    } catch {
      setError('Voucher generation failed. Nothing was created — please try again.');
    } finally {
      setGenerating(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Generate Vouchers" maxWidth="460px">
      <div className="flex items-center gap-1.5 mb-5">
        {STEP_LABELS.map((label, i) => {
          const n = (i + 1) as Step;
          const active = n === step;
          const done = n < step;
          return (
            <div key={label} className="flex items-center gap-1.5 flex-1">
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0
                  ${done ? 'bg-accent-green text-black' : active ? 'bg-accent text-black' : 'bg-bg-surface2 text-ink-muted'}`}
              >
                {done ? <Check size={11} /> : i + 1}
              </div>
              {i < STEP_LABELS.length - 1 && <div className={`h-px flex-1 ${done ? 'bg-accent-green' : 'bg-border'}`} />}
            </div>
          );
        })}
      </div>

      {error && (
        <div className="bg-danger/10 border border-danger/30 rounded-md px-3.5 py-2.5 text-xs text-danger mb-4">{error}</div>
      )}

      {step === 1 && (
        <div className="flex flex-col gap-3">
          <p className="text-xs text-ink-muted mb-1">Choose a preset or enter a custom package.</p>
          {PACKAGE_PRESETS.map((p) => (
            <button
              key={p.name}
              onClick={() => {
                setPackageName(p.name);
                setDuration(p.duration);
                setDurationDays(p.durationDays);
              }}
              className={`text-left border rounded-md px-4 py-3 flex items-center justify-between transition-colors
                ${packageName === p.name ? 'border-accent bg-accent/5' : 'border-border hover:border-border-strong'}`}
            >
              <span className="text-sm font-semibold text-ink">{p.name}</span>
              <span className="text-[11px] text-ink-muted">{p.duration}</span>
            </button>
          ))}

          <div className="pt-2 border-t border-border/60 flex flex-col gap-2.5">
            <label className="block">
              <span className="block text-[10px] font-bold tracking-wider text-ink-muted uppercase mb-1.5">
                Custom package name
              </span>
              <input
                value={packageName}
                onChange={(e) => setPackageName(e.target.value)}
                placeholder="e.g. Weekend Special"
                className="w-full bg-bg-surface2 border border-border rounded px-3 py-2.5 text-xs text-ink outline-none focus:border-accent"
              />
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="block">
                <span className="block text-[10px] font-bold tracking-wider text-ink-muted uppercase mb-1.5">Duration label</span>
                <input
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="e.g. 3 Days"
                  className="w-full bg-bg-surface2 border border-border rounded px-3 py-2.5 text-xs text-ink outline-none focus:border-accent"
                />
              </label>
              <label className="block">
                <span className="block text-[10px] font-bold tracking-wider text-ink-muted uppercase mb-1.5">Duration (days)</span>
                <input
                  type="number"
                  min={1}
                  value={durationDays}
                  onChange={(e) => setDurationDays(Number(e.target.value))}
                  className="w-full bg-bg-surface2 border border-border rounded px-3 py-2.5 text-xs text-ink outline-none focus:border-accent"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-3">
          <p className="text-xs text-ink-muted">How many vouchers should be generated?</p>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 10))}
              className="w-10 h-10 rounded-md bg-bg-surface2 border border-border text-ink font-bold hover:border-border-strong"
            >
              −
            </button>
            <input
              type="number"
              min={1}
              max={1000}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Math.min(1000, Number(e.target.value))))}
              className="flex-1 text-center bg-bg-surface2 border border-border rounded-md py-2.5 text-lg font-mono font-bold text-ink outline-none focus:border-accent"
            />
            <button
              onClick={() => setQuantity((q) => Math.min(1000, q + 10))}
              className="w-10 h-10 rounded-md bg-bg-surface2 border border-border text-ink font-bold hover:border-border-strong"
            >
              +
            </button>
          </div>
          <div className="flex gap-2">
            {[10, 25, 50, 100].map((n) => (
              <button
                key={n}
                onClick={() => setQuantity(n)}
                className="flex-1 py-1.5 rounded border border-border text-[11px] text-ink-muted hover:text-ink hover:border-border-strong"
              >
                {n}
              </button>
            ))}
          </div>
          <label className="block pt-2">
            <span className="block text-[10px] font-bold tracking-wider text-ink-muted uppercase mb-1.5">
              Expiry date (optional)
            </span>
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full bg-bg-surface2 border border-border rounded px-3 py-2.5 text-xs text-ink outline-none focus:border-accent"
            />
          </label>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-2.5 text-xs">
          {[
            ['Package', packageName || '—'],
            ['Duration', duration || '—'],
            ['Quantity', String(quantity)],
            ['Expires', expiryDate || 'No expiry'],
          ].map(([label, value]) => (
            <div key={label} className="flex items-center justify-between py-2 border-b border-border/50">
              <span className="text-ink-muted">{label}</span>
              <span className="text-ink font-medium">{value}</span>
            </div>
          ))}
          <p className="text-[11px] text-ink-muted pt-1">
            Vouchers are created as individual "available" rows. Assign them to an agent from the voucher list afterward.
          </p>
        </div>
      )}

      {step === 4 && (
        <div className="flex flex-col items-center text-center py-6 gap-3">
          <div className="w-14 h-14 rounded-full bg-accent-green/10 border border-accent-green/30 flex items-center justify-center text-accent-green">
            <PartyPopper size={26} />
          </div>
          <div className="text-sm font-semibold text-ink">Vouchers generated</div>
          <div className="text-xs text-ink-muted max-w-[280px]">
            {quantity} vouchers for {packageName} are now available in the voucher list.
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
        {step > 1 && step < 4 ? (
          <Button variant="ghost" size="sm" onClick={() => setStep((s) => (s - 1) as Step)}>
            <ChevronLeft size={14} /> Back
          </Button>
        ) : (
          <span />
        )}

        {step < 3 && (
          <Button size="sm" disabled={step === 1 && !packageName.trim()} onClick={() => setStep((s) => (s + 1) as Step)}>
            Next <ChevronRight size={14} />
          </Button>
        )}
        {step === 3 && (
          <Button size="sm" loading={generating} onClick={handleGenerate}>
            Generate {quantity} vouchers
          </Button>
        )}
        {step === 4 && (
          <Button size="sm" onClick={onGenerated} className="ml-auto">
            Done
          </Button>
        )}
      </div>
    </Modal>
  );
}
