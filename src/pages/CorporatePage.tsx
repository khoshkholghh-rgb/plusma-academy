import { Building2, CheckCircle2, Copy, Send, Users } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

import { useAcademy } from '../context/AcademyContext';
import { apiFetch } from '../lib/api';
import { usePageMeta } from '../lib/seo';

interface TeamMember {
  id: string;
  name: string;
  skills: Array<{ skillId: string; name: string; level: number }>;
  assignedCourses: Array<{ courseId: string; title: string; assignedAt: string }>;
}

function EmployerTeamPanel() {
  const { courses } = useAcademy();
  const [code, setCode] = useState('');
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [assignTarget, setAssignTarget] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');

  const load = () => {
    Promise.all([
      apiFetch<{ code: string }>('/api/corporate/invite-code', { method: 'POST' }),
      apiFetch<{ members: TeamMember[] }>('/api/corporate/team'),
    ])
      .then(([codeRes, teamRes]) => {
        setCode(codeRes.code);
        setMembers(teamRes.members);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleAssign = async (userId: string) => {
    const courseId = assignTarget[userId];
    if (!courseId) return;
    setMsg('');
    try {
      await apiFetch(`/api/corporate/team/${userId}/assign-course`, {
        method: 'POST',
        body: JSON.stringify({ courseId }),
      });
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'محول کردن دوره ناموفق بود.');
    }
  };

  return (
    <div className="p-6 sm:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-6">
      <h2 className="font-extrabold text-lg flex items-center gap-2">
        <Users className="w-5 h-5 text-[var(--primary)]" />
        <span>تیم سازمانی من</span>
      </h2>

      {!loading && (
        <div className="p-4 rounded-xl bg-[var(--bg)] flex items-center justify-between gap-3">
          <div>
            <div className="text-xs text-[var(--muted)]">کد دعوت تیم (به کارمندان خود بدهید تا در داشبورد خود وارد کنند):</div>
            <div className="font-mono font-extrabold text-lg mt-1" dir="ltr">{code}</div>
          </div>
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(code)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border)] text-xs font-bold hover:border-[var(--primary)]"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>کپی</span>
          </button>
        </div>
      )}

      {msg && <p className="text-xs text-[var(--error)]">{msg}</p>}

      {loading ? (
        <p className="text-xs text-[var(--muted)]">در حال بارگذاری...</p>
      ) : members.length === 0 ? (
        <p className="text-xs text-[var(--muted)]">
          هنوز عضوی به تیم شما نپیوسته است. کد دعوت بالا را به کارمندان خود بدهید تا از داشبورد کارآموزی خودشان وارد کنند.
        </p>
      ) : (
        <div className="space-y-3">
          {members.map((m) => (
            <div key={m.id} className="p-4 rounded-xl bg-[var(--bg)] space-y-2.5">
              <div className="font-bold text-sm">{m.name}</div>
              {m.skills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {m.skills.map((s) => (
                    <span key={s.skillId} className="px-2 py-0.5 rounded bg-[var(--primary)]/10 text-[var(--primary)] text-[11px] font-semibold">
                      {s.name}: {s.level.toFixed(1)}/۱۰
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-[var(--muted)]">هنوز مهارت اثبات‌شده‌ای از دوره‌ای ندارد.</p>
              )}
              {m.assignedCourses.length > 0 && (
                <div className="text-[11px] text-[var(--muted)]">
                  دوره‌های محول‌شده: {m.assignedCourses.map((a) => a.title).join('، ')}
                </div>
              )}
              <div className="flex gap-2 pt-1">
                <select
                  value={assignTarget[m.id] || ''}
                  onChange={(e) => setAssignTarget((t) => ({ ...t, [m.id]: e.target.value }))}
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs"
                >
                  <option value="">انتخاب دوره برای محول کردن...</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handleAssign(m.id)}
                  className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-white text-xs font-bold shrink-0"
                >
                  محول کردن
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-[11px] text-[var(--muted)] pt-2 border-t border-[var(--border)]">
        مهارت‌های نمایش داده شده صرفاً بر اساس دوره‌های واقعی تکمیل‌شده و قبولی در آزمون هر عضو است.
      </p>
    </div>
  );
}

export function CorporatePage() {
  usePageMeta({
    title: 'آموزش سازمانی پلاسما آکادمی | توانمندسازی تیم های فنی و مدیریتی',
    description: 'توانمندسازی تیم های فنی، مالی و مدیریتی شرکت ها با آموزش سازمانی سفارشی و پیگیری مهارت های واقعی اعضای تیم.',
    path: '/corporate',
  });
  const { user } = useAcademy();
  const [company, setCompany] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [teamSize, setTeamSize] = useState('۱۰ تا ۲۵ نفر');
  const [topic, setTopic] = useState('کنترل کیفیت و دفتر فنی');
  const [notes, setNotes] = useState('');
  const [submittedInquiry, setSubmittedInquiry] = useState<{
    trackingCode?: string;
    status?: string;
    assignedUnit?: string;
  } | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !contactName.trim() || !/^09\d{9}$/.test(phone.trim())) {
      setError('نام شرکت، نام رابط و شماره موبایل ۱۱ رقمی معتبر را وارد کنید.');
      return;
    }
    setError('');
    try {
      const res = await apiFetch<{ inquiry?: { trackingCode?: string; status?: string; assignedUnit?: string } }>(
        '/api/corporate/inquiries',
        {
          method: 'POST',
          body: JSON.stringify({ company, contactName, phone, teamSize, topic, notes }),
        }
      );
      setSubmittedInquiry(res?.inquiry || {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ارسال درخواست');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white space-y-3">
        <span className="text-xs font-bold text-[var(--primary)]">آموزش سازمانی پلاسما آکادمی</span>
        <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">توانمندسازی تیم های فنی، مالی و مدیریتی شرکت ها</h1>
        <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
          نیاز آموزشی تیم را می سنجیم، سرفصل را بر پایه مسئله واقعی شرکت طراحی می کنیم و اثرگذاری آن را ارزیابی می کنیم.
        </p>
      </div>

      {user?.role === 'employer' && <EmployerTeamPanel />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
            <Building2 className="w-8 h-8 text-[var(--primary)]" />
            <h2 className="font-extrabold text-lg">مراحل اجرای آموزش سازمانی</h2>
            <ul className="space-y-3 text-xs text-[var(--muted)]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                <span>۱. نیازسنجی اختصاصی (در صورت نیاز همراه با عارضه یابی پلاسما کلینیک)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                <span>۲. تدوین سرفصل متناسب با پرونده ها و فرم های داخلی سازمان</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                <span>۳. برگزاری کارگاهی در محل شرکت، شعبه اصفهان یا آنلاین اختصاصی</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                <span>۴. سنجش مهارت تیم و ارائه گزارش مدیریتی به کارفرما</span>
              </li>
            </ul>
            <a
              href="https://clinic.plusmaco.ir/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-xs font-bold text-[var(--primary)] hover:underline pt-1"
            >
              آشنایی با عارضه یابی در پلاسما کلینیک ↗
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)]">
          {submittedInquiry ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[var(--success)] mx-auto" />
              <h2 className="font-extrabold text-xl">درخواست آموزش سازمانی ثبت شد</h2>
              {submittedInquiry.trackingCode && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs font-bold">
                  <span>کد پیگیری:</span>
                  <span dir="ltr" className="text-[var(--primary)] font-mono">
                    {submittedInquiry.trackingCode}
                  </span>
                </div>
              )}
              <p className="text-xs text-[var(--muted)]">
                وضعیت: <strong className="text-[var(--fg)]">{submittedInquiry.status || 'دریافت شده'}</strong>
                {submittedInquiry.assignedUnit ? ` • مسئول پیگیری: ${submittedInquiry.assignedUnit}` : ''}
              </p>
              <p className="text-sm text-[var(--muted)]">
                کارشناسان آموزش سازمانی پلاسما آکادمی برای هماهنگی جلسه نیازسنجی با «{company}» تماس می گیرند.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedInquiry(null)}
                className="px-5 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold"
              >
                ثبت درخواست جدید
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-extrabold text-lg">فرم درخواست مشاوره و دوره سازمانی</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">نام شرکت / سازمان</label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="شرکت مهندسی ..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">نام و سمت رابط</label>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="نام و نام خانوادگی"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">شماره تماس</label>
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
                  <label className="block text-xs font-bold mb-1">تعداد نفرات تیم</label>
                  <select
                    value={teamSize}
                    onChange={(e) => setTeamSize(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                  >
                    <option>۵ تا ۱۰ نفر</option>
                    <option>۱۰ تا ۲۵ نفر</option>
                    <option>۲۵ تا ۵۰ نفر</option>
                    <option>بیش از ۵۰ نفر</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">محور آموزشی مورد نیاز</label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                >
                  <option>کنترل کیفیت و دفتر فنی</option>
                  <option>مالیات، سامانه مودیان و حسابداری پیمانکاری</option>
                  <option>اکسل پیشرفته و داشبوردهای مدیریتی</option>
                  <option>ترکیبی (نیازمند نیازسنجی)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">توضیحات تکمیلی</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="چالش فعلی تیم یا هدف مورد نظر را بنویسید..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                />
              </div>

              {error && <p className="text-xs text-[var(--error)]">{error}</p>}

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-sm transition"
              >
                <Send className="w-4 h-4" />
                <span>ارسال درخواست سازمانی</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
