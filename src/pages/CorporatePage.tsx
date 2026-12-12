import { Building2, CheckCircle2, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { apiFetch } from '../lib/api';

export function CorporatePage() {
  const [company, setCompany] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [teamSize, setTeamSize] = useState('۱۰ تا ۲۵ نفر');
  const [topic, setTopic] = useState('کنترل کیفیت و دفتر فنی');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !contactName.trim() || !/^09\d{9}$/.test(phone.trim())) {
      setError('نام شرکت، نام رابط و شماره موبایل ۱۱ رقمی معتبر را وارد کنید.');
      return;
    }
    setError('');
    try {
      await apiFetch('/api/corporate/inquiries', {
        method: 'POST',
        body: JSON.stringify({ company, contactName, phone, teamSize, topic, notes }),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ارسال درخواست');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white space-y-3">
        <span className="text-xs font-bold text-[var(--primary)]">آموزش سازمانی پلاسما آکادمی</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold">توانمندسازی تیم های فنی، مالی و مدیریتی شرکت ها</h1>
        <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
          نیاز آموزشی تیم را می سنجیم، سرفصل را بر پایه مسئله واقعی شرکت طراحی می کنیم و اثرگذاری آن را ارزیابی می کنیم.
        </p>
      </div>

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
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[var(--success)] mx-auto" />
              <h2 className="font-extrabold text-xl">درخواست آموزش سازمانی ثبت شد</h2>
              <p className="text-sm text-[var(--muted)]">
                کارشناسان آموزش سازمانی پلاسما آکادمی برای هماهنگی جلسه نیازسنجی با «{company}» تماس می گیرند.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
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
