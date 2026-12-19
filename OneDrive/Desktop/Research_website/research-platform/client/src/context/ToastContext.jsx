import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext({
  toast: {
    success: () => {},
    error: () => {},
    info: () => {},
  },
  dismissToast: () => {},
});

const STYLES = {
  success: {
    accent: 'bg-[#256FA3] text-[#FFFFFF]',
    border: 'border-[#256FA3]/25',
    titleDefault: 'Success',
    Icon: CheckCircle2,
  },
  error: {
    accent: 'bg-rose-600 text-[#FFFFFF]',
    border: 'border-rose-200',
    titleDefault: 'Error',
    Icon: AlertCircle,
  },
  info: {
    accent: 'bg-[#17191D] text-[#FFFFFF]',
    border: 'border-[#DCDDDF]',
    titleDefault: 'Notice',
    Icon: Info,
  },
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const t = timersRef.current.get(id);
    if (t) {
      clearTimeout(t);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const show = useCallback(
    (type, message, title) => {
      if (!message) return;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const duration = type === 'error' ? 6000 : 4200;

      setToasts((prev) => {
        const next = [...prev, { id, type, message: String(message), title }];
        return next.slice(-4);
      });

      const timer = setTimeout(() => {
        dismissToast(id);
      }, duration);
      timersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  const toast = {
    success: (message, title) => show('success', message, title),
    error: (message, title) => show('error', message, title),
    info: (message, title) => show('info', message, title),
  };

  return (
    <ToastContext.Provider value={{ toast, dismissToast }}>
      {children}

      {/* Global Floating Notification Popups */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed top-4 right-3 left-3 sm:left-auto sm:right-5 z-[100] flex flex-col gap-2.5 sm:w-full sm:max-w-sm pointer-events-none"
      >
        <AnimatePresence initial={false}>
          {toasts.map((item) => {
            const cfg = STYLES[item.type] || STYLES.info;
            const Icon = cfg.Icon;
            return (
              <motion.div
                key={item.id}
                role={item.type === 'error' ? 'alert' : 'status'}
                initial={{ opacity: 0, y: -16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className={`pointer-events-auto bg-[#FFFFFF] border ${cfg.border} rounded-2xl p-3.5 sm:p-4 shadow-editorial-hover flex items-start gap-3`}
              >
                <div className={`w-8 h-8 rounded-xl ${cfg.accent} flex items-center justify-center shrink-0 mt-0.5`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-[#17191D]">
                    {item.title || cfg.titleDefault}
                  </div>
                  <p className="text-xs font-normal text-[#777777] mt-0.5 leading-relaxed break-words">
                    {item.message}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(item.id)}
                  aria-label="Close notification"
                  className="p-1 rounded-lg text-[#777777] hover:text-[#17191D] hover:bg-[#EEEDE9] transition-colors shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
