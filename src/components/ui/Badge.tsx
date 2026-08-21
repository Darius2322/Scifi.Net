import type { ReactNode } from 'react';

export type BadgeTone = 'accent' | 'success' | 'warn' | 'danger' | 'neutral';

const toneClasses: Record<BadgeTone, string> = {
  accent: 'bg-accent/10 text-accent border-accent/25',
  success: 'bg-accent-green/10 text-accent-green border-accent-green/25',
  warn: 'bg-warn/10 text-warn border-warn/25',
  danger: 'bg-danger/10 text-danger border-danger/25',
  neutral: 'bg-bg-surface3 text-ink-muted border-border',
};

/**
 * Maps common domain statuses to a tone. Extend as new statuses are added
 * (installations, tickets, refunds, etc.) so every module gets consistent
 * badge colors instead of choosing tones ad hoc.
 */
export function toneForStatus(status: string): BadgeTone {
  const s = status.toLowerCase();
  if (['active', 'available', 'completed', 'resolved', 'online', 'used', 'paid'].includes(s)) return 'success';
  if (['pending', 'scheduled', 'in progress', 'investigating', 'waiting', 'assigned'].includes(s)) return 'accent';
  if (['expiring', 'warning', 'tentative'].includes(s)) return 'warn';
  if (['expired', 'suspended', 'faulty', 'cancelled', 'offline', 'failed'].includes(s)) return 'danger';
  return 'neutral';
}

export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 border rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${toneClasses[tone]}`}
    >
      {children}
    </span>
  );
}
