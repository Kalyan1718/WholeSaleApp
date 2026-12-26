import React, { createContext, useContext, useState, useCallback, useRef } from 'react';

const ToastActionContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const toastSeqRef = useRef(0);

  const showToast = useCallback((msg, type = 'info') => {
    const id = ++toastSeqRef.current;
    const item = typeof msg === 'string'
      ? { id, text: msg, type }
      : { id, text: msg.text, type: msg.type || type };

    setToasts([item]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2200);
  }, []);

  return (
    <ToastActionContext.Provider value={showToast}>
      {children}

      {/* Floating Toast Viewport (Right, below nav bar, slides right-to-left) */}
      {toasts.length > 0 && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[146px] sm:top-[116px] right-3 sm:right-6 z-50 flex flex-col items-end gap-1.5 max-w-[90vw] pointer-events-none"
        >
          {toasts.map((toast) => {
            const colorClass =
              toast.type === 'success'
                ? 'bg-primary-700 border-primary-500/50 shadow-primary-900/20'
                : toast.type === 'error'
                ? 'bg-orange-500 border-orange-400/50 shadow-orange-900/20'
                : 'bg-primary-700 border-primary-500/50 shadow-primary-900/20';
            return (
              <div
                key={toast.id}
                className={`px-4 py-2 rounded-xl text-white text-xs sm:text-sm font-bold shadow-lg border flex items-center gap-2 toast-slide-right ${colorClass}`}
              >
                <span className="w-2 h-2 rounded-full bg-white shrink-0" />
                <span className="truncate">{toast.text}</span>
              </div>
            );
          })}
        </div>
      )}
    </ToastActionContext.Provider>
  );
}

export function useToast() {
  const showToast = useContext(ToastActionContext);
  if (!showToast) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return { showToast };
}
