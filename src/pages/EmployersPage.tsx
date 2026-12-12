import { Building2, CheckCircle2, ClipboardList, Send, ShieldCheck, Users } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Reveal } from '../components/MotionPrimitives';
import { apiFetch } from '../lib/api';
import { usePageMeta } from '../lib/seo';

export function EmployersPage() {
  const [organization, setOrganization] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [headcount, setHeadcount] = useState('1');
  const [city, setCity] = useState('اصفهان');
  const [skills, setSkills] = useState('');
  const [visibility, setVisibility] = useState('انتشار عمومی');
  const [trackingCode, setTrackingCode] = useState('');
  const [error, setError] = useState('');

  usePageMeta({
    title: 'خدمات کارفرمایان و تامین نیروی متخصص | پلاسما آکادمی',
    description: 'ثبت درخواست نیروی انسانی، انتشار فرصت شغلی، غربالگری تخصصی، ارزیابی شایستگی و آموزش بدو ورود کارکنان.',
    path: '/employers',
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiFetch<{ request: { trackingCode: string } }>('/api/employers/requests', {
        method: 'POST',
        body: JSON.stringify({ organization, contactName, phone, jobTitle, headcount, city, skills, visibility }),
      });
      setTrackingCode(res.request.trackingCode);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ثبت درخواست');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <Reveal>
        <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <span className="text-xs font-bold text-[var(--gold)]">خدمات کارفرمایان و تامین نیرو</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">جذب و توسعه نیروی متخصص بر پایه ارزیابی شایستگی</h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              از ثبت درخواست نیرو و غربالگری تخصصی تا ارزیابی مهارت، معرفی افراد تاییدشده و آموزش بدو استخدام (Onboarding).
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-xs shrink-0">
            <ShieldCheck className="w-4 h-4 text-[var(--gold)]" />
            <span>احراز هویت سازمان پیش از دسترسی به بانک استعدادها</span>
          </div>
        </div>
      </Reveal>

      {/* Services Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-2.5">
          <ClipboardList className="w-7 h-7 text-[var(--primary)]" />
          <h2 className="font-extrabold text-base">ثبت درخواست نیرو و انتشار آگهی</h2>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            امکان انتشار عمومی آگهی، درخواست محرمانه یا معرفی مستقیم پس از بررسی کارشناسان پلاسما.
          </p>
        </div>
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-2.5">
          <Users className="w-7 h-7 text-[var(--primary)]" />
          <h2 className="font-extrabold text-base">غربالگری و ارزیابی شایستگی</h2>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            ارزیابی دانش تخصصی، آزمون مهارت و مصاحبه ساختاریافته با گزارش قابل توضیح برای مدیران.
          </p>
        </div>
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-2.5">
          <Building2 className="w-7 h-7 text-[var(--gold)]" />
          <h2 className="font-extrabold text-base">آموزش پیش از استخدام و بدو ورود</h2>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            طراحی برنامه Onboarding و پوشش شکاف مهارتی متقاضیان منتخب پیش از شروع کار.
          </p>
        </div>
      </div>

      {/* ATS Pipeline Visual + Talent Request Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
            <h2 className="font-extrabold text-base">فرآیند استاندارد جذب (ATS)</h2>
            <div className="space-y-2.5 text-xs">
              {[
                '۱. ثبت درخواست نیرو و بررسی هویت سازمان',
                '۲. انتشار آگهی یا جست وجو در بانک استعدادها با رضایت کارجو',
                '۳. غربالگری، ارزیابی مهارت و مصاحبه شایستگی',
                '۴. فهرست منتخب، پیشنهاد همکاری و برنامه بدو ورود',
              ].map((step) => (
                <div key={step} className="p-3 rounded-xl bg-[var(--bg)] flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-[var(--primary)] shrink-0" />
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)]">
          {trackingCode ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[var(--success)] mx-auto" />
              <h2 className="font-extrabold text-xl">درخواست نیروی انسانی ثبت شد</h2>
              <div className="font-mono text-sm px-4 py-2 rounded-xl bg-[var(--bg)] inline-block font-bold">
                کد پیگیری: {trackingCode}
              </div>
              <p className="text-xs text-[var(--muted)]">
                کارشناسان جذب پلاسما آکادمی پس از بررسی و احراز هویت سازمان با شما تماس می گیرند.
              </p>
              <button
                type="button"
                onClick={() => setTrackingCode('')}
                className="px-5 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold"
              >
                ثبت درخواست جدید
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-extrabold text-lg">فرم ثبت درخواست نیروی انسانی</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="نام شرکت / سازمان"
                  className="px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                  required
                />
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="نام و سمت نماینده"
                  className="px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                  required
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="شماره تماس (09...)"
                  dir="ltr"
                  className="px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
                  required
                />
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="شهر محل فعالیت"
                  className="px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                />
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="عنوان شغلی مورد نیاز"
                  className="px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                  required
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={1}
                    value={headcount}
                    onChange={(e) => setHeadcount(e.target.value)}
                    placeholder="تعداد"
                    className="px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                  />
                  <select
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value)}
                    className="px-2.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-semibold"
                  >
                    <option>انتشار عمومی</option>
                    <option>درخواست محرمانه</option>
                    <option>معرفی مستقیم</option>
                  </select>
                </div>
              </div>

              <textarea
                rows={3}
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="مهارت های الزامی، نرم افزارها و شرایط احراز..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
              />

              {error && <p className="text-xs text-[var(--error)]">{error}</p>}

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-sm"
              >
                <Send className="w-4 h-4" />
                <span>ثبت درخواست نیرو</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
