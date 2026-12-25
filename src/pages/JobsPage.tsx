import { ArrowLeft, Award, Briefcase, CheckCircle2, FileText, MapPin, Search, Send, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AuthGate } from '../components/AuthGate';
import { MotionCard, Reveal } from '../components/MotionPrimitives';
import { useAcademy } from '../context/AcademyContext';
import { apiFetch } from '../lib/api';
import { usePageMeta } from '../lib/seo';

interface EvidenceMatch {
  matchPct: number | null;
  basis: 'career-role' | 'none';
  roleTitle?: string;
}

export function JobsPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { jobs, resumeData, courses, addMyApplication, user } = useAcademy();
  const [evidenceMatch, setEvidenceMatch] = useState<EvidenceMatch | null>(null);

  useEffect(() => {
    setEvidenceMatch(null);
    if (!id || !user) return;
    let active = true;
    apiFetch<EvidenceMatch>(`/api/jobs/${encodeURIComponent(id)}/evidence-match`).then((res) => {
      if (active) setEvidenceMatch(res);
    });
    return () => {
      active = false;
    };
  }, [id, user]);

  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [cityFilter, setCityFilter] = useState('همه');
  const [typeFilter, setTypeFilter] = useState('همه');

  // General employment request state
  const [showGeneralModal, setShowGeneralModal] = useState(false);
  const [genName, setGenName] = useState(resumeData.fullName || '');
  const [genPhone, setGenPhone] = useState(resumeData.phone || '');
  const [genRole, setGenRole] = useState(resumeData.targetRole || '');
  const [genCity, setGenCity] = useState(resumeData.city || 'اصفهان');
  const [genExp, setGenExp] = useState('');
  const [genConsent, setGenConsent] = useState(false);
  const [genResult, setGenResult] = useState('');
  const [genError, setGenError] = useState('');

  // Single job apply state -- applying now requires login (Phase 14), so
  // name/phone/email default to the account's own real info.
  const [applyName, setApplyName] = useState(user?.name || resumeData.fullName || '');
  const [applyPhone, setApplyPhone] = useState(user?.phone || resumeData.phone || '');
  const [applyEmail, setApplyEmail] = useState(user?.email || resumeData.email || '');
  const [applySummary, setApplySummary] = useState(resumeData.summary || '');
  const [applyConsent, setApplyConsent] = useState(false);
  const [applyResult, setApplyResult] = useState('');
  const [applyError, setApplyError] = useState('');

  useEffect(() => {
    if (!user) return;
    setApplyName((prev) => prev || user.name);
    setApplyPhone((prev) => prev || user.phone || '');
    setApplyEmail((prev) => prev || user.email);
  }, [user]);

  const selectedJob = id ? jobs.find((j) => j.id === id) : undefined;

  usePageMeta({
    title: selectedJob
      ? `${selectedJob.title} | فرصت های شغلی پلاسما آکادمی`
      : 'فرصت های شغلی و مرکز توسعه شغلی | پلاسما آکادمی',
    description: selectedJob
      ? selectedJob.desc
      : 'بانک فرصت های شغلی تخصصی، تطبیق شفاف مهارت ها، رزومه ساز و ثبت درخواست عمومی استخدام در پلاسما آکادمی.',
    path: selectedJob ? `/jobs/${selectedJob.id}` : '/jobs',
    schema: selectedJob
      ? {
          '@context': 'https://schema.org',
          '@type': 'JobPosting',
          title: selectedJob.title,
          description: selectedJob.desc,
          employmentType: selectedJob.collaborationType,
          hiringOrganization: { '@type': 'Organization', name: selectedJob.company },
          jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: selectedJob.city, addressCountry: 'IR' } },
        }
      : undefined,
  });

  const calcMatch = (reqSkills: string[]): number | null => {
    if (!user || !reqSkills.length || !resumeData.skills.length) return null;
    const userSet = new Set(resumeData.skills.map((s) => s.toLowerCase()));
    const matched = reqSkills.filter((s) =>
      Array.from(userSet).some((u) => s.toLowerCase().includes(u) || u.includes(s.toLowerCase()))
    );
    return Math.round((matched.length / reqSkills.length) * 100);
  };

  const cities = useMemo(() => ['همه', ...Array.from(new Set(jobs.map((j) => j.city)))], [jobs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((j) => {
      const mCity = cityFilter === 'همه' || j.city === cityFilter;
      const mType = typeFilter === 'همه' || j.collaborationType.includes(typeFilter);
      const mQ =
        !q ||
        j.title.toLowerCase().includes(q) ||
        j.desc.toLowerCase().includes(q) ||
        j.requiredSkills.some((s) => s.toLowerCase().includes(q));
      return mCity && mType && mQ;
    });
  }, [jobs, query, cityFilter, typeFilter]);

  const handleApply = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    setApplyError('');
    try {
      const res = await apiFetch<{ application: { trackingCode: string; jobTitle: string; status: string } }>(
        `/api/jobs/${selectedJob.id}/apply`,
        {
          method: 'POST',
          body: JSON.stringify({
            fullName: applyName,
            phone: applyPhone,
            email: applyEmail,
            summary: applySummary,
            consent: applyConsent,
          }),
        }
      );
      setApplyResult(`درخواست شما با کد پیگیری ${res.application.trackingCode} ثبت شد.`);
    } catch (err) {
      setApplyError(err instanceof Error ? err.message : 'خطا در ارسال درخواست');
    }
  };

  const handleGeneralSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGenError('');
    try {
      const res = await apiFetch<{ request: { trackingCode: string; targetRole: string; status: string } }>(
        '/api/career/general-request',
        {
          method: 'POST',
          body: JSON.stringify({
            fullName: genName,
            phone: genPhone,
            targetRole: genRole,
            city: genCity,
            experience: genExp,
            consent: genConsent,
          }),
        }
      );
      addMyApplication({
        trackingCode: res.request.trackingCode,
        jobTitle: `درخواست عمومی: ${res.request.targetRole}`,
        status: res.request.status,
        date: 'امروز',
      });
      setGenResult(`درخواست عمومی شما با کد پیگیری ${res.request.trackingCode} ثبت شد.`);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'خطا در ثبت درخواست');
    }
  };

  // Single Job Detail Page
  if (id) {
    if (!selectedJob) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="font-extrabold text-2xl">فرصت شغلی مورد نظر یافت نشد</h1>
          <Link to="/jobs" className="inline-block px-5 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold">
            بازگشت به فرصت های شغلی
          </Link>
        </div>
      );
    }

    const match = calcMatch(selectedJob.requiredSkills);
    const relatedCourse = courses.find((c) => c.id === selectedJob.relatedCourseId);

    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <Link to="/jobs" className="text-xs font-bold text-[var(--primary)] hover:underline">
          ← بازگشت به فهرست فرصت های شغلی
        </Link>

        <div className="p-8 rounded-3xl bg-[var(--navy)] text-white space-y-4">
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="px-3 py-1 rounded-lg bg-[var(--primary)] font-bold">{selectedJob.collaborationType}</span>
            <span className="px-3 py-1 rounded-lg bg-white/10">{selectedJob.city}</span>
            <span className="px-3 py-1 rounded-lg bg-white/10">سطح: {selectedJob.level}</span>
            <span className="px-3 py-1 rounded-lg bg-[var(--gold)]/20 text-[var(--gold)] font-bold">
              {match !== null ? `تطبیق خوداظهاری رزومه: ${match}٪` : 'تطبیق خوداظهاری: نیازمند ثبت مهارت در رزومه'}
            </span>
            {evidenceMatch?.matchPct !== null && evidenceMatch?.matchPct !== undefined && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[var(--success)]/20 text-[var(--success)] font-bold">
                <Award className="w-3.5 h-3.5" />
                <span>تطبیق احرازشده (شواهد دوره): {evidenceMatch.matchPct}٪</span>
              </span>
            )}
          </div>
          <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">{selectedJob.title}</h1>
          <div className="text-xs text-slate-300">{selectedJob.company} • اعتبار آگهی تا {selectedJob.validThrough}</div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3">
              <h2 className="font-extrabold text-base">شرح شغل و مسئولیت ها</h2>
              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">{selectedJob.desc}</p>
              <div className="pt-2 text-xs text-[var(--muted)]">
                سابقه مورد نیاز: <strong className="text-[var(--fg)]">{selectedJob.experienceRequired}</strong>
                {selectedJob.salary && (
                  <> • حقوق و مزایا: <strong className="text-[var(--fg)]">{selectedJob.salary}</strong></>
                )}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3">
              <h2 className="font-extrabold text-base">شایستگی ها و مهارت های مورد نیاز</h2>
              <div className="flex flex-wrap gap-2">
                {selectedJob.requiredSkills.map((s) => (
                  <span key={s} className="px-3 py-1 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] text-xs font-bold">
                    {s}
                  </span>
                ))}
                {selectedJob.preferredSkills.map((s) => (
                  <span key={s} className="px-3 py-1 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs">
                    {s} (امتیاز)
                  </span>
                ))}
              </div>
            </div>

            {relatedCourse && (
              <div className="p-5 rounded-2xl bg-[var(--bg)] border border-[var(--border)] flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold text-[var(--primary)]">دوره مرتبط برای تقویت مهارت</div>
                  <div className="font-bold text-sm mt-0.5">{relatedCourse.title}</div>
                </div>
                <Link to={`/courses/${relatedCourse.id}`} className="px-4 py-2 rounded-xl bg-[var(--navy)] text-white text-xs font-bold">
                  مشاهده دوره
                </Link>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
          <AuthGate
            requiredRoles={['student', 'instructor', 'employer', 'admin']}
            title="ورود برای ارسال درخواست"
            subtitle="برای ارسال درخواست این فرصت شغلی، ابتدا با حساب کاربری خود وارد شوید تا کارفرما بتواند مهارت‌های دارای شواهد واقعی شما را ببیند."
            allowRegister
            defaultRegisterRole="student"
            compact
          >
            {() => (
          <form onSubmit={handleApply} className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
            <h2 className="font-extrabold text-base">ارسال درخواست و رزومه</h2>
            {applyResult ? (
              <div className="p-4 rounded-xl bg-[var(--success)]/10 border border-[var(--success)]/30 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-[var(--success)]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{applyResult}</span>
                </div>
                <Link to="/dashboard" className="inline-block font-bold text-[var(--primary)] hover:underline">
                  پیگیری وضعیت در داشبورد ←
                </Link>
              </div>
            ) : (
              <>
                <input
                  type="text"
                  value={applyName}
                  onChange={(e) => setApplyName(e.target.value)}
                  placeholder="نام و نام خانوادگی"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                  required
                />
                <input
                  type="tel"
                  value={applyPhone}
                  onChange={(e) => setApplyPhone(e.target.value)}
                  placeholder="شماره موبایل (09...)"
                  dir="ltr"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
                  required
                />
                <input
                  type="email"
                  value={applyEmail}
                  onChange={(e) => setApplyEmail(e.target.value)}
                  placeholder="ایمیل"
                  dir="ltr"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
                />
                <textarea
                  rows={3}
                  value={applySummary}
                  onChange={(e) => setApplySummary(e.target.value)}
                  placeholder="معرفی کوتاه و سوابق مرتبط..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
                />
                <label className="flex items-start gap-2 text-xs text-[var(--muted)]">
                  <input
                    type="checkbox"
                    checked={applyConsent}
                    onChange={(e) => setApplyConsent(e.target.checked)}
                    className="mt-0.5 accent-[var(--primary)]"
                    required
                  />
                  <span>با ارسال نسخه مستقل رزومه برای کارفرمای این موقعیت شغلی موافقم.</span>
                </label>
                {applyError && <p className="text-xs text-[var(--error)]">{applyError}</p>}
                <button type="submit" className="w-full py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-sm">
                  ثبت و ارسال رزومه
                </button>
              </>
            )}
          </form>
            )}
          </AuthGate>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <Reveal>
        <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <span className="text-xs font-bold text-[var(--gold)]">مرکز توسعه شغلی پلاسما</span>
            <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">فرصت های شغلی و مسیر ورود به بازار کار</h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              استفاده از خدمات شغلی، رزومه ساز و ارسال درخواست کار برای تمام متخصصان و کارجویان (حتی بدون شرکت در دوره) آزاد است.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              to="/career/resume"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold transition"
            >
              <FileText className="w-4 h-4" />
              <span>رزومه ساز حرفه ای</span>
            </Link>
            <button
              type="button"
              onClick={() => setShowGeneralModal(true)}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[var(--gold)]/60 text-[var(--gold)] text-xs font-bold hover:bg-[var(--gold)]/10 transition"
            >
              <Send className="w-4 h-4" />
              <span>درخواست عمومی استخدام</span>
            </button>
          </div>
        </div>
      </Reveal>

      {/* Filters */}
      <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-[var(--muted)] absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست وجو در عنوان شغل یا مهارت (مثلا کنترل پروژه، مالیات، QC)..."
            className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-semibold"
          >
            {cities.map((c) => (
              <option key={c} value={c}>{c === 'همه' ? 'همه شهرها' : c}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-semibold"
          >
            <option value="همه">همه انواع همکاری</option>
            <option value="تمام وقت">تمام وقت</option>
            <option value="ترکیبی">ترکیبی / دورکاری</option>
          </select>
        </div>
      </div>

      {/* Job Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((job) => {
          const match = calcMatch(job.requiredSkills);
          return (
            <MotionCard
              key={job.id}
              className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex flex-col justify-between space-y-5 hover:border-[var(--primary)] transition"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-1 rounded-md bg-[var(--primary)]/10 text-[var(--primary)] font-bold">
                    {job.collaborationType}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[var(--muted)]">
                    <MapPin className="w-3.5 h-3.5" />
                    {job.city}
                  </span>
                </div>

                <div>
                  <Link to={`/jobs/${job.id}`} className="font-extrabold text-lg hover:text-[var(--primary)] transition">
                    {job.title}
                  </Link>
                  <div className="text-xs text-[var(--muted)] mt-1 inline-flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>{job.company}</span>
                  </div>
                </div>

                <p className="text-xs text-[var(--muted)] leading-relaxed">{job.desc}</p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {job.requiredSkills.slice(0, 3).map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded bg-[var(--bg)] text-[11px] font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 font-bold text-[var(--primary)]">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--gold)]" />
                  {match !== null ? `تطبیق خوداظهاری: ${match}٪` : 'تطبیق پس از ثبت مهارت رزومه'}
                </span>
                <Link
                  to={`/jobs/${job.id}`}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[var(--navy)] text-white font-bold hover:opacity-90"
                >
                  <span>جزئیات و ارسال رزومه</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Link>
              </div>
            </MotionCard>
          );
        })}
      </div>

      {/* General Employment Request Modal */}
      {showGeneralModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          onClick={() => setShowGeneralModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[var(--card)] border border-[var(--border)] p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-extrabold text-lg">ثبت درخواست عمومی معرفی به کار</h2>
            {genResult ? (
              <div className="p-4 rounded-xl bg-[var(--success)]/10 text-xs space-y-3">
                <div className="font-bold text-[var(--success)]">{genResult}</div>
                <button
                  type="button"
                  onClick={() => {
                    setShowGeneralModal(false);
                    setGenResult('');
                  }}
                  className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white font-bold"
                >
                  بستن
                </button>
              </div>
            ) : (
              <form onSubmit={handleGeneralSubmit} className="space-y-3">
                <input
                  type="text"
                  value={genName}
                  onChange={(e) => setGenName(e.target.value)}
                  placeholder="نام و نام خانوادگی"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                  required
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="tel"
                    value={genPhone}
                    onChange={(e) => setGenPhone(e.target.value)}
                    placeholder="شماره موبایل"
                    dir="ltr"
                    className="px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
                    required
                  />
                  <input
                    type="text"
                    value={genCity}
                    onChange={(e) => setGenCity(e.target.value)}
                    placeholder="شهر"
                    className="px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                  />
                </div>
                <input
                  type="text"
                  value={genRole}
                  onChange={(e) => setGenRole(e.target.value)}
                  placeholder="عنوان شغلی مورد نظر"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                  required
                />
                <textarea
                  rows={2}
                  value={genExp}
                  onChange={(e) => setGenExp(e.target.value)}
                  placeholder="خلاصه سابقه کار و مهارت ها..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
                />
                <label className="flex items-start gap-2 text-xs text-[var(--muted)]">
                  <input
                    type="checkbox"
                    checked={genConsent}
                    onChange={(e) => setGenConsent(e.target.checked)}
                    className="mt-0.5 accent-[var(--primary)]"
                    required
                  />
                  <span>رضایت دارم پروفایل من برای فرصت های شغلی مرتبط به کارفرمایان احرازشده معرفی شود.</span>
                </label>
                {genError && <p className="text-xs text-[var(--error)]">{genError}</p>}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowGeneralModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-[var(--border)] text-xs font-bold"
                  >
                    انصراف
                  </button>
                  <button type="submit" className="flex-1 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold">
                    ثبت درخواست عمومی
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
