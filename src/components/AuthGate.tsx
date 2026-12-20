import { Lock, LogIn, Smartphone, UserPlus } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useAcademy, type AuthUser } from '../context/AcademyContext';

interface AuthGateProps {
  requiredRoles: Array<'admin' | 'instructor' | 'student' | 'employer'>;
  title: string;
  subtitle: string;
  allowRegister?: boolean;
  defaultRegisterRole?: 'instructor' | 'student' | 'employer';
  compact?: boolean;
  children: (user: AuthUser) => React.ReactNode;
}

export function AuthGate({
  requiredRoles,
  title,
  subtitle,
  allowRegister = false,
  defaultRegisterRole = 'student',
  compact = false,
  children,
}: AuthGateProps) {
  const { user, login, register, sendOtp, verifyOtp, logout } = useAcademy();
  const [authTab, setAuthTab] = useState<'email' | 'otp'>(allowRegister ? 'otp' : 'email');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [otpHint, setOtpHint] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const t = setInterval(() => setOtpCooldown((c) => (c > 0 ? c - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [otpCooldown]);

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

  const handleSendOtp = async () => {
    setError('');
    setOtpHint('');
    setLoading(true);
    try {
      const res = await sendOtp(phone);
      setOtpSent(true);
      setOtpCooldown(120);
      if (res.devCode) {
        setOtpHint(`کد آزمایشی توسعه: ${res.devCode}`);
      } else {
        setOtpHint(`کد تایید به شماره ${res.phone} پیامک شد.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ارسال کد تایید');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedIn = await verifyOtp(phone, otpCode, name.trim() || undefined, defaultRegisterRole);
      if (!requiredRoles.includes(loggedIn.role)) {
        setError('حساب کاربری شما مجوز دسترسی به این بخش را ندارد.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'کد تایید نامعتبر است');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={compact ? 'w-full' : 'max-w-md mx-auto px-4 py-14'}>
      <div className={`${compact ? 'p-5 rounded-2xl' : 'p-7 rounded-3xl shadow-xl'} bg-[var(--card)] border border-[var(--border)] space-y-5`}>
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

        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[var(--bg)] border border-[var(--border)]">
          <button
            type="button"
            onClick={() => {
              setAuthTab('otp');
              setError('');
            }}
            className={`py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
              authTab === 'otp' ? 'bg-[var(--navy)] text-white' : 'text-[var(--muted)]'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>ورود با پیامک (OTP)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthTab('email');
              setError('');
            }}
            className={`py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
              authTab === 'email' ? 'bg-[var(--navy)] text-white' : 'text-[var(--muted)]'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>ورود با ایمیل</span>
          </button>
        </div>

        {authTab === 'otp' ? (
          <form onSubmit={handleVerifyOtp} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold mb-1">شماره موبایل</label>
              <div className="flex gap-2">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09123456789"
                  dir="ltr"
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
                  required
                />
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={loading || otpCooldown > 0 || !phone.trim()}
                  className="px-3.5 py-2.5 rounded-xl bg-[var(--navy)] text-white text-xs font-bold shrink-0 disabled:opacity-50"
                >
                  {otpCooldown > 0 ? `${otpCooldown} ثانیه` : otpSent ? 'ارسال مجدد' : 'ارسال کد'}
                </button>
              </div>
            </div>

            {otpSent && (
              <>
                {allowRegister && (
                  <div>
                    <label className="block text-xs font-bold mb-1">نام و نام خانوادگی (برای کاربران جدید)</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="نام کامل"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold mb-1">کد تایید ۶ رقمی</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="------"
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-center text-base tracking-[0.4em] font-mono"
                    required
                  />
                </div>
              </>
            )}

            {otpHint && <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">{otpHint}</p>}
            {error && <p className="text-xs text-[var(--error)] font-semibold">{error}</p>}

            {otpSent && (
              <button
                type="submit"
                disabled={loading || otpCode.trim().length < 4}
                className="w-full py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" />
                <span>{loading ? 'در حال تایید...' : 'تایید و ورود'}</span>
              </button>
            )}
          </form>
        ) : (
          <>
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
                <label className="block text-xs font-bold mb-1">نام کاربری یا ایمیل</label>
                <input
                  name="username"
                  type="text"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
          </>
        )}
      </div>
    </div>
  );
}
