import { createContext, useContext, useState, useCallback } from 'react';
import { Icon } from './Icons';

const ToastCtx = createContext(null);
export const useToast = () => useContext(ToastCtx);

let id = 0;
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const dismiss = useCallback((tid) => setToasts((t) => t.filter((x) => x.id !== tid)), []);
  const push = useCallback((type, msg) => {
    const tid = ++id;
    setToasts((t) => [...t, { id: tid, type, msg }]);
    setTimeout(() => dismiss(tid), 4000);
  }, [dismiss]);

  const toast = {
    success: (m) => push('success', m),
    error: (m) => push('error', m),
    info: (m) => push('info', m),
  };

  const styles = {
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    error: 'bg-brand-50 text-brand-800 border-brand-200',
    info: 'bg-sky-50 text-sky-800 border-sky-200',
  };
  const icons = { success: Icon.Check, error: Icon.Alert, info: Icon.Bell };

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 w-[min(92vw,360px)]">
        {toasts.map((t) => {
          const I = icons[t.type];
          return (
            <div key={t.id} className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-soft animate-fade-up ${styles[t.type]}`}>
              <I className="w-5 h-5 mt-0.5 shrink-0" />
              <p className="text-sm font-medium flex-1">{t.msg}</p>
              <button onClick={() => dismiss(t.id)} className="opacity-60 hover:opacity-100"><Icon.Close className="w-4 h-4" /></button>
            </div>
          );
        })}
      </div>
    </ToastCtx.Provider>
  );
}
