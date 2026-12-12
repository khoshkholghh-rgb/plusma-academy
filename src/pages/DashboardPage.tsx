import { Award, BookOpen, CheckCircle2, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext';
import { COURSES, SAMPLE_CERTIFICATES } from '../data/academyData';

export function DashboardPage() {
  const { enrolledIds, lessonProgress, updateCourseProgress, cartCourses, setCartOpen } = useAcademy();
  const enrolledCourses = COURSES.filter((c) => enrolledIds.includes(c.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <span className="text-xs font-bold text-[var(--primary)]">پنل کارآموز پلاسما آکادمی</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">مسیر یادگیری و دوره های من</h1>
          <p className="text-sm text-slate-300">پیگیری پیشرفت دوره ها، سبد ثبت نام و دسترسی سریع به گواهینامه ها.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/courses" className="px-4 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold">
            افزودن دوره جدید
          </Link>
          <Link to="/verify" className="px-4 py-2.5 rounded-xl border border-white/20 text-xs font-semibold">
            استعلام گواهینامه
          </Link>
        </div>
      </div>

      {/* Enrolled Courses */}
      <section className="space-y-4">
        <h2 className="font-extrabold text-xl flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[var(--primary)]" />
          <span>دوره های فعال من ({enrolledCourses.length})</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {enrolledCourses.map((course) => {
            const pct = lessonProgress[course.id] ?? 10;
            return (
              <div key={course.id} className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-[var(--primary)]">{course.deptLabel}</span>
                    <Link to={`/courses/${course.id}`} className="block font-extrabold text-base mt-0.5 hover:text-[var(--primary)]">
                      {course.title}
                    </Link>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[var(--bg)]">{pct}٪</span>
                </div>

                <div className="w-full h-2.5 rounded-full bg-[var(--bg)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--primary)] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--muted)]">{course.duration}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateCourseProgress(course.id, pct + 20)}
                      className="px-3 py-1.5 rounded-lg bg-[var(--navy)] text-white font-semibold"
                    >
                      ثبت پیشرفت (+۲۰٪)
                    </button>
                    <Link
                      to={`/courses/${course.id}`}
                      className="px-3 py-1.5 rounded-lg border border-[var(--border)] font-semibold"
                    >
                      ورود به درس
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Cart & Certificates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-lg flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[var(--primary)]" />
              <span>دوره های در انتظار تکمیل ({cartCourses.length})</span>
            </h2>
            {cartCourses.length > 0 && (
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="text-xs font-bold text-[var(--primary)] hover:underline"
              >
                باز کردن سبد
              </button>
            )}
          </div>
          {cartCourses.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">دوره ای در سبد خرید شما منتظر تسویه نیست.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {cartCourses.map((c) => (
                <li key={c.id} className="p-3 rounded-xl bg-[var(--bg)] flex justify-between">
                  <span className="font-bold">{c.title}</span>
                  <span className="text-[var(--primary)] font-bold">{c.price}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
          <h2 className="font-extrabold text-lg flex items-center gap-2">
            <Award className="w-5 h-5 text-[var(--primary)]" />
            <span>گواهینامه های نمونه قابل استعلام</span>
          </h2>
          <div className="space-y-2 text-xs">
            {SAMPLE_CERTIFICATES.slice(0, 2).map((cert) => (
              <div key={cert.code} className="p-3 rounded-xl bg-[var(--bg)] flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold">{cert.courseTitle}</div>
                  <div className="text-[var(--muted)] font-mono mt-0.5">{cert.code}</div>
                </div>
                <span className="inline-flex items-center gap-1 text-[var(--success)] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {cert.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
