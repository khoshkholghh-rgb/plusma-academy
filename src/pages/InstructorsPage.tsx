import { ArrowLeft, Briefcase, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { COURSES, INSTRUCTORS } from '../data/academyData';
import { usePageMeta } from '../lib/seo';

export function InstructorsPage() {
  usePageMeta({
    title: 'تیم آموزشی و مدرسان پلاسما آکادمی',
    description: 'یادگیری از متخصصان درگیر در پروژه های واقعی؛ معرفی مدرسان و دوره های هر مدرس در پلاسما آکادمی.',
    path: '/instructors',
  });
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white space-y-3">
        <span className="text-xs font-bold text-[var(--primary)]">تیم آموزشی و مدرسان</span>
        <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">یادگیری از متخصصان درگیر در پروژه های واقعی</h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          مدرسان پلاسما آکادمی از میان مدیران مالی، مشاوران مالیاتی، مهندسان کنترل کیفیت و تحلیلگران داده صنعت انتخاب شده اند.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {INSTRUCTORS.map((inst) => {
          const taughtCourses = COURSES.filter((c) => c.instructorId === inst.id);
          return (
            <article
              key={inst.id}
              className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-md bg-[var(--primary)]/15 text-[var(--primary)] text-xs font-bold">
                    {inst.deptLabel}
                  </span>
                  <Briefcase className="w-4 h-4 text-[var(--muted)]" />
                </div>

                <div>
                  <h2 className="font-extrabold text-lg">{inst.name}</h2>
                  <p className="text-xs text-[var(--primary)] font-semibold mt-1">{inst.role}</p>
                </div>

                <p className="text-xs text-[var(--muted)] leading-relaxed">{inst.bio}</p>

                <div className="space-y-1.5 pt-1">
                  <div className="text-xs font-bold">محورهای تخصصی:</div>
                  {inst.specialties.map((sp) => (
                    <div key={sp} className="flex items-center gap-2 text-xs text-[var(--muted)]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)] shrink-0" />
                      <span>{sp}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border)] space-y-2">
                <div className="text-xs font-bold">دوره های مرتبط:</div>
                {taughtCourses.map((c) => (
                  <Link
                    key={c.id}
                    to={`/courses/${c.id}`}
                    className="flex items-center justify-between text-xs text-[var(--primary)] hover:underline"
                  >
                    <span>{c.title}</span>
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </Link>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
