import { useEffect, useState, useCallback, useRef } from 'react';
import { api } from '../lib/api';
import { Icon } from './Icons';
import { fmtDate } from '../lib/format';

const typeTone = {
  inspection: 'bg-sky-100 text-sky-600',
  extinguisher: 'bg-brand-100 text-brand-600',
  maintenance: 'bg-emerald-100 text-emerald-600',
  user: 'bg-violet-100 text-violet-600',
  general: 'bg-ink-100 text-ink-500',
};
const typeIcon = {
  inspection: Icon.Calendar, extinguisher: Icon.Extinguisher,
  maintenance: Icon.Wrench, user: Icon.Users, general: Icon.Bell,
};

export default function NotificationBell() {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const timer = useRef(null);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/notifications', { params: { limit: 10 } });
      setItems(data.data || []);
    } catch { /* notification service may be offline; fail silently */ }
  }, []);

  useEffect(() => {
    load();
    timer.current = setInterval(load, 30000); // poll every 30s
    return () => clearInterval(timer.current);
  }, [load]);

  const unread = items.filter((n) => !n.isRead).length;

  const markRead = async (n) => {
    if (n.isRead) return;
    setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)));
    try { await api.put(`/notifications/${n.id}/read`); } catch { /* noop */ }
  };
  const markAll = async () => {
    const unreadItems = items.filter((n) => !n.isRead);
    setItems((prev) => prev.map((x) => ({ ...x, isRead: true })));
    await Promise.all(unreadItems.map((n) => api.put(`/notifications/${n.id}/read`).catch(() => {})));
  };

  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} title="Notifications"
        className="relative p-2 rounded-xl text-ink-500 hover:text-ink-800 hover:bg-ink-100 transition">
        <Icon.Bell className="w-5 h-5" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-[340px] max-w-[90vw] bg-white rounded-2xl shadow-soft border border-ink-100 z-40 animate-fade-up overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-ink-100">
              <p className="font-bold text-ink-900 text-sm">Notifications</p>
              {unread > 0 && <button onClick={markAll} className="text-xs font-semibold text-brand-600 hover:text-brand-700">Mark all read</button>}
            </div>
            <div className="max-h-[360px] overflow-y-auto">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-10 px-6">
                  <span className="w-10 h-10 rounded-xl bg-ink-100 text-ink-400 flex items-center justify-center mb-2"><Icon.Bell className="w-5 h-5" /></span>
                  <p className="text-sm text-ink-500">You're all caught up</p>
                </div>
              ) : (
                items.map((n) => {
                  const I = typeIcon[n.type] || Icon.Bell;
                  return (
                    <button key={n.id} onClick={() => markRead(n)}
                      className={`w-full flex gap-3 px-4 py-3 text-left border-b border-ink-50 hover:bg-ink-50 transition ${!n.isRead ? 'bg-brand-50/40' : ''}`}>
                      <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${typeTone[n.type] || typeTone.general}`}><I className="w-4 h-4" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-ink-800 truncate">{n.title}</span>
                          {!n.isRead && <span className="w-2 h-2 rounded-full bg-brand-500 shrink-0" />}
                        </span>
                        <span className="block text-xs text-ink-500 line-clamp-2">{n.message}</span>
                        <span className="block text-[11px] text-ink-400 mt-0.5">{fmtDate(n.createdAt)}</span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
