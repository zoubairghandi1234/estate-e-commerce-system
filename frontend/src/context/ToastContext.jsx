import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Info, X, AlertTriangle, XCircle } from 'lucide-react';

const ToastContext = createContext(null);

const VARIANTS = {
  success: { icon: CheckCircle2, className: 'text-success', bar: 'bg-success' },
  error: { icon: XCircle, className: 'text-error', bar: 'bg-error' },
  warning: { icon: AlertTriangle, className: 'text-warning', bar: 'bg-warning' },
  info: { icon: Info, className: 'text-primary', bar: 'bg-primary' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
    if (timers.current[id]) {
      window.clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
  }, []);

  const toast = useCallback(
    (message, variant = 'success') => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((current) => [...current.slice(-2), { id, message, variant }]);
      timers.current[id] = window.setTimeout(() => dismiss(id), 4200);
      return id;
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed bottom-5 right-5 z-[120] flex w-[min(380px,calc(100vw-2.5rem))] flex-col gap-2"
        aria-live="polite"
        aria-atomic="false"
      >
        {toasts.map((item) => {
          const config = VARIANTS[item.variant] || VARIANTS.success;
          const Icon = config.icon;
          return (
            <div
              key={item.id}
              className="pointer-events-auto flex items-start gap-3 overflow-hidden rounded-md border border-outline-variant bg-surface p-4 shadow-xl"
              role="status"
            >
              <span className={`absolute left-0 top-0 h-full w-1 ${config.bar}`} aria-hidden="true" />
              <Icon size={20} className={`mt-0.5 shrink-0 ${config.className}`} aria-hidden="true" />
              <p className="flex-1 font-body text-body-md text-on-surface">{item.message}</p>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Fermer la notification"
                className="rounded p-0.5 text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface"
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast doit être utilisé dans ToastProvider');
  return context;
}
