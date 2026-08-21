import { type ReactNode, useEffect } from 'react';
import { X } from 'lucide-react';

export function SlideOver({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div
        className="relative w-full sm:w-[440px] h-full bg-bg-surface border-l border-border-strong
          flex flex-col shadow-2xl animate-[slideIn_.25s_ease-out]"
      >
        <div className="px-5 py-4 border-b border-border flex items-start justify-between flex-shrink-0">
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-ink truncate">{title}</h2>
            {subtitle && <p className="text-[11px] text-ink-muted mt-0.5 truncate">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="text-ink-muted hover:text-danger p-1 flex-shrink-0" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>

        {footer && <div className="px-5 py-3.5 border-t border-border flex justify-end gap-2.5 flex-shrink-0">{footer}</div>}
      </div>
    </div>
  );
}
