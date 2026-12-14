import { Laptop2, LogOut, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import { useAcademy } from '../context/AcademyContext';

interface AccountSession {
  id: string;
  deviceLabel: string;
  ip: string;
  createdAt: string;
  lastSeenAt: string;
  current: boolean;
}

// Phase 23: Account Center + Device Management. Every row here is a real
// login record created server-side at sign-in time (see createSession in
// server.mjs) -- nothing is a fabricated/placeholder device, and an empty
// list (impossible while viewing this, since viewing it requires an active
// session) would simply mean no sessions exist yet.
export function AccountSecurityPanel() {
  const { user } = useAcademy();
  const [sessions, setSessions] = useState<AccountSession[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [revokingOthers, setRevokingOthers] = useState(false);
  const [msg, setMsg] = useState('');

  const refresh = async () => {
    try {
      const res = await apiFetch<{ sessions: AccountSession[] }>('/api/me/sessions');
      setSessions(res.sessions);
    } catch {
      setSessions([]);
    }
  };

  useEffect(() => {
    if (user) refresh();
  }, [user]);

  if (!user) return null;

  const handleRevoke = async (id: string) => {
    setBusyId(id);
    setMsg('');
    try {
      await apiFetch(`/api/me/sessions/${id}`, { method: 'DELETE' });
      setSessions((prev) => (prev || []).filter((s) => s.id !== id));
    } catch {
      setMsg('خروج از این دستگاه با خطا مواجه شد.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRevokeOthers = async () => {
    setRevokingOthers(true);
    setMsg('');
    try {
      const res = await apiFetch<{ revokedCount: number }>('/api/me/sessions/revoke-others', { method: 'POST' });
      setSessions((prev) => (prev || []).filter((s) => s.current));
      setMsg(res.revokedCount > 0 ? `از ${res.revokedCount} دستگاه دیگر خارج شدید.` : 'دستگاه فعال دیگری یافت نشد.');
    } catch {
      setMsg('این عملیات با خطا مواجه شد.');
    } finally {
      setRevokingOthers(false);
    }
  };

  const otherCount = (sessions || []).filter((s) => !s.current).length;

  return (
    <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="font-extrabold text-base flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[var(--primary)]" />
          <span>امنیت حساب و دستگاه‌ها</span>
        </h2>
        {otherCount > 0 && (
          <button
            type="button"
            onClick={handleRevokeOthers}
            disabled={revokingOthers}
            className="text-[11px] font-bold text-[var(--error)] disabled:opacity-60"
          >
            {revokingOthers ? 'در حال خروج...' : 'خروج از سایر دستگاه‌ها'}
          </button>
        )}
      </div>

      {msg && <p className="text-xs text-[var(--muted)]">{msg}</p>}

      {sessions === null ? (
        <p className="text-xs text-[var(--muted)]">در حال بارگذاری...</p>
      ) : sessions.length === 0 ? (
        <p className="text-xs text-[var(--muted)]">دستگاه فعالی یافت نشد.</p>
      ) : (
        <ul className="space-y-2">
          {sessions.map((s) => (
            <li
              key={s.id}
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Laptop2 className="w-4 h-4 text-[var(--muted)] shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <span>{s.deviceLabel}</span>
                    {s.current && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[var(--success)]/15 text-[var(--success)] text-[10px] font-bold">
                        این دستگاه
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-[var(--muted)] mt-0.5">
                    آخرین فعالیت: {new Date(s.lastSeenAt).toLocaleString('fa-IR')}
                    {s.ip ? ` • ${s.ip}` : ''}
                  </div>
                </div>
              </div>
              {!s.current && (
                <button
                  type="button"
                  onClick={() => handleRevoke(s.id)}
                  disabled={busyId === s.id}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--error)] shrink-0 disabled:opacity-60"
                  title="خروج از این دستگاه"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {busyId === s.id ? 'در حال خروج...' : 'خروج'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
