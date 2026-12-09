import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface Toast {
  id: number;
  kind: 'success' | 'error';
  message: string;
}

interface ToastContextValue {
  success: (message: string) => void;
  error: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback((kind: Toast['kind'], message: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, message }]);
    window.setTimeout(() => {
      setToasts((t) => t.filter((toast) => toast.id !== id));
    }, 5000);
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({
      success: (m) => push('success', m),
      error: (m) => push('error', m),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-6 top-5 z-[100] flex w-96 flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-start gap-2.5 rounded-card border border-line bg-white p-4 shadow-[0_4px_12px_rgba(15,23,42,0.1)]"
          >
            {toast.kind === 'success' ? (
              <CheckCircle2 size={20} strokeWidth={1.5} className="mt-px shrink-0 text-success" />
            ) : (
              <AlertCircle size={20} strokeWidth={1.5} className="mt-px shrink-0 text-danger" />
            )}
            <p className="flex-1 text-[14px] text-ink">{toast.message}</p>
            <button
              className="text-muted hover:text-body"
              onClick={() => setToasts((t) => t.filter((x) => x.id !== toast.id))}
              aria-label="Dismiss"
            >
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function ErrorBanner({ message, onDismiss }: { message: string; onDismiss?: () => void }) {
  return (
    <div className="flex items-start gap-2.5 rounded-card border border-danger bg-danger-bg p-4">
      <AlertCircle size={20} strokeWidth={1.5} className="mt-px shrink-0 text-danger" />
      <p className="flex-1 text-[14px] font-medium text-danger">{message}</p>
      {onDismiss && (
        <button className="text-danger/70 hover:text-danger" onClick={onDismiss} aria-label="Dismiss">
          <X size={16} strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}
