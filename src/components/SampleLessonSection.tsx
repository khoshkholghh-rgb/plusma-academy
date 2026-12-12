import { Play } from 'lucide-react';
import { useState } from 'react';

const OPTIONS = [
  { id: 'a', label: 'الف) ثبت در هزینه قطعی دوره جاری بدون اصلاح سند', correct: false },
  { id: 'b', label: 'ب) ثبت در حساب سپرده بیمه پیمانکاران تا زمان اخذ مفاصاحساب', correct: true },
  { id: 'c', label: 'ج) کسر مستقیم از سرمایه ثبت‌شده شرکت', correct: false },
];

export function SampleLessonSection() {
  const [selected, setSelected] = useState<string | null>(null);
  const selectedOpt = OPTIONS.find((o) => o.id === selected);

  return (
    <section
      id="sample-lesson"
      className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 space-y-6"
    >
      <div>
        <span className="inline-block px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[var(--warning)]/15 text-[var(--warning)] mb-2">
          نمونه جلسه کوتاه و تمرین واقعی
        </span>
        <h2 className="text-2xl font-bold">پیش از ثبت‌نام، کیفیت آموزش و تمرین را ببینید</h2>
        <p className="text-sm text-[var(--muted)] mt-1">
          در پلاسما آکادمی، خروجی هر جلسه یک تمرین روی مسئله واقعی صنعت یا واحد مالی است.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Short Lesson Preview */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-[var(--muted)]">
            <span>جلسه نمونه ۳ — دوره جامع اکسل و مالی</span>
            <span>مدت: ۱۲ دقیقه</span>
          </div>
          <div className="aspect-video rounded-lg border border-[var(--border)] bg-[var(--card)] flex flex-col items-center justify-center p-4 text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] flex items-center justify-center">
              <Play className="w-5 h-5 fill-current" />
            </div>
            <div className="font-semibold text-sm">
              پیش‌نمایش: تطبیق خودکار صورت‌وضعیت با INDEX &amp; MATCH
            </div>
            <div className="text-xs text-[var(--muted)]">
              سناریوی واقعی پروژه ساختمانی + فایل تمرین اکسل
            </div>
          </div>
        </div>

        {/* Interactive Real-World Exercise */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-base">تمرین کوتاه واقعی: تشخیص خطای لایحه مالیاتی</h3>
            <span className="text-xs px-2 py-0.5 rounded bg-[var(--primary)]/15 text-[var(--primary)]">
              نمونه تعاملی
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
            در یک پروژه پیمانکاری، کارفرما کسورات بیمه ماده ۳۸ را بدون ارائه مفاصاحساب نهایی از صورت‌وضعیت موقت کسر کرده و در دفاتر به عنوان «هزینه قطعی» ثبت شده است. کدام اقدام صحیح است؟
          </p>
          <div className="space-y-2 text-xs sm:text-sm">
            {OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelected(opt.id)}
                className={`w-full text-right p-3 rounded-lg border transition ${
                  selected === opt.id
                    ? 'border-[var(--primary)] bg-[var(--primary)]/10 font-semibold'
                    : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {selectedOpt && (
            <div
              role="status"
              className={`text-xs p-3 rounded-lg border ${
                selectedOpt.correct
                  ? 'border-[var(--success)]/40 bg-[var(--success)]/15 text-[var(--success)]'
                  : 'border-[var(--error)]/40 bg-[var(--error)]/15 text-[var(--error)]'
              }`}
            >
              {selectedOpt.correct
                ? '✓ دقیقاً درست است! کسورات بیمه پیمانکاران تا زمان صدور مفاصاحساب در سرفصل سپرده نگهداری می‌شود و ثبت آن به عنوان هزینه قطعی خطای مالیاتی است.'
                : '✕ نادرست است. سپرده بیمه پیمانکاران تا زمان اخذ مفاصاحساب ماهیت دارایی/سپرده دارد و نباید هزینه قطعی ثبت شود.'}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
