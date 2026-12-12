import { Building2, CheckCircle2, ClipboardList, Kanban, Search, Send, ShieldCheck, Users } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Reveal } from '../components/MotionPrimitives';
import { apiFetch } from '../lib/api';
import { usePageMeta } from '../lib/seo';

interface AtsApplication {
  id: string;
  trackingCode: string;
  jobTitle: string;
  fullName: string;
  stage?: string;
  status: string;
  recruiterNote?: string;
}

interface TalentCandidate {
  code: string;
  headline: string;
  city: string;
  experience: string;
  skills: string[];
  certified: boolean;
  availability: string;
}

const ATS_STAGES = ['دریافت رزومه', 'غربالگری', 'ارزیابی', 'مصاحبه', 'پیشنهاد همکاری', 'جذب'] as const;

export function EmployersPage() {
  const [tab, setTab] = useState<'request' | 'ats' | 'talent'>('request');

  // Talent Request Form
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

  // ATS & Talent Pool
  const [applications, setApplications] = useState<AtsApplication[]>([]);
  const [candidates, setCandidates] = useState<TalentCandidate[]>([]);
  const [talentQuery, setTalentQuery] = useState('');

  usePageMeta({
    title: 'خدمات کارفرمایان، ATS و بانک استعدادها | پلاسما آکادمی',
    description: 'ثبت درخواست نیروی انسانی، داشبورد جذب ATS، جست وجو در بانک استعدادها با رضایت کارجو و آموزش بدو ورود.',
    path: '/employers',
  });

  useEffect(() => {
    if (tab === 'ats') {
      apiFetch<{ applications: AtsApplication[] }>('/api/employers/ats')
        .then((res) => setApplications(res.applications || []))
        .catch(() => {});
    } else if (tab === 'talent') {
      apiFetch<{ candidates: TalentCandidate[] }>('/api/employers/talent-pool')
        .then((res) => setCandidates(res.candidates || []))
        .catch(() => {});
    }
  }, [tab]);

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

  const handleStageChange = async (appId: string, nextStage: string) => {
    setApplications((prev) => prev.map((a) => (a.id === appId ? { ...a, stage: nextStage } : a)));
    await apiFetch(`/api/employers/applications/${appId}/stage`, {
      method: 'PATCH',
      body: JSON.stringify({ stage: nextStage }),
    }).catch(() => {});
  };

  const filteredCandidates = candidates.filter((c) => {
    const q = talentQuery.trim().toLowerCase();
    return (
      !q ||
      c.headline.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q) ||
      c.skills.some((s) => s.toLowerCase().includes(q))
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <Reveal>
        <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <span className="text-xs font-bold text-[var(--primary)]">خدمات کارفرمایان، ATS و تامین نیرو</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">جذب و توسعه نیروی متخصص بر پایه ارزیابی شایستگی</h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              ثبت درخواست نیرو، مدیریت مراحل جذب در Kanban، مشاهده پروفایل های ناشناس بانک استعدادها و آموزش بدو ورود.
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-xs shrink-0">
            <ShieldCheck className="w-4 h-4 text-[var(--primary)]" />
            <span>حفظ حریم خصوصی کارجویان تا زمان رضایت</span>
          </div>
        </div>
      </Reveal>

      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-3">
        <button
          type="button"
          onClick={() => setTab('request')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            tab === 'request' ? 'bg-[var(--primary)] text-white' : 'bg-[var(--card)] border border-[var(--border)]'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          <span>ثبت درخواست نیروی انسانی</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('ats')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            tab === 'ats' ? 'bg-[var(--primary)] text-white' : 'bg-[var(--card)] border border-[var(--border)]'
          }`}
        >
          <Kanban className="w-4 h-4" />
          <span>سیستم مدیریت جذب (ATS Kanban)</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('talent')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            tab === 'talent' ? 'bg-[var(--primary)] text-white' : 'bg-[var(--card)] border border-[var(--border)]'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>بانک استعدادها (ناشناس)</span>
        </button>
      </div>

      {/* TAB 1: TALENT REQUEST */}
      {tab === 'request' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
              <Building2 className="w-7 h-7 text-[var(--primary)]" />
              <h2 className="font-extrabold text-base">مراحل ارائه خدمت به کارفرمایان</h2>
              <div className="space-y-2.5 text-xs">
                {[
                  '۱. ثبت درخواست نیرو و بررسی هویت سازمان',
                  '۲. انتشار آگهی یا جست وجو در بانک استعدادها',
                  '۳. غربالگری، ارزیابی مهارت و مصاحبه شایستگی',
                  '۴. معرفی نهایی و برنامه آموزش بدو ورود (Onboarding)',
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
                <p className="text-xs text-[var(--muted)]">کارشناسان جذب پلاسما آکادمی پس از بررسی با شما تماس می گیرند.</p>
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
      )}

      {/* TAB 2: ATS KANBAN */}
      {tab === 'ats' && (
        <div className="space-y-4">
          <div className="text-xs text-[var(--muted)]">
            مدیریت مراحل متقاضیان ثبت شده در سیستم (یادداشت های کارشناسان برای کارجو قابل مشاهده نیستند).
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {ATS_STAGES.map((stageName) => {
              const items = applications.filter((a) => (a.stage || 'دریافت رزومه') === stageName);
              return (
                <div key={stageName} className="p-3 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3 min-h-[200px]">
                  <div className="text-xs font-extrabold flex items-center justify-between">
                    <span>{stageName}</span>
                    <span className="px-2 py-0.5 rounded bg-[var(--bg)]">{items.length}</span>
                  </div>
                  {items.length === 0 ? (
                    <div className="text-[11px] text-[var(--muted)] py-6 text-center">خالی</div>
                  ) : (
                    items.map((app) => (
                      <div key={app.id} className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2 text-xs">
                        <div className="font-bold">{app.fullName}</div>
                        <div className="text-[11px] text-[var(--muted)]">{app.jobTitle}</div>
                        <select
                          value={app.stage || 'دریافت رزومه'}
                          onChange={(e) => handleStageChange(app.id, e.target.value)}
                          className="w-full px-2 py-1 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[11px]"
                        >
                          {ATS_STAGES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    ))
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: TALENT POOL */}
      {tab === 'talent' && (
        <div className="space-y-6">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-[var(--muted)] absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={talentQuery}
              onChange={(e) => setTalentQuery(e.target.value)}
              placeholder="جست وجو در مهارت یا شهر (مثلا اصفهان، WBS، مالیات)..."
              className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredCandidates.map((cand) => (
              <div key={cand.code} className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold px-2.5 py-1 rounded bg-[var(--bg)]">{cand.code}</span>
                  {cand.certified && (
                    <span className="px-2.5 py-0.5 rounded bg-[var(--primary)]/15 text-[var(--primary)] font-bold">
                      دارای گواهی معتبر
                    </span>
                  )}
                </div>
                <h3 className="font-extrabold text-base">{cand.headline}</h3>
                <div className="text-xs text-[var(--muted)]">{cand.city} • سابقه: {cand.experience}</div>
                <div className="flex flex-wrap gap-1.5">
                  {cand.skills.map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded bg-[var(--bg)] text-[11px]">{s}</span>
                  ))}
                </div>
                <div className="pt-2 border-t border-[var(--border)] text-xs text-[var(--muted)]">
                  {cand.availability} (اطلاعات تماس محرمانه تا تایید کارجو)
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
