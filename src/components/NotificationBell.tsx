import { Bell, CheckCheck } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { useAcademy } from '../context/AcademyContext';

interface AcademyNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  link: string;
  read: boolean;
  createdAt: string;
}

// Phase 21: a real in-site notification bell. Every item here was written
// server-side at the moment of a real event (purchase confirmed, mentor
// session confirmed, refund decided, lab feedback given) -- nothing is
// generated on the client, and an empty list just means nothing has
// happened yet, not a loading/placeholder state.
export function NotificationBell() {
  const { user } = useAcademy();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AcademyNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await apiFetch<{ notifications: AcademyNotification[]; unreadCount: number }>(
        '/api/notifications'
      );
      setItems(res.notifications);
      setUnreadCount(res.unreadCount);
      setLoaded(true);
    } catch {
      // stay silent -- the bell simply shows nothing new
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    refresh();
    const interval = setInterval(refresh, 45000);
    return () => clearInterval(interval);
  }, [user, refresh]);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [open]);

  if (!user) return null;

  const handleOpen = () => {
    setOpen((v) => !v);
    if (!loaded) refresh();
  };

  const handleItemClick = async (n: AcademyNotification) => {
    setOpen(false);
    if (!n.read) {
      setItems((prev) => prev.map((it) => (it.id === n.id ? { ...it, read: true } : it)));
      setUnreadCount((c) => Math.max(0, c - 1));
      apiFetch(`/api/notifications/${n.id}/read`, { method: 'PATCH' }).catch(() => {});
    }
    if (n.link) navigate(n.link);
  };

  const handleReadAll = async () => {
    setItems((prev) => prev.map((it) => ({ ...it, read: true })));
    setUnreadCount(0);
    try {
      await apiFetch('/api/notifications/read-all', { method: 'PATCH' });
    } catch {
      // next refresh will reconcile
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={handleOpen}
        className="relative p-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] hover:border-[var(--primary)] transition"
        aria-label="اعلان‌ها"
        title="اعلان‌ها"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -left-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--error)] text-white text-[11px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? '۹+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute left-0 mt-2 w-80 max-h-96 overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xl z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
            <span className="text-sm font-extrabold">اعلان‌ها</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleReadAll}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--primary)]"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                همه خوانده شد
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-[var(--muted)]">اعلانی ندارید.</div>
          ) : (
            <ul>
              {items.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => handleItemClick(n)}
                    className={`w-full text-right px-4 py-3 border-b border-[var(--border)] last:border-0 transition hover:bg-[var(--bg)] ${
                      n.read ? '' : 'bg-[var(--primary)]/5'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {!n.read && <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--primary)] shrink-0" />}
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold">{n.title}</div>
                        {n.body && <div className="text-[11px] text-[var(--muted)] mt-0.5">{n.body}</div>}
                        <div className="text-[10px] text-[var(--muted)] mt-1">
                          {new Date(n.createdAt).toLocaleString('fa-IR')}
                        </div>
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
