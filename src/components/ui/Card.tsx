import type { HTMLAttributes } from 'react';

export function Card({ className = '', children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`bg-bg-surface border border-border rounded-lg p-5 relative overflow-hidden ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardTitle({ className = '', children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`text-[10px] text-ink-muted tracking-[0.14em] font-semibold uppercase mb-3.5 ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
