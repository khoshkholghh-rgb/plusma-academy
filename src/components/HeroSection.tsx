import { CheckCircle2, Circle, Disc } from 'lucide-react';

export function HeroSection() {
  return (
    <section id="top" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-7 space-y-5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--muted)]">
          <span className="w-2 h-2 rounded-full bg-[var(--success)]" />
          <span>پلاسما آکادمی — مرجع یکپارچه آموزش‌های تخصصی پلاسما</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-[54px] font-extrabold leading-[1.2] tracking-tight">
          آموزشی که به کار وصل می‌شود
        </h1>

        <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed max-w-2xl">
          پلاسما آکادمی مهارت‌های فنی و مهندسی، مالی و حسابداری و مهارت‌های پایه کار حرفه‌ای را آموزش می‌دهد؛
          نه برای یک گواهی روی دیوار، بلکه برای کاری که فردا در کارگاه، دفتر فنی یا واحد مالی انجام می‌دهید.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href="#courses"
            className="px-5 py-3 rounded-[14px] bg-[var(--primary)] text-[var(--primary-fg)] font-semibold text-sm hover:opacity-90 transition"
          >
            انتخاب دوره و ثبت‌نام
          </a>
          <a
            href="#sample-lesson"
            className="px-5 py-3 rounded-[14px] border border-[var(--border)] bg-[var(--card)] font-semibold text-sm hover:border-[var(--primary)] transition"
          >
            مشاهده نمونه درس و تمرین
          </a>
          <a href="#corporate" className="px-4 py-3 rounded-[14px] text-sm font-medium text-[var(--primary)] hover:underline">
            آموزش سازمانی ←
          </a>
        </div>

        <div className="flex flex-wrap gap-4 pt-2 text-xs text-[var(--muted)]">
          <span>✓ حضوری و آنلاین</span>
          <span>✓ تمرین روی مسئله واقعی</span>
          <span>✓ سنجش یادگیری</span>
          <span>✓ شفافیت هزینه و گواهی</span>
        </div>
      </div>

      {/* Live Learning Path Preview Card */}
      <div className="lg:col-span-5">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
            <div>
              <span className="text-xs text-[var(--primary)] font-semibold">نمونه مسیر یادگیری</span>
              <h2 className="text-base font-bold mt-0.5">کارشناس مالی پروژه</h2>
              <span className="text-xs text-[var(--muted)]">دپارتمان مالی و حسابداری</span>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-[var(--primary)]/15 text-[var(--primary)] text-xs font-bold tabular-nums">
              ۶۲٪ پیشرفت
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-[var(--bg)] overflow-hidden">
            <div className="h-full bg-[var(--primary)] rounded-full w-[62%]" />
          </div>

          <ul className="space-y-2.5 text-xs sm:text-sm">
            <li className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--success)]" />
                ارزیابی نیاز
              </span>
              <span className="text-[var(--success)] text-xs font-medium">انجام شد</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--success)]" />
                دوره حسابداری کاربردی
              </span>
              <span className="text-[var(--success)] text-xs font-medium">انجام شد</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Disc className="w-4 h-4 text-[var(--primary)]" />
                تمرین روی صورت‌وضعیت واقعی
              </span>
              <span className="text-[var(--primary)] text-xs font-semibold">در حال انجام</span>
            </li>
            <li className="flex items-center justify-between text-[var(--muted)]">
              <span className="flex items-center gap-2">
                <Circle className="w-4 h-4" />
                سنجش و گواهی
              </span>
              <span className="text-xs">بعدی</span>
            </li>
          </ul>

          <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs text-[var(--muted)]">
            <span>
              قالب: <strong className="text-[var(--fg)]">حضوری / آنلاین</strong>
            </span>
            <span>
              گام بعد: <strong className="text-[var(--fg)]">اتصال به کار</strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
