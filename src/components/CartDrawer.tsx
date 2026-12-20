import { CheckCircle2, CreditCard, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext';
import { AuthGate } from './AuthGate';

function formatToman(amount: number) {
  return `${amount.toLocaleString('fa-IR')} تومان`;
}

export function CartDrawer() {
  const {
    user,
    cartOpen,
    setCartOpen,
    cartCourses,
    removeFromCart,
    couponCode,
    discountPercent,
    applyCoupon,
    checkoutOrder,
    paymentInfo,
  } = useAcademy();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState(couponCode);
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [step, setStep] = useState<'cart' | 'checkout' | 'done'>('cart');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [mode, setMode] = useState<'حضوری' | 'آنلاین'>('حضوری');
  const [refId, setRefId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      if (!fullName && user.name) setFullName(user.name);
      if (!phone && user.phone) setPhone(user.phone);
    }
  }, [user, fullName, phone]);

  if (!cartOpen) return null;

  const subtotal = cartCourses.reduce((sum, c) => sum + c.priceNum, 0);
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const total = subtotal - discountAmount;

  const handleApplyCoupon = async (e: FormEvent) => {
    e.preventDefault();
    const res = await applyCoupon(couponInput);
    setCouponMsg({ ok: res.ok, text: res.message });
  };

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !/^09\d{9}$/.test(phone.trim())) {
      setError('نام کامل و شماره موبایل ۱۱ رقمی معتبر (شروع با ۰۹) را وارد کنید.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const result = await checkoutOrder({ fullName, phone, mode });
      if (result.paymentUrl) {
        window.location.href = result.paymentUrl;
        return;
      }
      setRefId(result.refId || '');
      setStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ثبت سفارش');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setCartOpen(false);
    setTimeout(() => setStep('cart'), 200);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs" onClick={handleClose}>
      <aside
        className="w-full max-w-md bg-[var(--card)] h-full flex flex-col border-r border-[var(--border)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        aria-label="سبد دوره ها"
      >
        <div className="p-5 bg-[var(--navy)] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold">
            <ShoppingBag className="w-5 h-5 text-[var(--primary)]" />
            <span>سبد دوره ها ({cartCourses.length})</span>
          </div>
          <button type="button" onClick={handleClose} className="p-1.5 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {step === 'done' ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="w-14 h-14 text-[var(--success)] mx-auto" />
              <h3 className="font-bold text-lg">ثبت نام و تایید سفارش انجام شد</h3>
              {refId && (
                <div className="text-xs font-mono px-3 py-1.5 rounded-lg bg-[var(--bg)] inline-block">
                  کد پیگیری: {refId}
                </div>
              )}
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                دوره های انتخابی به پنل کارآموز شما اضافه شدند. همکاران آموزش آکادمی برای هماهنگی نهایی تماس می گیرند.
              </p>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate('/dashboard');
                }}
                className="w-full py-3 rounded-xl bg-[var(--primary)] text-white font-bold text-sm"
              >
                مشاهده در پنل کارآموز
              </button>
            </div>
          ) : cartCourses.length === 0 ? (
            <div className="py-14 text-center space-y-3">
              <ShoppingBag className="w-12 h-12 text-[var(--muted)] mx-auto opacity-50" />
              <p className="text-sm font-semibold">سبد دوره های شما خالی است</p>
              <p className="text-xs text-[var(--muted)]">
                از کاتالوگ دوره ها، دوره مورد نظر خود را اضافه کنید تا تخفیف و ثبت نام محاسبه شود.
              </p>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate('/courses');
                }}
                className="px-5 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold"
              >
                مشاهده کاتالوگ دوره ها
              </button>
            </div>
          ) : step === 'cart' ? (
            <>
              <div className="space-y-3">
                {cartCourses.map((c) => (
                  <div
                    key={c.id}
                    className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs text-[var(--primary)] font-bold">{c.deptLabel}</div>
                      <div className="font-bold text-sm mt-0.5">{c.title}</div>
                      <div className="text-xs text-[var(--muted)] mt-1">
                        {c.duration} • {c.price}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(c.id)}
                      className="p-1.5 text-[var(--muted)] hover:text-[var(--error)]"
                      aria-label={`حذف ${c.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <label className="text-xs font-bold flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[var(--primary)]" />
                  <span>کد تخفیف (نمونه فعال: PLUSMA15)</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="PLUSMA15"
                    dir="ltr"
                    className="flex-1 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[var(--navy)] text-white text-xs font-bold"
                  >
                    اعمال
                  </button>
                </div>
                {couponMsg && (
                  <p className={`text-xs ${couponMsg.ok ? 'text-[var(--success)]' : 'text-[var(--error)]'}`}>
                    {couponMsg.text}
                  </p>
                )}
              </form>

              <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">جمع دوره ها:</span>
                  <span className="font-semibold">{formatToman(subtotal)}</span>
                </div>
                {discountPercent > 0 && (
                  <div className="flex justify-between text-[var(--success)]">
                    <span>تخفیف ({discountPercent}٪):</span>
                    <span>- {formatToman(discountAmount)}</span>
                  </div>
                )}
                <div className="border-t border-[var(--border)] pt-2 flex justify-between text-sm font-extrabold">
                  <span>مبلغ نهایی:</span>
                  <span className="text-[var(--primary)]">{formatToman(total)}</span>
                </div>
              </div>
            </>
          ) : !user ? (
            <div className="space-y-4">
              <AuthGate
                compact
                requiredRoles={['student', 'instructor', 'employer', 'admin']}
                title="ثبت نام یا ورود کارآموز"
                subtitle="پیش از انتقال به درگاه پرداخت زرین پال، با پیامک (OTP) یا ایمیل وارد شوید تا دوره در حساب شما ثبت شود."
                allowRegister
                defaultRegisterRole="student"
              >
                {() => null}
              </AuthGate>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckout} className="space-y-4">
              <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[var(--primary)] shrink-0" />
                <span>
                  {paymentInfo.configured
                    ? `درگاه پرداخت فعال (${paymentInfo.provider})`
                    : 'درگاه پرداخت آماده اتصال (حالت ثبت آزمایشی تا تنظیم مرچنت کد)'}
                </span>
              </div>

              <div className="text-xs text-[var(--muted)]">
                مرحله ۲ از ۲ — تکمیل مشخصات ثبت نام ({cartCourses.length} دوره به مبلغ {formatToman(total)})
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">نام و نام خانوادگی</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="مثال: سارا محمدی"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">شماره موبایل</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09130000000"
                  dir="ltr"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">شیوه شرکت</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['حضوری', 'آنلاین'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMode(m)}
                      className={`py-2.5 rounded-xl text-xs font-bold border ${
                        mode === m
                          ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--primary)]'
                          : 'border-[var(--border)]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              {error && <p className="text-xs text-[var(--error)]">{error}</p>}
              <p className="text-[11px] text-[var(--muted)] leading-relaxed">
                ثبت سفارش به منزله مطالعه و پذیرش{' '}
                <Link
                  to="/terms"
                  onClick={handleClose}
                  className="text-[var(--primary)] font-bold underline"
                >
                  شرایط خرید، دسترسی و بازگشت وجه
                </Link>{' '}
                است.
              </p>
            </form>
          )}
        </div>

        {cartCourses.length > 0 && step !== 'done' && (
          <div className="p-5 border-t border-[var(--border)] bg-[var(--card)] flex gap-2">
            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-sm transition"
              >
                ادامه ثبت نام و تسویه
              </button>
            ) : !user ? (
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="w-full py-3 rounded-xl border border-[var(--border)] text-xs font-bold"
              >
                بازگشت به سبد خرید
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3 rounded-xl border border-[var(--border)] text-xs font-bold"
                >
                  بازگشت
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-sm transition disabled:opacity-60"
                >
                  {submitting ? 'در حال ثبت...' : 'تایید و پرداخت'}
                </button>
              </>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
