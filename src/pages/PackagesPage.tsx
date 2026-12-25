import { CheckCircle2, Layers, Sparkles, Tag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AuthGate } from '../components/AuthGate';
import { useAcademy } from '../context/AcademyContext';
import { apiFetch, getActiveReferralCode } from '../lib/api';
import { usePageMeta } from '../lib/seo';

interface PackageCourseRef {
  id: string;
  title: string;
  priceNum: number;
  bannerImg?: string;
}

interface PackageCard {
  id: string;
  title: string;
  type: string;
  description: string;
  coverImg?: string;
  instructorName: string;
  priceNum: number;
  individualTotal: number;
  salesCount: number;
  courses: PackageCourseRef[];
}

const TYPE_LABEL: Record<string, string> = {
  bundle: 'بسته ترکیبی',
  career: 'بسته مسیر شغلی',
  instructor: 'بسته مدرس',
  skill: 'بسته مهارتی',
  corporate: 'بسته سازمانی',
};

function formatToman(n: number) {
  return n === 0 ? 'رایگان' : `${n.toLocaleString('fa-IR')} تومان`;
}

function PackageListView() {
  const [packages, setPackages] = useState<PackageCard[] | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ packages: PackageCard[] }>('/api/packages').then((res) => {
      if (active) setPackages(res.packages || []);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)]">
          <Sparkles className="w-4 h-4" />
          <span>بسته‌های آموزشی</span>
        </span>
        <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">چند دوره را با هم و با قیمتی ترکیبی تهیه کنید</h1>
        <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
          بسته‌ها مجموعه‌ای از دوره‌های واقعی و منتشرشده پلاسما آکادمی هستند که با قیمتی ترکیبی و پس از تایید مدیر عرضه می‌شوند.
        </p>
      </div>

      {packages === null ? (
        <p className="text-sm text-[var(--muted)]">در حال بارگذاری...</p>
      ) : packages.length === 0 ? (
        <div className="p-8 rounded-2xl border border-dashed border-[var(--border)] text-center text-sm text-[var(--muted)] leading-relaxed">
          در حال حاضر هیچ بسته‌ای منتشر نشده است. مدرسان می‌توانند از{' '}
          <Link to="/instructor-portal" className="text-[var(--primary)] font-bold hover:underline">
            پورتال اساتید
          </Link>{' '}
          بسته جدید پیشنهاد دهند.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {packages.map((p) => {
            const savingPct = p.individualTotal > 0 ? Math.round(100 - (p.priceNum / p.individualTotal) * 100) : 0;
            return (
              <Link
                key={p.id}
                to={`/packages/${p.id}`}
                className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3 hover:border-[var(--primary)] transition block"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded bg-[var(--primary)]/10 text-[var(--primary)] text-[11px] font-bold">
                    {TYPE_LABEL[p.type] || 'بسته'}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-[var(--muted)]">
                    <Layers className="w-3.5 h-3.5" />
                    {p.courses.length} دوره
                  </span>
                </div>
                <h3 className="font-extrabold text-base">{p.title}</h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed line-clamp-2">{p.description}</p>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
                  <div className="flex flex-col">
                    {savingPct > 0 && (
                      <span className="text-[10px] text-[var(--muted)] line-through">{formatToman(p.individualTotal)}</span>
                    )}
                    <span className="font-bold text-[var(--primary)]">{formatToman(p.priceNum)}</span>
                  </div>
                  {savingPct > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[var(--success)]/10 text-[var(--success)] text-[10px] font-bold">
                      {savingPct}٪ صرفه‌جویی
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function PackageDetailContent({ packageId }: { packageId: string }) {
  const { markCoursesEnrolled } = useAcademy();
  const [pkg, setPkg] = useState<PackageCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setLoading(true);
    apiFetch<{ package: PackageCard }>(`/api/packages/${packageId}`)
      .then((res) => setPkg(res.package))
      .catch((err) => setMessage({ ok: false, text: err instanceof Error ? err.message : 'خطا در دریافت اطلاعات بسته' }))
      .finally(() => setLoading(false));
  }, [packageId]);

  const handleBuy = async () => {
    if (!pkg) return;
    setBuying(true);
    setMessage(null);
    try {
      const res = await apiFetch<{
        order: { id: string; authority: string; orderToken: string };
        paymentUrl: string | null;
        isSandbox: boolean;
      }>('/api/payments/checkout', {
        method: 'POST',
        body: JSON.stringify({ packageId: pkg.id, mode: 'آنلاین', referralCode: getActiveReferralCode() }),
      });

      if (res.paymentUrl) {
        window.location.href = res.paymentUrl;
        return;
      }

      const verify = await apiFetch<{ verified: boolean; refId?: string }>('/api/payments/verify', {
        method: 'POST',
        body: JSON.stringify({ orderId: res.order.id, authority: res.order.authority, orderToken: res.order.orderToken }),
      });
      if (verify.verified) {
        markCoursesEnrolled(pkg.courses.map((c) => c.id));
        setMessage({ ok: true, text: `خرید بسته با موفقیت انجام شد. کد پیگیری: ${verify.refId || ''}` });
      } else {
        setMessage({ ok: false, text: 'تایید پرداخت انجام نشد.' });
      }
    } catch (err) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : 'خطا در ثبت خرید بسته' });
    } finally {
      setBuying(false);
    }
  };

  if (loading) return <p className="text-sm text-[var(--muted)]">در حال بارگذاری...</p>;
  if (!pkg) return <p className="text-sm text-[var(--error)]">بسته یافت نشد.</p>;

  const savingPct = pkg.individualTotal > 0 ? Math.round(100 - (pkg.priceNum / pkg.individualTotal) * 100) : 0;

  return (
    <div className="space-y-5">
      <div>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[11px]">
          <Tag className="w-3 h-3" />
          {TYPE_LABEL[pkg.type] || 'بسته'}
        </span>
        <h2 className="font-extrabold text-lg mt-2">{pkg.title}</h2>
        <p className="text-xs text-[var(--muted)] leading-relaxed mt-1">{pkg.description}</p>
      </div>

      <div className="space-y-2">
        <div className="font-bold text-sm">دوره‌های این بسته ({pkg.courses.length})</div>
        <div className="grid grid-cols-1 gap-2">
          {pkg.courses.map((c) => (
            <div key={c.id} className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[var(--bg)] text-xs">
              <span className="font-bold">{c.title}</span>
              <span className="text-[var(--muted)]">{formatToman(c.priceNum)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--bg)]">
        <div className="flex flex-col">
          {savingPct > 0 && <span className="text-xs text-[var(--muted)] line-through">{formatToman(pkg.individualTotal)}</span>}
          <span className="font-extrabold text-lg text-[var(--primary)]">{formatToman(pkg.priceNum)}</span>
        </div>
        {savingPct > 0 && (
          <span className="px-2.5 py-1 rounded-full bg-[var(--success)]/10 text-[var(--success)] text-xs font-bold">
            {savingPct}٪ صرفه‌جویی نسبت به خرید جداگانه
          </span>
        )}
      </div>

      {message && (
        <div
          className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
            message.ok ? 'bg-[var(--success)]/10 border border-[var(--success)]/30' : 'bg-[var(--error)]/10 border border-[var(--error)]/30'
          }`}
        >
          {message.ok && <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      <button
        type="button"
        disabled={buying || Boolean(message?.ok)}
        onClick={handleBuy}
        className="w-full px-4 py-3 rounded-xl bg-[var(--primary)] text-white text-sm font-bold hover:bg-[var(--primary-hover)] transition disabled:opacity-50"
      >
        {buying ? 'در حال ثبت خرید...' : message?.ok ? 'خریداری شد' : 'خرید و پرداخت بسته'}
      </button>
    </div>
  );
}

function PackageDetailView({ packageId }: { packageId: string }) {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <AuthGate
        requiredRoles={['student', 'instructor', 'employer', 'admin']}
        title="ورود برای خرید بسته"
        subtitle="برای مشاهده جزئیات و خرید این بسته، ابتدا وارد حساب کاربری خود شوید یا ثبت‌نام کنید."
        allowRegister
        defaultRegisterRole="student"
      >
        {() => (
          <div className="p-6 sm:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)]">
            <PackageDetailContent packageId={packageId} />
          </div>
        )}
      </AuthGate>
    </div>
  );
}

export function PackagesPage() {
  const { packageId } = useParams();

  usePageMeta({
    title: packageId ? 'جزئیات بسته آموزشی | پلاسما آکادمی' : 'بسته‌های آموزشی | پلاسما آکادمی',
    description: 'خرید ترکیبی چند دوره آموزشی با قیمتی ویژه در پلاسما آکادمی.',
    path: packageId ? `/packages/${packageId}` : '/packages',
    noindex: Boolean(packageId),
  });

  if (packageId) {
    return <PackageDetailView packageId={packageId} />;
  }
  return <PackageListView />;
}
