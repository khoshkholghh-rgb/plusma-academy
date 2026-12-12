import { Lock, LogIn, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useAcademy, type AuthUser } from '../context/AcademyContext';

interface AuthGateProps {
  requiredRoles: Array<'admin' | 'instructor' | 'student'>;
  title: string;
  subtitle: string;
  allowRegister?: boolean;
  defaultRegisterRole?: 'instructor' | 'student';
  children: (user: AuthUser) => React.ReactNode;
}

export function AuthGate({
  requiredRoles,
  title,
  subtitle,
  allowRegister = false,
  defaultRegisterRole = 'student',
  children,
}: AuthGateProps) {
  const { user, login, register, logout } = useAcademy();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user && requiredRoles.includes(user.role)) {
    return <>{children(user)}</>;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedIn =
        mode === 'login'
          ? await login(email, password)
          : await register(name, email, password, defaultRegisterRole);

      if (!requiredRoles.includes(loggedIn.role)) {
        setError('حساب کاربری شما مجوز دسترسی به این بخش را ندارد.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ورود به سیستم');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="p-7 rounded-3xl bg-[var(--card)] border border-[var(--border)] shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[var(--navy)] text-[var(--primary)] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-extrabold text-xl">{title}</h1>
          <p className="text-xs text-[var(--muted)]">{subtitle}</p>
        </div>

        {user && !requiredRoles.includes(user.role) && (
          <div className="p-3.5 rounded-xl bg-[var(--warning)]/15 border border-[var(--warning)]/40 text-xs flex items-center justify-between gap-2">
            <span>شما با نقش «{user.role}» وارد شده اید که مجاز به این بخش نیست.</span>
            <button type="button" onClick={logout} className="font-bold text-[var(--primary)] hover:underline shrink-0">
              خروج
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && allowRegister && (
            <div>
              <label className="block text-xs font-bold mb-1">نام و نام خانوادگی</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="نام کامل"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold mb-1">ایمیل</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@plusmaacademy.ir"
              dir="ltr"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">رمز عبور</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              dir="ltr"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
              required
            />
          </div>

          {error && <p className="text-xs text-[var(--error)] font-semibold">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            {mode === 'login' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            <span>{loading ? 'در حال بررسی...' : mode === 'login' ? 'ورود به پنل' : 'ثبت نام و ورود'}</span>
          </button>
        </form>

        {allowRegister && (
          <div className="text-center text-xs text-[var(--muted)] pt-2 border-t border-[var(--border)]">
            {mode === 'login' ? (
              <button type="button" onClick={() => setMode('register')} className="text-[var(--primary)] font-bold hover:underline">
                حساب ندارید؟ ثبت نام سریع
              </button>
            ) : (
              <button type="button" onClick={() => setMode('login')} className="text-[var(--primary)] font-bold hover:underline">
                قبلا ثبت نام کرده اید؟ ورود
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
