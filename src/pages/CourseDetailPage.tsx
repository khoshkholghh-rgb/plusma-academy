import { ArrowRight, Award, BookOpen, Briefcase, CheckCircle2, Clock, HelpCircle, ShoppingBag, Users } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CourseQAPanel } from '../components/CourseQAPanel';
import { useAcademy } from '../context/AcademyContext';
import { INSTRUCTORS } from '../data/academyData';
import { usePageMeta } from '../lib/seo';

export function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { courses, jobs, addToCart } = useAcademy();
  const course = courses.find((c) => c.id === id);
  const instructor = course ? INSTRUCTORS.find((i) => i.id === course.instructorId) : undefined;
  const relatedJobs = course ? jobs.filter((j) => j.relatedCourseId === course.id && j.status === 'active') : [];

  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);

  usePageMeta({
    title: course ? `${course.title} | پلاسما آکادمی` : 'دوره یافت نشد (404) | پلاسما آکادمی',
    description: course ? course.desc : 'صفحه دوره مورد نظر یافت نشد.',
    path: course ? `/courses/${course.id}` : '/404',
    noindex: !course,
    schema: course
      ? {
          '@context': 'https://schema.org',
          '@type': 'Course',
          name: course.title,
          description: course.desc,
          provider: { '@type': 'EducationalOrganization', name: 'Plusma Academy', url: 'https://academy.plusmaco.ir' },
        }
      : undefined,
  });

  if (!course) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="text-4xl font-extrabold text-[var(--primary)]">404</div>
        <h1 className="text-2xl font-extrabold">دوره مورد نظر یافت نشد</h1>
        <p className="text-xs text-[var(--muted)]">ممکن است نشانی تغییر کرده باشد یا دوره در حال بازنگری باشد.</p>
        <Link to="/courses" className="inline-block px-6 py-3 rounded-xl bg-[var(--primary)] text-white text-xs font-bold">
          مشاهده کاتالوگ دوره ها
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
        <Link to="/" className="hover:text-[var(--primary)]">خانه آکادمی</Link>
        <span>/</span>
        <Link to="/courses" className="hover:text-[var(--primary)]">دوره ها</Link>
        <span>/</span>
        <span className="text-[var(--fg)] font-semibold">{course.title}</span>
      </div>

      {/* Hero Banner */}
      <div className="rounded-3xl overflow-hidden bg-[var(--navy)] text-white grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-8 sm:p-10 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-3 py-1 rounded-lg bg-[var(--primary)] text-white font-bold">{course.deptLabel}</span>
            <span className="px-3 py-1 rounded-lg bg-white/10 text-slate-200">
              {course.format === 'دوره ضبط‌شده' || course.format === 'آفلاین ویدئویی'
                ? 'دوره ضبط‌شده با پخش برخط'
                : course.format}
            </span>
            <span className="px-3 py-1 rounded-lg bg-white/10 text-slate-200">سطح: {course.level}</span>
            <span className="px-3 py-1 rounded-lg bg-white/10 text-slate-200 font-mono">
              نسخه {course.version || '1.0.0'}
            </span>
            {(course.isPresale || course.readiness?.isPresale) && (
              <span className="px-3 py-1 rounded-lg bg-amber-500/90 text-slate-950 font-extrabold">
                {course.readiness?.partialUpload
                  ? `در حال تکمیل (${course.readiness.videoCoveragePct ?? 0}٪ آماده)`
                  : 'پیش‌فروش'}
              </span>
            )}
          </div>

          <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">{course.title}</h1>
          <p className="text-slate-300 text-[length:var(--pm-text-lead)] leading-[var(--pm-lh-lead)]">{course.desc}</p>
          {(course.isPresale || course.readiness?.isPresale) && (
            <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/30 text-xs text-amber-200">
              {course.readiness?.partialUpload
                ? `این دوره در حال تکمیل تدریجی است (${course.readiness.uploadedVideosCount} از ${course.readiness.totalTopics} درس منتشر شده) و باقی سرفصل‌ها طبق برنامه منتشر می‌شوند.`
                : 'این دوره در وضعیت پیش‌فروش قرار دارد و محتوای ویدئویی آن طبق برنامه زمانی سرفصل‌ها تکمیل و منتشر می‌شود.'}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 text-xs">
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <Clock className="w-4 h-4 text-[var(--primary)] mb-1" />
              <div className="text-slate-300">مدت دوره</div>
              <div className="font-bold mt-0.5">{course.duration}</div>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <BookOpen className="w-4 h-4 text-[var(--primary)] mb-1" />
              <div className="text-slate-300">تعداد جلسات</div>
              <div className="font-bold mt-0.5">{course.sessions}</div>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <Award className="w-4 h-4 text-[var(--primary)] mb-1" />
              <div className="text-slate-300">مدرک</div>
              <div className="font-bold mt-0.5">{course.cert}</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[240px]">
          <img src={course.bannerImg} alt={course.title} className="w-full h-full object-cover" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Content */}
        <div className="lg:col-span-8 space-y-8">
          {/* Audience */}
          <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
            <h2 className="font-extrabold text-lg flex items-center gap-2">
              <Users className="w-5 h-5 text-[var(--primary)]" />
              <span>این دوره برای چه کسانی مناسب است؟</span>
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {course.audience.map((aud) => (
                <li key={aud} className="p-3 rounded-xl bg-[var(--bg)] flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                  <span>{aud}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Syllabus */}
          <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
            <h2 className="font-extrabold text-lg">سرفصل های کامل دوره</h2>
            <div className="space-y-3">
              {course.syllabus.map((chapter) => (
                <div key={chapter.title} className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2">
                  <h3 className="font-bold text-sm text-[var(--primary)]">{chapter.title}</h3>
                  <ul className="space-y-1.5 text-xs text-[var(--muted)]">
                    {chapter.topics.map((t) => (
                      <li key={t} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Sample Exercise */}
          <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-extrabold text-lg flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-[var(--primary)]" />
                <span>نمونه درس و تمرین تعاملی: {course.sampleLesson.title}</span>
              </h2>
              <span className="text-xs px-2.5 py-1 rounded-lg bg-[var(--bg)] text-[var(--muted)]">
                {course.sampleLesson.duration}
              </span>
            </div>
            <p className="text-xs text-[var(--muted)]">{course.sampleLesson.summary}</p>
            <div className="p-4 rounded-xl bg-[var(--bg)] space-y-3">
              <div className="font-bold text-sm">{course.sampleLesson.question}</div>
              <div className="space-y-2">
                {course.sampleLesson.options.map((opt, idx) => {
                  const active = selectedOpt === idx;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setSelectedOpt(idx)}
                      className={`w-full text-right p-3 rounded-xl border text-xs transition ${
                        active
                          ? opt.correct
                            ? 'border-[var(--success)] bg-[var(--success)]/10 font-bold'
                            : 'border-[var(--error)] bg-[var(--error)]/10'
                          : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {selectedOpt !== null && (
                <div className="text-xs p-3 rounded-xl bg-[var(--card)] border border-[var(--border)]">
                  {course.sampleLesson.options[selectedOpt].feedback}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="text-xs text-[var(--muted)]">شهریه دوره</div>
              {(course.isPresale || course.readiness?.isPresale) && (
                <span className="text-[11px] px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold">
                  پیش‌فروش
                </span>
              )}
            </div>
            {course.oldPrice && (
              <div className="text-xs text-[var(--muted)] line-through">{course.oldPrice}</div>
            )}
            <div className="text-2xl font-extrabold text-[var(--primary)]">{course.price}</div>
            <p className="text-xs text-[var(--muted)]">
              کد تخفیف آشنایی <strong className="font-mono text-[var(--fg)]">PLUSMA15</strong> قابل اعمال در سبد دوره ها است.
            </p>
            <button
              type="button"
              onClick={() => addToCart(course.id)}
              className="w-full py-3.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>افزودن به سبد و ثبت نام</span>
            </button>
            <Link
              to="/courses"
              className="w-full py-2.5 rounded-xl border border-[var(--border)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:border-[var(--primary)] transition"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>بازگشت به کاتالوگ</span>
            </Link>

            <div className="pt-3 border-t border-[var(--border)] space-y-2 text-[11px] text-[var(--muted)]">
              <div className="font-bold text-[var(--fg)]">سیاست‌های دسترسی، پشتیبانی و بروزرسانی</div>
              <div>
                <span className="font-semibold text-[var(--fg)]">دسترسی: </span>
                {course.policies?.access || course.readiness?.policies?.access || 'دسترسی نامحدود به پنل و محتوای دوره پس از ثبت‌نام'}
              </div>
              <div>
                <span className="font-semibold text-[var(--fg)]">پشتیبانی: </span>
                {course.policies?.support || course.readiness?.policies?.support || 'پشتیبانی آموزشی و پرسش و پاسخ در پنل دوره'}
              </div>
              <div>
                <span className="font-semibold text-[var(--fg)]">بروزرسانی: </span>
                {course.policies?.updates || course.readiness?.policies?.updates || 'دریافت رایگان بروزرسانی‌های سرفصل دوره'}
              </div>
            </div>
          </div>

          {instructor && (
            <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-2">
              <div className="text-xs font-bold text-[var(--primary)]">تیم مدرس دوره</div>
              <div className="font-extrabold text-base">{instructor.name}</div>
              <div className="text-xs text-[var(--muted)]">{instructor.role}</div>
              <p className="text-xs text-[var(--muted)] leading-relaxed pt-1">{instructor.experience}</p>
            </div>
          )}

          {relatedJobs.length > 0 && (
            <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--primary)]">
                <Briefcase className="w-4 h-4" />
                <span>فرصت های شغلی همسو با این مهارت ها</span>
              </div>
              {relatedJobs.map((job) => (
                <Link
                  key={job.id}
                  to={`/jobs/${job.id}`}
                  className="block p-3 rounded-xl bg-[var(--bg)] hover:border-[var(--primary)] border border-transparent transition text-xs"
                >
                  <div className="font-bold">{job.title}</div>
                  <div className="text-[var(--muted)] mt-0.5">{job.city} • {job.collaborationType}</div>
                </Link>
              ))}
              <p className="text-[11px] text-[var(--muted)]">
                شرکت در دوره به معنای تضمین استخدام نیست؛ معرفی بر اساس ارزیابی شایستگی انجام می شود.
              </p>
            </div>
          )}
        </aside>
      </div>

      <CourseQAPanel courseId={course.id} />
    </div>
  );
}
