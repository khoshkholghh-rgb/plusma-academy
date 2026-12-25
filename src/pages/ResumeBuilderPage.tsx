import { CheckCircle2, Eye, EyeOff, FileText, Plus, Printer, X } from 'lucide-react';
import { useState } from 'react';
import { useAcademy } from '../context/AcademyContext';
import { usePageMeta } from '../lib/seo';

export function ResumeBuilderPage() {
  const { resumeData, updateResumeData, certificates, enrolledIds, courses } = useAcademy();
  const [skillInput, setSkillInput] = useState('');

  usePageMeta({
    title: 'رزومه ساز حرفه ای ATS فارسی | پلاسما آکادمی',
    description: 'ساخت رزومه استاندارد فارسی، محاسبه درصد تکمیل، پیوست گواهینامه های معتبر و خروجی PDF.',
    path: '/career/resume',
  });

  const completionFields = [
    resumeData.fullName,
    resumeData.headline,
    resumeData.phone,
    resumeData.summary,
    resumeData.education,
    resumeData.experience,
    resumeData.skills.length > 0 ? 'ok' : '',
  ];
  const completionPct = Math.round(
    (completionFields.filter((f) => String(f || '').trim().length > 0).length / completionFields.length) * 100
  );

  const addSkill = () => {
    const val = skillInput.trim();
    if (!val || resumeData.skills.includes(val)) return;
    updateResumeData({ ...resumeData, skills: [...resumeData.skills, val] });
    setSkillInput('');
  };

  const removeSkill = (skill: string) => {
    updateResumeData({ ...resumeData, skills: resumeData.skills.filter((s) => s !== skill) });
  };

  const enrolledTitles = courses.filter((c) => enrolledIds.includes(c.id)).map((c) => c.title);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="no-print p-6 sm:p-8 rounded-3xl bg-[var(--navy)] text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <span className="text-xs font-bold text-[var(--gold)]">رزومه ساز استاندارد پلاسما آکادمی</span>
          <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">ساخت رزومه حرفه ای فارسی (سازگار با ATS)</h1>
          <p className="text-xs text-slate-300">ذخیره خودکار در هر مرحله • تکمیل فعلی: {completionPct}٪</p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold"
        >
          <Printer className="w-4 h-4" />
          <span>چاپ / خروجی PDF</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Editor */}
        <div className="no-print lg:col-span-6 p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-[var(--primary)]" />
              <span>اطلاعات رزومه</span>
            </h2>
            <span className="text-xs font-bold text-[var(--primary)]">{completionPct}٪ تکمیل</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={resumeData.fullName}
              onChange={(e) => updateResumeData({ ...resumeData, fullName: e.target.value })}
              placeholder="نام و نام خانوادگی"
              className="px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
            <input
              type="text"
              value={resumeData.headline}
              onChange={(e) => updateResumeData({ ...resumeData, headline: e.target.value })}
              placeholder="عنوان حرفه ای (مثلا مهندس کنترل پروژه)"
              className="px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
            <input
              type="tel"
              value={resumeData.phone}
              onChange={(e) => updateResumeData({ ...resumeData, phone: e.target.value })}
              placeholder="شماره تماس"
              dir="ltr"
              className="px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
            />
            <input
              type="text"
              value={resumeData.city}
              onChange={(e) => updateResumeData({ ...resumeData, city: e.target.value })}
              placeholder="شهر محل سکونت"
              className="px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </div>

          <textarea
            rows={2}
            value={resumeData.summary}
            onChange={(e) => updateResumeData({ ...resumeData, summary: e.target.value })}
            placeholder="خلاصه حرفه ای و اهداف شغلی..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
          />

          <textarea
            rows={2}
            value={resumeData.education}
            onChange={(e) => updateResumeData({ ...resumeData, education: e.target.value })}
            placeholder="سوابق تحصیلی (مقطع، رشته، دانشگاه)..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
          />

          <textarea
            rows={3}
            value={resumeData.experience}
            onChange={(e) => updateResumeData({ ...resumeData, experience: e.target.value })}
            placeholder="سوابق کاری و دستاوردها..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
          />

          <div className="space-y-2">
            <label className="block text-xs font-bold">مهارت ها</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                placeholder="مهارت جدید (مثلا Primavera P6)"
                className="flex-1 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
              />
              <button type="button" onClick={addSkill} className="px-3 py-2 rounded-xl bg-[var(--navy)] text-white text-xs font-bold inline-flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" />
                افزودن
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {resumeData.skills.map((s) => (
                <span key={s} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] text-xs font-bold">
                  {s}
                  <button type="button" onClick={() => removeSkill(s)}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => updateResumeData({ ...resumeData, visibleToEmployers: !resumeData.visibleToEmployers })}
            className="w-full p-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] flex items-center justify-between text-xs font-semibold"
          >
            <span>نمایش در بانک استعدادها برای کارفرمایان احرازشده</span>
            {resumeData.visibleToEmployers ? (
              <span className="inline-flex items-center gap-1 text-[var(--success)] font-bold">
                <Eye className="w-4 h-4" /> فعال
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[var(--muted)]">
                <EyeOff className="w-4 h-4" /> مخفی
              </span>
            )}
          </button>
        </div>

        {/* ATS Live Preview */}
        <div className="lg:col-span-6 p-8 rounded-2xl bg-white text-[#142B3B] border border-[var(--border)] shadow-sm space-y-5">
          <div className="border-b border-slate-200 pb-4 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold">{resumeData.fullName || 'نام و نام خانوادگی شما'}</h2>
              <div className="text-sm font-bold text-[#F7931E] mt-0.5">{resumeData.headline || 'عنوان حرفه ای'}</div>
            </div>
            <div className="text-xs text-slate-600 text-left space-y-0.5" dir="ltr">
              <div>{resumeData.phone || '09xx-xxx-xxxx'}</div>
              <div>{resumeData.city}</div>
            </div>
          </div>

          {resumeData.summary && (
            <div className="space-y-1">
              <div className="text-xs font-extrabold uppercase text-[#F7931E]">خلاصه حرفه ای</div>
              <p className="text-xs leading-relaxed text-slate-700">{resumeData.summary}</p>
            </div>
          )}

          {resumeData.experience && (
            <div className="space-y-1">
              <div className="text-xs font-extrabold text-[#F7931E]">سوابق کاری</div>
              <p className="text-xs leading-relaxed text-slate-700 whitespace-pre-line">{resumeData.experience}</p>
            </div>
          )}

          {resumeData.education && (
            <div className="space-y-1">
              <div className="text-xs font-extrabold text-[#F7931E]">تحصیلات</div>
              <p className="text-xs leading-relaxed text-slate-700 whitespace-pre-line">{resumeData.education}</p>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="text-xs font-extrabold text-[#F7931E]">مهارت ها</div>
            <div className="flex flex-wrap gap-1.5">
              {resumeData.skills.map((s) => (
                <span key={s} className="px-2.5 py-1 rounded bg-slate-100 text-xs font-semibold">{s}</span>
              ))}
            </div>
          </div>

          {(enrolledTitles.length > 0 || certificates.length > 0) && (
            <div className="space-y-1.5 pt-2 border-t border-slate-200">
              <div className="text-xs font-extrabold text-[#F7931E]">دوره ها و مدارک پلاسما آکادمی</div>
              <ul className="space-y-1 text-xs text-slate-700">
                {enrolledTitles.map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#F7931E]" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
