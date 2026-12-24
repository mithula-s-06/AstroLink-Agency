import React, { createContext, useContext, useState, useCallback, useRef } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const showToast = useCallback((message, type = 'info') => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setToast({ message, type, id: Date.now() });
    timerRef.current = setTimeout(() => {
      setToast(null);
      timerRef.current = null;
    }, 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div
          className={`fixed bottom-8 right-8 z-[9999] px-6 py-4 rounded-lg shadow-2xl flex items-center gap-3 transition-all transform duration-300 min-w-[300px] max-w-[450px] border text-white ${
            toast.type === 'success'
              ? 'bg-[#1e293b] border-l-4 border-l-emerald-500 border-slate-700'
              : toast.type === 'error'
              ? 'bg-[#1e293b] border-l-4 border-l-rose-500 border-slate-700'
              : 'bg-[#1e293b] border-l-4 border-l-blue-500 border-slate-700'
          }`}
        >
          <span className="text-xl">
            {toast.type === 'success' ? '✓' : toast.type === 'error' ? '⚠️' : 'ℹ️'}
          </span>
          <p className="text-sm font-medium leading-relaxed">{toast.message}</p>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    return { showToast: console.log };
  }
  return context;
}
