import { ArrowLeft, CheckCircle2, PlayCircle, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { COURSES } from '../data/academyData';
import { usePageMeta } from '../lib/seo';

export function FreeLessonsPage() {
  usePageMeta({
    title: 'جلسات رایگان و پیش نمایش دوره ها | پلاسما آکادمی',
    description: 'پیش از ثبت نام، کیفیت آموزش پلاسما آکادمی را با جلسات رایگان و محتوای نمونه دوره ها بسنجید.',
    path: '/free-lessons',
  });
  const [answers, setAnswers] = useState<Record<string, number>>({});

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white space-y-3">
        <span className="text-xs font-bold text-[var(--primary)]">آموزش رایگان و تمرین تعاملی</span>
        <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">پیش از ثبت نام، کیفیت آموزش را بسنجید</h1>
        <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
          مجموعه تمرین های عملی برگرفته از دوره های فنی، مالی و دیجیتال آکادمی با بازخورد آنی.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {COURSES.map((course) => {
          const picked = answers[course.id];
          return (
            <div key={course.id} className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-md bg-[var(--primary)]/15 text-[var(--primary)] text-xs font-bold">
                  {course.deptLabel}
                </span>
                <span className="text-xs text-[var(--muted)]">{course.sampleLesson.duration}</span>
              </div>

              <div className="flex items-start gap-2.5">
                <PlayCircle className="w-5 h-5 text-[var(--primary)] shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-extrabold text-base">{course.sampleLesson.title}</h2>
                  <p className="text-xs text-[var(--muted)] mt-1">{course.sampleLesson.summary}</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[var(--bg)] space-y-2.5">
                <div className="font-bold text-xs">{course.sampleLesson.question}</div>
                <div className="space-y-2">
                  {course.sampleLesson.options.map((opt, idx) => {
                    const isSelected = picked === idx;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [course.id]: idx }))}
                        className={`w-full text-right p-2.5 rounded-xl border text-xs transition flex items-center justify-between gap-2 ${
                          isSelected
                            ? opt.correct
                              ? 'border-[var(--success)] bg-[var(--success)]/10 font-bold'
                              : 'border-[var(--error)] bg-[var(--error)]/10'
                            : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {isSelected &&
                          (opt.correct ? (
                            <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-[var(--error)] shrink-0" />
                          ))}
                      </button>
                    );
                  })}
                </div>
                {picked !== undefined && (
                  <p className="text-xs text-[var(--fg)] pt-1">
                    {course.sampleLesson.options[picked].feedback}
                  </p>
                )}
              </div>

              <div className="pt-2 flex items-center justify-between text-xs">
                <span className="text-[var(--muted)]">مرتبط با: {course.title}</span>
                <Link
                  to={`/courses/${course.id}`}
                  className="inline-flex items-center gap-1 font-bold text-[var(--primary)] hover:underline"
                >
                  <span>صفحه دوره</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
