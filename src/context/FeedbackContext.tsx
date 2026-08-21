import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Info } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

type ToastKind = 'success' | 'error' | 'info';
interface Toast {
  id: number;
  kind: ToastKind;
  message: string;
}

interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
}

interface FeedbackState {
  toast: (kind: ToastKind, message: string) => void;
  confirm: (opts: ConfirmOptions) => Promise<boolean>;
}

const FeedbackContext = createContext<FeedbackState | undefined>(undefined);

const toastIcon: Record<ToastKind, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
};
const toastColor: Record<ToastKind, string> = {
  success: 'text-accent-green border-accent-green/30',
  error: 'text-danger border-danger/30',
  info: 'text-accent border-accent/30',
};

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmState, setConfirmState] = useState<
    (ConfirmOptions & { resolve: (v: boolean) => void }) | null
  >(null);

  const toast = useCallback((kind: ToastKind, message: string) => {
    const id = Date.now();
    setToasts((t) => [...t, { id, kind, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  const confirm = useCallback((opts: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setConfirmState({ ...opts, resolve });
    });
  }, []);

  return (
    <FeedbackContext.Provider value={{ toast, confirm }}>
      {children}

      {/* Toast stack */}
      <div className="fixed bottom-20 lg:bottom-5 right-4 z-[60] flex flex-col gap-2 max-w-xs">
        {toasts.map((t) => {
          const Icon = toastIcon[t.kind];
          return (
            <div
              key={t.id}
              className={`flex items-start gap-2.5 bg-bg-surface border rounded-md px-3.5 py-2.5 text-xs text-ink shadow-lg ${toastColor[t.kind]}`}
            >
              <Icon size={15} className="flex-shrink-0 mt-0.5" />
              {t.message}
            </div>
          );
        })}
      </div>

      {/* Confirm dialog — replaces window.confirm() everywhere (spec §43, §65) */}
      <Modal
        open={!!confirmState}
        onClose={() => {
          confirmState?.resolve(false);
          setConfirmState(null);
        }}
        title={confirmState?.title ?? ''}
        maxWidth="420px"
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                confirmState?.resolve(false);
                setConfirmState(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant={confirmState?.destructive ? 'danger' : 'primary'}
              size="sm"
              onClick={() => {
                confirmState?.resolve(true);
                setConfirmState(null);
              }}
            >
              {confirmState?.confirmLabel ?? 'Confirm'}
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3">
          {confirmState?.destructive && (
            <AlertTriangle size={18} className="text-danger flex-shrink-0 mt-0.5" />
          )}
          <p className="text-xs text-ink-muted leading-relaxed">{confirmState?.description}</p>
        </div>
      </Modal>
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) throw new Error('useFeedback must be used within FeedbackProvider');
  return ctx;
}
