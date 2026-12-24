import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const ConfirmContext = createContext(null);

const VARIANT_STYLES = {
  danger: {
    iconBg: 'bg-rose-500/15 border-rose-500/30 text-rose-400',
    icon: '⚠️',
    button: 'bg-rose-600 hover:bg-rose-700 focus:ring-rose-500 text-white',
    border: 'border-rose-500/30',
  },
  warning: {
    iconBg: 'bg-amber-500/15 border-amber-500/30 text-amber-400',
    icon: '🚪',
    button: 'bg-rose-600 hover:bg-rose-700 focus:ring-rose-500 text-white',
    border: 'border-amber-500/30',
  },
  primary: {
    iconBg: 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300',
    icon: '✏️',
    button: 'bg-gradient-to-r from-[#5b7cfa] to-[#9775fa] hover:opacity-90 focus:ring-indigo-500 text-white',
    border: 'border-indigo-500/30',
  },
  success: {
    iconBg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400',
    icon: '💾',
    button: 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500 text-white',
    border: 'border-emerald-500/30',
  },
};

export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null);

  const confirm = useCallback((options = {}) => {
    const {
      title = 'Confirm Action',
      message = 'Are you sure you want to proceed?',
      confirmText = 'Confirm',
      cancelText = 'Cancel',
      variant = 'primary',
      icon,
    } = options;

    return new Promise((resolve) => {
      setDialog({ title, message, confirmText, cancelText, variant, icon, resolve });
    });
  }, []);

  const handleClose = useCallback((result) => {
    setDialog((current) => {
      if (current?.resolve) {
        current.resolve(result);
      }
      return null;
    });
  }, []);

  useEffect(() => {
    if (!dialog) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dialog, handleClose]);

  const style = VARIANT_STYLES[dialog?.variant] || VARIANT_STYLES.primary;

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      {dialog && (
        <div
          className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          onClick={() => handleClose(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
        >
          <div
            className={`bg-[#1a1f37] border ${style.border} rounded-2xl shadow-2xl max-w-md w-full p-6 text-white`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4">
              <div
                className={`w-11 h-11 rounded-xl border flex items-center justify-center text-xl shrink-0 ${style.iconBg}`}
              >
                {dialog.icon || style.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h3 id="confirm-dialog-title" className="text-lg font-bold text-white">
                  {dialog.title}
                </h3>
                <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                  {dialog.message}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-slate-700/70">
              <button
                type="button"
                onClick={() => handleClose(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition-colors"
              >
                {dialog.cancelText}
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => handleClose(true)}
                className={`px-5 py-2 rounded-lg text-sm font-semibold shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a1f37] ${style.button}`}
              >
                {dialog.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const context = useContext(ConfirmContext);
  if (!context) {
    throw new Error('useConfirm must be used within a ConfirmProvider');
  }
  return context;
}
