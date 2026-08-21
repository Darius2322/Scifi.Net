import type { LucideIcon } from 'lucide-react';

interface Props {
  label: string;
  value: string;
  icon: LucideIcon;
  accent?: 'accent' | 'green' | 'warn' | 'danger';
  onClick?: () => void;
  trend?: string;
}

const accentColor: Record<NonNullable<Props['accent']>, string> = {
  accent: 'var(--accent)',
  green: 'var(--accent-green)',
  warn: 'var(--warn)',
  danger: 'var(--danger)',
};

export function StatCard({ label, value, icon: Icon, accent = 'accent', onClick, trend }: Props) {
  const clickable = Boolean(onClick);
  return (
    <div
      onClick={onClick}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onKeyDown={(e) => {
        if (clickable && (e.key === 'Enter' || e.key === ' ')) onClick?.();
      }}
      className={`relative overflow-hidden bg-bg-surface border border-border rounded-lg p-4 transition-colors
        ${clickable ? 'cursor-pointer hover:border-border-strong' : ''}`}
    >
      <div className="flex items-start justify-between">
        <div className="w-8 h-8 rounded-md bg-bg-surface2 flex items-center justify-center" style={{ color: accentColor[accent] }}>
          <Icon size={16} strokeWidth={2} />
        </div>
        {trend && <span className="text-[10px] text-ink-muted">{trend}</span>}
      </div>
      <div className="text-2xl font-bold text-ink mt-3 font-mono tabular-nums">{value}</div>
      <div className="text-[10px] text-ink-muted tracking-wider uppercase mt-1">{label}</div>
      <div
        className="absolute bottom-0 left-0 right-0 h-0.5 opacity-40"
        style={{ background: `linear-gradient(90deg, transparent, ${accentColor[accent]}, transparent)` }}
      />
    </div>
  );
}
