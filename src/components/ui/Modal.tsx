import { type ReactNode, useEffect } from 'react';
import { X } from 'lucide-react';

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  maxWidth = '520px',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: string;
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
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div
        className="relative w-full bg-bg-surface border border-border-strong rounded-t-lg sm:rounded-lg
          max-h-[92vh] overflow-y-auto flex flex-col shadow-2xl pb-[env(safe-area-inset-bottom)] sm:pb-0"
        style={{ maxWidth }}
      >
        {/* Drag handle — mobile bottom-sheet affordance */}
        <div className="w-10 h-1 rounded-full bg-border-strong mx-auto mt-2.5 sm:hidden" />

        <div className="px-5 py-4 border-b border-border flex items-center justify-between sticky top-0 bg-bg-surface z-10">
          <h2 className="text-sm font-bold text-ink">{title}</h2>
          <button onClick={onClose} className="text-ink-muted hover:text-danger p-1" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="px-5 py-4 flex-1">{children}</div>

        {footer && <div className="px-5 py-3.5 border-t border-border flex justify-end gap-2.5">{footer}</div>}
      </div>
    </div>
  );
}
