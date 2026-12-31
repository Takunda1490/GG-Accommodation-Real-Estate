/* eslint-disable react-refresh/only-export-components */

import { createContext, useCallback, useContext, useState } from 'react';

// --- Toast context: lightweight success/error notifications for mutations ---
const ToastContext = createContext(undefined);

let nextId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (message, variant = 'success', timeout = 4000) => {
      const id = ++nextId;
      setToasts((prev) => [...prev, { id, message, variant }]);
      if (timeout > 0) {
        setTimeout(() => dismiss(id), timeout);
      }
      return id;
    },
    [dismiss]
  );

  const success = useCallback((message) => push(message, 'success'), [push]);
  const error = useCallback((message) => push(message, 'error'), [push]);

  return (
    <ToastContext.Provider value={{ success, error, dismiss }}>
      {children}
      <div
        className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2"
        role="region"
        aria-label="Notifications"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            aria-live="polite"
            className={`min-w-[240px] max-w-sm px-4 py-3 rounded-lg shadow-lg border text-sm flex items-start gap-3 animate-[toast-in_0.15s_ease-out] ${
              t.variant === 'error'
                ? 'bg-red-50 border-red-200 text-red-800'
                : 'bg-green-50 border-green-200 text-green-800'
            }`}
          >
            <span aria-hidden="true">{t.variant === 'error' ? '✕' : '✓'}</span>
            <span className="flex-1">{t.message}</span>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="text-gray-400 hover:text-gray-600"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
