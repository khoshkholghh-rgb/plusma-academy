import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAcademy, type ResumeData } from '../context/AcademyContext';
import { usePageMeta } from '../lib/seo';
import { ResumeVoiceAssistant, type VoiceFields } from '../components/ResumeVoiceAssistant';

const CLINIC = 'https://clinic.plusmaco.ir/personality/';
type Row = { id: string; title: string; place: string; date: string; detail: string };
type Group = 'work' | 'study' | 'projects' | 'training' | 'languages' | 'awards';
type Draft = Omit<ResumeData, 'visibleToEmployers'> & {
  links: string; groups: Record<Group, Row[]>; noExperience: boolean;
};
type Theme = 'ats' | 'classic' | 'modern';
type Saved = { id: string; name: string; fa: Draft; en: Draft; theme: Theme };
type Extended = ResumeData & { builder?: { fa: Draft; en: Draft; theme: Theme; versions: Saved[] } };
const groups: Array<{ key: Group; fa: string; en: string; labels: [string, string, string, string] }> = [
  { key: 'work', fa: 'سوابق کاری', en: 'Experience', labels: ['عنوان شغلی', 'سازمان / شرکت', 'از – تا (مثلاً ۱۴۰۱ تا اکنون)', 'مسئولیت‌ها و دستاوردهای قابل اندازه‌گیری'] },
  { key: 'study', fa: 'تحصیلات', en: 'Education', labels: ['رشته و مقطع', 'دانشگاه / مؤسسه', 'سال شروع و پایان', 'توضیحات یا افتخارات تحصیلی'] },
  { key: 'projects', fa: 'پروژه‌ها و نمونه‌کارها', en: 'Projects', labels: ['عنوان پروژه', 'نقش / کارفرما', 'بازه زمانی', 'نتیجه، ابزارها، مقیاس پروژه یا لینک نمونه‌کار'] },
  { key: 'training', fa: 'دوره‌ها و گواهینامه‌ها', en: 'Training & certifications', labels: ['نام دوره یا مدرک', 'مؤسسه صادرکننده', 'سال دریافت / اعتبار', 'کد استعلام یا لینک مدرک (اختیاری)'] },
  { key: 'languages', fa: 'زبان‌ها', en: 'Languages', labels: ['زبان', 'سطح تسلط', 'مدرک یا تاریخ (اختیاری)', 'توضیحات (اختیاری)'] },
  { key: 'awards', fa: 'افتخارات و فعالیت‌ها', en: 'Awards & activities', labels: ['عنوان فعالیت یا افتخار', 'سازمان', 'سال', 'شرح کوتاه'] },
];
const blank = (): Draft => ({
  fullName: '', headline: '', city: '', phone: '', email: '', summary: '', education: '', experience: '',
  skills: [], targetRole: '', collaborationType: '', links: '', noExperience: false,
  groups: { work: [], study: [], projects: [], training: [], languages: [], awards: [] },
});
const textValue = (x: string) => x.trim();
const hasRow = (r: Row) => [r.title, r.place, r.date, r.detail].some(textValue);
const uid = () => globalThis.crypto?.randomUUID?.() || String(Date.now()) + Math.random().toString(36).slice(2);
const complete = (d: Draft) => [
  !!d.fullName.trim(), !!d.headline.trim(), !!(d.phone.trim() || d.email.trim()), !!d.summary.trim(),
  !!(d.noExperience || d.experience.trim() || d.groups.work.some(r => r.title.trim() && r.place.trim())),
  !!(d.education.trim() || d.groups.study.some(r => r.title.trim())), d.skills.length > 0,
];
const inputClass = 'w-full min-w-0 px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[length:var(--pm-text-input)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]';
const secondary = 'px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--card)] font-semibold hover:border-[var(--primary)] disabled:opacity-40';
const primary = 'px-4 py-2 rounded-xl bg-[var(--primary)] text-[var(--navy-deep)] font-bold disabled:opacity-40';
function Field({ label, value, onChange, multiline = false, type = 'text', dir, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; multiline?: boolean; type?: string; dir?: 'rtl' | 'ltr'; placeholder?: string;
}) {
  return <label className="block space-y-1">
    <span className="block text-[length:var(--pm-text-label)] font-semibold">{label}</span>
    {multiline ? <textarea rows={3} className={inputClass} value={value} onChange={e => onChange(e.target.value)} dir={dir || 'auto'} placeholder={placeholder} />
      : <input className={inputClass} type={type} value={value} onChange={e => onChange(e.target.value)} dir={dir || 'auto'} placeholder={placeholder} />}
  </label>;
}
function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="cv-section"><h3>{title}</h3>{children}</section>;
}
function rowsText(rows: Row[]) {
  return rows.filter(hasRow).map(r => [r.title, r.place, r.date, r.detail].filter(textValue).join(' — ')).join('\n');
}
function downloadText(d: Draft, english: boolean) {
  const title = english ? ['Profile', 'Experience', 'Education', 'Skills'] : ['خلاصه حرفه‌ای', 'سوابق کاری', 'تحصیلات', 'مهارت‌ها'];
  const pieces = [[d.fullName, d.headline, d.city, d.email, d.phone, d.links].filter(textValue).join('\n'),
    d.summary && title[0] + '\n' + d.summary,
    (d.experience || rowsText(d.groups.work)) && title[1] + '\n' + [d.experience, rowsText(d.groups.work)].filter(Boolean).join('\n'),
    (d.education || rowsText(d.groups.study)) && title[2] + '\n' + [d.education, rowsText(d.groups.study)].filter(Boolean).join('\n'),
    d.skills.length > 0 && title[3] + '\n' + d.skills.join(', '),
    ...groups.filter(g => g.key !== 'work' && g.key !== 'study').map(g => rowsText(d.groups[g.key]) && (english ? g.en : g.fa) + '\n' + rowsText(d.groups[g.key]))];
  const url = URL.createObjectURL(new Blob(['\uFEFF', pieces.filter(Boolean).join('\n\n')], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = english ? 'resume-en.txt' : 'resume-fa.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function ResumeBuilderPage() {
  const { resumeData, updateResumeData, courses, enrolledIds, user } = useAcademy();
  const old = resumeData as Extended;
  const initialFa: Draft = { ...blank(), fullName: old.fullName, headline: old.headline, city: old.city, phone: old.phone, email: old.email, summary: old.summary, education: old.education, experience: old.experience, skills: old.skills, targetRole: old.targetRole, collaborationType: old.collaborationType };
  // The established context persists the active draft; the extension stays private to this browser.
  const builder = old.builder || { fa: initialFa, en: { ...blank(), phone: old.phone, email: old.email }, theme: 'ats' as Theme, versions: [] };
  const [language, setLanguage] = useState<'fa' | 'en'>('fa');
  const [step, setStep] = useState(0);
  const [skill, setSkill] = useState('');
  const [versionName, setVersionName] = useState('');
  const [notice, setNotice] = useState('');
  const d = builder[language];
  const en = language === 'en';
  const checks = complete(d);
  const progress = Math.round(checks.filter(Boolean).length / checks.length * 100);
  const steps = ['اطلاعات و هدف شغلی', 'خلاصه و سوابق کاری', 'تحصیلات و پروژه‌ها', 'مهارت و زبان', 'دوره‌ها و افتخارات', 'بازبینی و خروجی'];
  const save = (next: typeof builder) => {
    const fa = next.fa;
    const updated: Extended = { ...old, fullName: fa.fullName, headline: fa.headline, city: fa.city, phone: fa.phone, email: fa.email, summary: fa.summary, skills: fa.skills, targetRole: fa.targetRole, collaborationType: fa.collaborationType, visibleToEmployers: old.visibleToEmployers, builder: next };
    // Keep traditional text fields readable by the older job application workflow.
    updated.experience = [fa.experience, rowsText(fa.groups.work)].filter(Boolean).join('\n');
    updated.education = [fa.education, rowsText(fa.groups.study)].filter(Boolean).join('\n');
    updateResumeData(updated);
    try { if (localStorage.getItem('pa_v2_resume') !== JSON.stringify(updated)) setNotice('ذخیره محلی ناموفق بود؛ قبل از خروج، فایل رزومه را دریافت کنید.'); }
    catch { setNotice('ذخیره محلی در دسترس نیست؛ قبل از خروج، فایل رزومه را دریافت کنید.'); }
  };
  const edit = (patch: Partial<Draft>) => save({ ...builder, [language]: { ...d, ...patch } });
  const applyVoice = (f: VoiceFields) => {
    const patch: Partial<Draft> = {};
    for (const key of ['fullName','headline','city','summary','targetRole'] as const) if (f[key].trim()) patch[key] = f[key].trim();
    if (f.experience.trim()) patch.experience = [d.experience, f.experience.trim()].filter(Boolean).join('\n');
    if (f.education.trim()) patch.education = [d.education, f.education.trim()].filter(Boolean).join('\n');
    if (f.skills.trim()) patch.skills = [...new Set([...d.skills, ...f.skills.split(/[،,؛;\n]+/).map(s=>s.trim()).filter(Boolean)])];
    if (f.projects.trim()) patch.groups = {...d.groups, projects:[...d.groups.projects,{id:uid(),title:'',place:'',date:'',detail:f.projects.trim()}]};
    edit(patch); setStep(5);
  };
  const strField = (key: 'fullName' | 'headline' | 'city' | 'phone' | 'email' | 'summary' | 'experience' | 'education' | 'targetRole' | 'collaborationType' | 'links', label: string, multiline = false, type = 'text') =>
    <Field key={key} label={label} value={d[key]} onChange={v => edit({ [key]: v })} multiline={multiline} type={type} />;
  const setRows = (key: Group, rows: Row[]) => edit({ groups: { ...d.groups, [key]: rows } });
  const groupEditor = (key: Group) => {
    const g = groups.find(x => x.key === key)!;
    return <div key={key} className="space-y-3">
      <div className="flex items-center justify-between gap-2"><h3 className="font-bold">{g.fa}</h3>
        <button type="button" className={secondary} onClick={() => setRows(key, [...d.groups[key], { id: uid(), title: '', place: '', date: '', detail: '' }])}>+ افزودن</button></div>
      {d.groups[key].map((row, index) => <div key={row.id} className="border border-[var(--border)] rounded-xl p-3 space-y-2">
        <div className="flex justify-between items-center"><span className="text-[var(--muted)]">{g.fa} {index + 1}</span><button type="button" className="text-[var(--error)] font-semibold" onClick={() => setRows(key, d.groups[key].filter(r => r.id !== row.id))}>حذف</button></div>
        <div className="grid sm:grid-cols-2 gap-3">
          {(['title', 'place', 'date', 'detail'] as const).map((field, i) => <div key={field} className={field === 'detail' ? 'sm:col-span-2' : ''}>
            <Field label={g.labels[i]} value={row[field]} multiline={field === 'detail'} onChange={v => setRows(key, d.groups[key].map(r => r.id === row.id ? { ...r, [field]: v } : r))} />
          </div>)}
        </div>
      </div>)}
    </div>;
  };
  function addSkill() {
    const value = skill.trim();
    if (value && !d.skills.some(s => s.toLowerCase() === value.toLowerCase())) edit({ skills: [...d.skills, value] });
    setSkill('');
  }
  function saveVersion() {
    if (!versionName.trim()) return;
    if (builder.versions.length >= 12) { setNotice('حداکثر ۱۲ نسخه؛ ابتدا یکی را حذف کنید.'); return; }
    save({ ...builder, versions: [...builder.versions, { id: uid(), name: versionName.trim(), fa: builder.fa, en: builder.en, theme: builder.theme }] });
    setVersionName(''); setNotice('نسخه در همین مرورگر ذخیره شد.');
  }
  function restore(v: Saved) {
    if (!window.confirm('نسخه فعال جایگزین شود؟ اگر لازم است ابتدا نسخه فعال را ذخیره کنید.')) return;
    save({ ...builder, fa: v.fa, en: v.en, theme: v.theme }); setNotice('نسخه انتخاب‌شده بازیابی شد.');
  }
  const enrolled = courses.filter(c => enrolledIds.includes(c.id));
  const openClinic = <a href={CLINIC} target="_blank" rel="noopener noreferrer" className={primary + ' inline-block'}>رفتن به مرکز تست شخصیت ↗</a>;
  const suggestions = [
    !checks[0] && 'نام و نام خانوادگی را وارد کنید.',
    !checks[1] && 'عنوان مشخص و مرتبط با شغل هدف انتخاب کنید.',
    !checks[2] && 'حداقل یک راه تماس حرفه‌ای وارد کنید.',
    d.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim()) && 'ساختار ایمیل را بررسی کنید.',
    d.summary.trim().length < 70 && 'خلاصه‌ای ۲ تا ۴ جمله‌ای از تخصص، سابقه و ارزش کاری خود بنویسید.',
    !checks[4] && 'سابقه واقعی، کارآموزی یا گزینه بدون سابقه را تکمیل کنید.',
    !checks[5] && 'آخرین مقطع تحصیلی یا آموزش مرتبط را ثبت کنید.',
    !checks[6] && 'مهارت‌های مرتبط با عنوان شغلی را اضافه کنید.',
    d.groups.work.some(r => hasRow(r) && !r.detail.trim()) && 'برای سوابق کاری دستاورد یا مسئولیت ملموس اضافه کنید.',
  ].filter(Boolean);
  usePageMeta({ title: 'رزومه‌ساز حرفه‌ای فارسی و انگلیسی | پلاسما آکادمی', description: 'رزومه ساختاریافته، قالب‌های قابل چاپ، پیش‌نمایش، بازبینی و مسیر خودشناسی شغلی.', path: '/career/resume' });

  return <div className="cv-builder max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6" dir="rtl">
    <style>{`
      .cv-paper { background: white; color:#142b3b; overflow-wrap:anywhere; font-size: 13px; line-height:1.75; }
      .cv-paper h2 { font-size: 25px; line-height: 1.4; font-weight:800; }
      .cv-paper h3 { font-size:14px; font-weight:750; color:#142b3b; margin:0 0 7px; border-bottom:1px solid #d5dce0; padding-bottom:3px; }
      .cv-paper .cv-section { margin: 15px 0 0; }
      .cv-paper .cv-row { margin: 0 0 9px; break-inside:avoid; }
      .cv-paper .cv-detail { white-space: pre-wrap; }
      .cv-paper[data-theme=classic] h3 { color:#9a5508; border-color:#c89152; }
      .cv-paper[data-theme=modern] .cv-head { background:#142b3b; color:white; padding:20px; border-radius:4px; }
      .cv-paper[data-theme=modern] h3 { border-inline-start:4px solid #f7931e; padding-inline-start:8px; }
      .cv-paper h3 { break-after:avoid; }
      @media print {
        @page { size:A4; margin:14mm; }
        body:has(.cv-paper) { background:white !important; color:black !important; }
        body:has(.cv-paper) *:not(:has(.cv-paper)):not(.cv-paper):not(.cv-paper *) { display:none !important; }
        body:has(.cv-paper) *:has(.cv-paper) { display:block !important; position:static !important; transform:none !important; opacity:1 !important; overflow:visible !important; width:auto !important; max-width:none !important; height:auto !important; min-height:0 !important; margin:0 !important; padding:0 !important; }
        .cv-paper { display:block !important; padding:0 !important; margin:0 !important; border:0 !important; border-radius:0 !important; box-shadow:none !important; font-size:11pt; min-height:0 !important; print-color-adjust:exact; -webkit-print-color-adjust:exact; }
      }
    `}</style>
    <div className="no-print rounded-2xl bg-[var(--navy)] text-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
      <div><h1 className="text-[length:var(--pm-text-page)] leading-[var(--pm-lh-page)] font-extrabold">رزومه‌ساز حرفه‌ای پلاسما</h1>
        <p className="text-[length:var(--pm-text-lead)] text-slate-200 mt-2">رزومه فارسی و انگلیسی، متناسب با موقعیت شغلی شما</p></div>
      <button type="button" className={primary} disabled={!d.fullName.trim() || !d.headline.trim()} onClick={() => window.print()}>چاپ / ذخیره PDF</button>
    </div>
    <div className="no-print rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 flex flex-wrap justify-between items-center gap-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="زبان رزومه">{(['fa', 'en'] as const).map(l => <button key={l} type="button" aria-pressed={language === l} className={language === l ? primary : secondary} onClick={() => { setLanguage(l); setSkill(''); }}>{l === 'fa' ? 'فارسی' : 'English'}</button>)}</div>
      <div className="min-w-[160px] flex-1 max-w-xs"><div className="flex justify-between text-[length:var(--pm-text-label)]"><span>تکمیل اطلاعات پایه</span><strong>{progress}٪</strong></div><progress className="w-full accent-[var(--primary)]" max={100} value={progress} aria-label="درصد تکمیل اطلاعات پایه" /></div>
      <span className="text-[length:var(--pm-text-label)] text-[var(--muted)]">ذخیره در همین مرورگر</span>
    </div>
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      <div className="no-print min-w-0 space-y-4">
        <ResumeVoiceAssistant key={language} language={language} authenticated={!!user} onApply={applyVoice} />
        <Link to="/career/portfolio" className={secondary + " block text-center"}>ساخت پورتفولیو تصویری پروژه‌ها ←</Link>
        <nav className="grid grid-cols-2 sm:grid-cols-3 gap-2" aria-label="مراحل رزومه">{steps.map((s, i) => <button type="button" key={s} onClick={() => setStep(i)} aria-current={step === i ? 'step' : undefined} className={(step === i ? primary : secondary) + ' text-start text-[length:var(--pm-text-tab)]'}>{s}</button>)}</nav>
        <div className="rounded-2xl bg-[var(--card)] border border-[var(--border)] p-4 sm:p-6 space-y-4">
          <h2 className="text-[length:var(--pm-text-section)] font-bold">{steps[step]}</h2>
          {en && <p className="text-[var(--muted)] text-[length:var(--pm-text-ui)]">محتوای انگلیسی مستقل است؛ اطلاعات تماس را از فارسی می‌توانید کپی کنید. ترجمه خودکار انجام نمی‌شود.</p>}
          {step === 0 && <>
            <div className="grid sm:grid-cols-2 gap-3">{strField('fullName','نام و نام خانوادگی')}{strField('headline','عنوان حرفه‌ای')}{strField('city','شهر / محل سکونت')}{strField('phone','تلفن',false,'tel')}{strField('email','ایمیل',false,'email')}{strField('targetRole','شغل هدف')}{strField('collaborationType','نوع همکاری مطلوب')}{strField('links','LinkedIn / وب‌سایت / پورتفولیو')}</div>
            {en && <button type="button" className={secondary} onClick={() => edit({ phone: builder.fa.phone, email: builder.fa.email, links: builder.fa.links })}>کپی اطلاعات تماس از فارسی</button>}
          </>}
          {step === 1 && <>
            {strField('summary','خلاصه حرفه‌ای',true)}
            <p className="text-[var(--muted)]">الگوی نوشتن: زمینه تخصصی + تجربه واقعی + نتیجه یا دستاورد مشخص. عدد یا تجربه غیرواقعی وارد نکنید.</p>
            <label className="flex gap-2 items-center"><input type="checkbox" checked={d.noExperience} onChange={e => edit({ noExperience: e.target.checked })} /> هنوز سابقه کاری ندارم</label>
            {groupEditor('work')}{d.experience && strField('experience','سوابق متنی قبلی (قابل ویرایش)',true)}
          </>}
          {step === 2 && <>{groupEditor('study')}{d.education && strField('education','تحصیلات متنی قبلی (قابل ویرایش)',true)}{groupEditor('projects')}</>}
          {step === 3 && <>
            <label className="block font-semibold" htmlFor="cv-skill">مهارت تخصصی یا نرم</label><div className="flex gap-2"><input id="cv-skill" className={inputClass} value={skill} onChange={e => setSkill(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }} /><button type="button" className={primary} onClick={addSkill}>افزودن</button></div>
            <div className="flex flex-wrap gap-2">{d.skills.map(s => <button type="button" className={secondary} key={s} aria-label={'حذف '+s} onClick={() => edit({ skills: d.skills.filter(x => x !== s) })}>{s} ×</button>)}</div>
            {groupEditor('languages')}
            <div className="rounded-xl border border-[var(--border)] p-4 space-y-2"><h3 className="font-bold">خودشناسی و رغبت شغلی</h3><p>برای شناخت ترجیحات و سبک رفتاری به پلاسما کلینیک بروید. نتیجه تست خصوصی است و خودکار به رزومه یا کارفرما منتقل نمی‌شود.</p>{openClinic}</div>
          </>}
          {step === 4 && <>
            {groupEditor('training')}{groupEditor('awards')}
            {!en && enrolled.length > 0 && <div className="space-y-2"><h3 className="font-bold">دوره‌های ثبت‌نام‌شده آکادمی</h3><p className="text-[var(--muted)]">فقط دوره‌هایی را اضافه کنید که می‌خواهید در رزومه نمایش داده شوند؛ ثبت‌نام معادل اتمام یا گواهینامه نیست.</p>{enrolled.map(c => <button key={c.id} type="button" className={secondary + ' block w-full text-start'} disabled={d.groups.training.some(r => r.title === c.title)} onClick={() => setRows('training', [...d.groups.training, { id: uid(), title: c.title, place: 'پلاسما آکادمی', date: '', detail: 'ثبت‌نام‌شده' }])}>+ {c.title}</button>)}</div>}
          </>}
          {step === 5 && <>
            <h3 className="font-bold">چک‌لیست بازبینی رزومه</h3>
            {suggestions.length ? <ul className="list-disc ps-6 space-y-2">{suggestions.map((s, i) => <li key={i}>{s}</li>)}</ul> : <p>اطلاعات پایه تکمیل شده‌اند. صحت و ارتباط محتوای رزومه را خودتان بازبینی کنید.</p>}
            <p className="text-[var(--muted)]">این بررسی قاعده‌محور است؛ نمره استخدام یا تضمین پذیرش ATS نیست.</p>
            <div className="flex flex-wrap gap-2"><button type="button" className={primary} disabled={!d.fullName.trim() || !d.headline.trim()} onClick={() => window.print()}>چاپ / ذخیره PDF</button><button type="button" className={secondary} onClick={() => downloadText(d,en)}>دانلود متن رزومه</button><Link to="/jobs" className={secondary}>فرصت‌های شغلی</Link></div>
          </>}
          <div className="flex justify-between gap-2 pt-4 border-t border-[var(--border)]"><button type="button" className={secondary} disabled={step === 0} onClick={() => setStep(step - 1)}>مرحله قبل</button><button type="button" className={primary} disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>مرحله بعد</button></div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-3">
          <h2 className="font-bold">نسخه‌های رزومه برای شغل‌های مختلف</h2><p className="text-[var(--muted)]">نسخه فعال فارسی و انگلیسی را با نام اختصاصی ذخیره و بعداً بازیابی کنید.</p>
          <div className="flex gap-2"><input aria-label="نام نسخه" className={inputClass} placeholder="مثلاً مهندس BIM" value={versionName} onChange={e => setVersionName(e.target.value)} /><button type="button" className={primary} disabled={!versionName.trim()} onClick={saveVersion}>ذخیره</button></div>
          {builder.versions.map(v => <div key={v.id} className="flex justify-between flex-wrap items-center gap-2 border-t border-[var(--border)] pt-2"><strong>{v.name}</strong><div className="flex gap-2"><button type="button" className={secondary} onClick={() => restore(v)}>بازیابی</button><button type="button" className={secondary} onClick={() => { if (window.confirm('این نسخه حذف شود؟')) save({ ...builder, versions: builder.versions.filter(x => x.id !== v.id) }); }}>حذف</button></div></div>)}
          <p role="status" className="text-[var(--muted)]">{notice}</p>
          <p className="text-[length:var(--pm-text-ui)] text-[var(--muted)]">این اطلاعات در مرورگر ذخیره می‌شوند، نه حساب آنلاین؛ در دستگاه مشترک مراقب حریم خصوصی باشید.</p>
        </div>
      </div>
      <div className="min-w-0 space-y-4">
        <div className="no-print p-4 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3"><h2 className="font-bold">پیش‌نمایش زنده و انتخاب قالب</h2><div className="grid grid-cols-3 gap-2">{([{ id:'ats', name:'ساده ATS' },{ id:'classic', name:'رسمی' },{ id:'modern', name:'مدرن' }] as const).map(t => <button type="button" key={t.id} aria-pressed={builder.theme === t.id} className={builder.theme === t.id ? primary : secondary} onClick={() => save({ ...builder, theme:t.id })}>{t.name}</button>)}</div><p className="text-[var(--muted)] text-[length:var(--pm-text-ui)]">قالب ساده برای خوانایی ماشینی طراحی شده است؛ سازگاری با همه سامانه‌ها تضمین نمی‌شود.</p></div>
        <article className="cv-paper rounded-xl border border-slate-200 shadow-sm p-5 sm:p-8 min-h-[480px]" data-theme={builder.theme} dir={en?'ltr':'rtl'} lang={language}>
          <div className="cv-head border-b border-slate-200 pb-4">
            <h2>{d.fullName || (en ? 'Your name' : 'نام و نام خانوادگی')}</h2>
            <p className="font-semibold">{d.headline || (en ? 'Professional title' : 'عنوان حرفه‌ای')}</p>
            {[d.city, d.phone, d.email].filter(textValue).length > 0 && <p>{[d.city,d.phone,d.email].filter(textValue).map((v,i) => <span key={i}>{i > 0 && ' | '}<bdi>{v}</bdi></span>)}</p>}
            {d.links && <p className="cv-detail"><bdi>{d.links}</bdi></p>}
          </div>
          {d.summary.trim() && <Section title={en?'Profile':'خلاصه حرفه‌ای'}><p className="cv-detail">{d.summary}</p></Section>}
          {groups.map(g => {
            const legacy = g.key === 'work' ? d.experience : g.key === 'study' ? d.education : '';
            const rows = d.groups[g.key].filter(hasRow);
            if (!rows.length && !legacy.trim()) return null;
            return <Section key={g.key} title={en?g.en:g.fa}>{rows.map(r => <div key={r.id} className="cv-row"><strong>{r.title}</strong>{(r.place || r.date) && <div>{[r.place,r.date].filter(textValue).join(' | ')}</div>}{r.detail && <p className="cv-detail">{r.detail}</p>}</div>)}{legacy.trim() && <p className="cv-detail">{legacy}</p>}</Section>;
          })}
          {d.skills.length > 0 && <Section title={en?'Skills':'مهارت‌ها'}><p>{d.skills.join(en?' · ':'، ')}</p></Section>}
        </article>
        <aside className="no-print p-5 rounded-2xl border border-[#8B9A2B]/40 bg-[var(--card)] space-y-3"><h2 className="text-[length:var(--pm-text-subsection)] font-bold">تست شخصیت در پلاسما کلینیک</h2><p>برای خودشناسی و بررسی علایق شغلی، آزمون‌های موجود کلینیک را مشاهده کنید. این مرحله اختیاری است و نتیجه به صورت خودکار به رزومه اضافه نمی‌شود.</p>{openClinic}</aside>
      </div>
    </div>
  </div>;
}
