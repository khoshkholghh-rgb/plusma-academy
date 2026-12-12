import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import {
  CALENDAR_EVENTS,
  ECOSYSTEM_LINKS,
  FAQS,
  INSTRUCTORS,
  LEARNING_STEPS,
} from '../data/academyData';

interface LearningPathAndEcosystemProps {
  onRequestCorporate: () => void;
}

export function LearningPathAndEcosystem({ onRequestCorporate }: LearningPathAndEcosystemProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      {/* 5-Step Learning Path */}
      <section id="learning-path" className="space-y-6">
        <div>
          <span className="text-xs font-semibold text-[var(--primary)]">
            آموزش یک کلاس نیست؛ یک مسیر است
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold mt-1">مسیر یادگیری ۵ مرحله‌ای</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {LEARNING_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-2"
            >
              <span className="text-xs font-bold text-[var(--primary)]">
                {item.step}. {item.title}
              </span>
              <p className="text-xs text-[var(--muted)] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Instructors & Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section id="instructors" className="lg:col-span-6 space-y-4">
          <h2 className="text-2xl font-bold">مدرسان و متخصصان</h2>
          <p className="text-sm text-[var(--muted)]">
            مدرسان آکادمی، مدیران و کارشناسان فعال در پروژه‌های واقعی اکوسیستم پلاسما هستند.
          </p>
          <div className="space-y-3">
            {INSTRUCTORS.map((inst) => (
              <div
                key={inst.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="font-bold text-sm">{inst.name}</div>
                  <div className="text-xs text-[var(--muted)] mt-0.5">{inst.role}</div>
                  <div className="text-[11px] text-[var(--muted)] mt-1">{inst.experience}</div>
                </div>
                <span className="shrink-0 text-xs px-2.5 py-1 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
                  {inst.deptLabel}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section id="calendar" className="lg:col-span-6 space-y-4">
          <h2 className="text-2xl font-bold">تقویم برگزاری و رویدادها</h2>
          <p className="text-sm text-[var(--muted)]">
            برنامه دوره‌های پیش‌رو در شعبه اصفهان و به‌صورت آنلاین سراسری.
          </p>
          <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--card)]">
            <table className="w-full text-right text-xs sm:text-sm">
              <thead className="border-b border-[var(--border)] text-[var(--muted)]">
                <tr>
                  <th className="p-3 font-semibold">دوره / رویداد</th>
                  <th className="p-3 font-semibold">قالب</th>
                  <th className="p-3 font-semibold">شروع</th>
                  <th className="p-3 font-semibold">وضعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {CALENDAR_EVENTS.map((ev) => (
                  <tr key={ev.id}>
                    <td className="p-3 font-medium">{ev.title}</td>
                    <td className="p-3">{ev.format}</td>
                    <td className="p-3">{ev.startDate}</td>
                    <td className="p-3 font-semibold text-[var(--success)]">{ev.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Ecosystem Integration */}
      <section className="space-y-4">
        <div>
          <span className="text-xs font-semibold text-[var(--primary)]">در اکوسیستم پلاسما</span>
          <h2 className="text-2xl font-bold mt-1">آموزشی که پشتش یک اکوسیستم کار واقعی است</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ECOSYSTEM_LINKS.map((eco) => (
            <a
              key={eco.title}
              href={eco.href}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-1.5 hover:border-[var(--primary)] transition"
            >
              <div className="font-bold text-sm">{eco.title} ↗</div>
              <p className="text-xs text-[var(--muted)] leading-relaxed">{eco.desc}</p>
            </a>
          ))}
        </div>
      </section>

      {/* Corporate Training */}
      <section
        id="corporate"
        className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
      >
        <div className="lg:col-span-8 space-y-3">
          <span className="text-xs font-semibold text-[var(--primary)]">آموزش سازمانی</span>
          <h2 className="text-2xl font-bold">تیم شرکت خود را بر پایه مسئله واقعی توانمند کنید</h2>
          <p className="text-sm text-[var(--muted)] leading-relaxed">
            نیاز آموزشی تیم را می‌سنجیم و دوره را بر پایه چالش واقعی شرکت طراحی می‌کنیم. اگر مسئله سازمان هنوز روشن نیست، از عارضه‌یابی{' '}
            <a
              href="https://plusmaco.ir/clinic/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--primary)] underline"
            >
              پلاسما کلینیک
            </a>{' '}
            شروع کنید.
          </p>
        </div>
        <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
          <button
            type="button"
            onClick={onRequestCorporate}
            className="px-5 py-3 rounded-[14px] bg-[var(--primary)] text-[var(--primary-fg)] text-sm font-semibold hover:opacity-90 transition"
          >
            درخواست آموزش سازمانی
          </button>
          <a
            href="https://plusmaco.ir/clinic/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-3 rounded-[14px] border border-[var(--border)] bg-[var(--bg)] text-sm font-semibold hover:border-[var(--primary)] transition"
          >
            عارضه‌یابی در کلینیک
          </a>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">پرسش‌های متداول</h2>
        <div className="space-y-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full p-4 text-right flex items-center justify-between gap-4 font-semibold text-sm hover:bg-[var(--bg)]/50 transition"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs sm:text-sm text-[var(--muted)] leading-relaxed border-t border-[var(--border)] pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
