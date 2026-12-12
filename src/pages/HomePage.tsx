import { ArrowLeft, Award, BookOpen, Building2, CheckCircle2, Compass, PlayCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext';
import { COURSES, DEPARTMENTS, LEARNING_STEPS } from '../data/academyData';

export function HomePage() {
  const { addToCart } = useAcademy();
  const featured = COURSES.slice(0, 3);

  return (
    <div className="space-y-20">
      {/* Navy Hero Section with Custom Graphic */}
      <section className="bg-[var(--navy)] text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--primary)] tracking-wide">
              <span>بازوی آموزش اکوسیستم پلاسما</span>
              <span>•</span>
              <span className="text-slate-300 font-mono">Plusma Academy</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[48px] font-extrabold leading-[1.2]">
              آموزشی که مستقیم به{' '}
              <span className="text-[var(--primary)]">کار واقعی</span> وصل می شود
            </h1>

            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
              دوره های مهارتی فنی و مهندسی، مالی و مالیاتی و ابزارهای دیجیتال؛ با تمرین روی پرونده واقعی، سنجش عملی و اتصال به پروژه های صنعت.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-sm shadow-lg shadow-black/20 transition"
              >
                <span>مشاهده کاتالوگ دوره ها</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <Link
                to="/paths"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-white/25 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm transition"
              >
                <Compass className="w-4 h-4 text-[var(--primary)]" />
                <span>آزمون انتخاب مسیر یادگیری</span>
              </Link>
            </div>

            <div className="pt-4 grid grid-cols-3 gap-4 max-w-lg border-t border-white/10 text-xs">
              <div>
                <div className="text-xl font-extrabold text-[var(--primary)]">۳</div>
                <div className="text-slate-300 mt-0.5">دپارتمان تخصصی</div>
              </div>
              <div>
                <div className="text-xl font-extrabold text-white">۶+</div>
                <div className="text-slate-300 mt-0.5">دوره مهارت محور</div>
              </div>
              <div>
                <div className="text-xl font-extrabold text-[var(--primary)]">۱۰۰٪</div>
                <div className="text-slate-300 mt-0.5">تمرین روی پروژه واقعی</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl overflow-hidden border border-white/15 shadow-2xl bg-[var(--navy-deep)]">
              <img
                src="/img/hero-academy.jpg"
                alt="گرافیک تخصصی پلاسما آکادمی — مهندسی و مالی ساخت و ساز"
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3 Visual Department Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-[var(--primary)]">دپارتمان های تخصصی</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">مسیر تخصصی خود را انتخاب کنید</h2>
          </div>
          <Link to="/paths" className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--primary)] hover:underline">
            <span>مشاهده نقشه مسیرهای یادگیری</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEPARTMENTS.map((dept) => (
            <Link
              key={dept.id}
              to={`/courses?dept=${dept.id}`}
              className="group rounded-2xl overflow-hidden bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] shadow-xs hover:shadow-lg transition flex flex-col"
            >
              <div className="h-44 overflow-hidden bg-[var(--bg)]">
                <img
                  src={dept.bannerImg}
                  alt={dept.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="font-extrabold text-lg group-hover:text-[var(--primary)] transition">{dept.title}</h3>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">{dept.desc}</p>
                </div>
                <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs font-bold text-[var(--primary)]">
                  <span>مشاهده دوره های دپارتمان</span>
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Courses (Spacious 3-card showcase) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-[var(--primary)]">دوره های منتخب</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">دوره های فعال و در حال ثبت نام</h2>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--navy)] text-white text-xs font-bold hover:opacity-90 transition"
          >
            <span>همه دوره ها و مقایسه</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featured.map((course) => (
            <article
              key={course.id}
              className="rounded-2xl bg-[var(--card)] border border-[var(--border)] overflow-hidden flex flex-col justify-between hover:shadow-lg transition"
            >
              <div>
                <div className="relative h-40 overflow-hidden">
                  <img src={course.bannerImg} alt={course.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--navy)]/85 via-transparent to-transparent" />
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-[var(--primary)] text-white text-[11px] font-bold">
                    {course.deptLabel}
                  </span>
                  <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-black/50 text-white text-[11px]">
                    {course.format}
                  </span>
                </div>

                <div className="p-6 space-y-3">
                  <Link to={`/courses/${course.id}`} className="block font-extrabold text-lg hover:text-[var(--primary)] transition">
                    {course.title}
                  </Link>
                  <p className="text-xs text-[var(--muted)] leading-relaxed line-clamp-2">{course.desc}</p>
                  <div className="text-xs text-[var(--muted)] pt-1">
                    مدت: <strong className="text-[var(--fg)]">{course.duration}</strong>
                  </div>
                </div>
              </div>

              <div className="px-6 pb-6 pt-4 border-t border-[var(--border)] flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] text-[var(--muted)]">شهریه شفاف</div>
                  <div className="font-extrabold text-sm text-[var(--primary)]">{course.price}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/courses/${course.id}`}
                    className="px-3 py-2 rounded-xl border border-[var(--border)] text-xs font-semibold hover:border-[var(--primary)] transition"
                  >
                    جزئیات
                  </Link>
                  <button
                    type="button"
                    onClick={() => addToCart(course.id)}
                    className="px-3.5 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold transition"
                  >
                    ثبت نام
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Clean 5-Step Learning Methodology */}
      <section className="bg-[var(--navy)] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-[var(--primary)]">متدولوژی ۵ مرحله ای آکادمی</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">از ارزیابی نیاز تا اتصال به کار</h2>
            </div>
            <Link to="/paths" className="text-xs font-bold text-[var(--primary)] hover:underline">
              شروع آزمون تعیین سطح ←
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {LEARNING_STEPS.map((item) => (
              <div key={item.step} className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
                <div className="w-8 h-8 rounded-lg bg-[var(--primary)] text-white font-extrabold text-sm flex items-center justify-center">
                  {item.step}
                </div>
                <h3 className="font-bold text-sm">{item.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Feature Portals (Free Lessons, Corporate, Certificate Verification) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/free-lessons"
          className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition space-y-3"
        >
          <PlayCircle className="w-8 h-8 text-[var(--primary)]" />
          <h3 className="font-extrabold text-lg">آموزش رایگان و تمرین تعاملی</h3>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            پیش از ثبت نام، نمونه درس های واقعی مالیاتی، اکسل و کنترل کیفیت را رایگان تمرین کنید.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)]">
            ورود به آموزش رایگان <ArrowLeft className="w-3.5 h-3.5" />
          </span>
        </Link>

        <Link
          to="/corporate"
          className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition space-y-3"
        >
          <Building2 className="w-8 h-8 text-[var(--primary)]" />
          <h3 className="font-extrabold text-lg">آموزش اختصاصی سازمان ها</h3>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            نیازسنجی تیم فنی و مالی شرکت شما و طراحی دوره اختصاصی متصل به عارضه یابی کلینیک پلاسما.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)]">
            ثبت درخواست سازمانی <ArrowLeft className="w-3.5 h-3.5" />
          </span>
        </Link>

        <Link
          to="/verify"
          className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition space-y-3"
        >
          <Award className="w-8 h-8 text-[var(--primary)]" />
          <h3 className="font-extrabold text-lg">استعلام و تایید گواهینامه</h3>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            کارفرمایان و دانش پژوهان می توانند اعتبار گواهینامه های صادرشده را با کد یکتا بررسی کنند.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)]">
            استعلام کد گواهی <ArrowLeft className="w-3.5 h-3.5" />
          </span>
        </Link>
      </section>

      {/* Clean Bottom Assurance Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="p-6 sm:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--primary)]">
              <BookOpen className="w-4 h-4" />
              <span>آماده شروع یادگیری هستید؟</span>
            </div>
            <h3 className="font-extrabold text-xl">تقویم دوره های پیش رو و سبد ثبت نام با کد تخفیف</h3>
            <div className="flex flex-wrap gap-4 text-xs text-[var(--muted)] pt-1">
              <span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)]" /> پشتیبانی آموزشی</span>
              <span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)]" /> کد تخفیف آشنایی PLUSMA15</span>
              <span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)]" /> حضوری اصفهان و آنلاین سراسری</span>
            </div>
          </div>
          <Link
            to="/calendar"
            className="shrink-0 px-6 py-3 rounded-xl bg-[var(--navy)] text-white text-sm font-bold hover:opacity-90 transition"
          >
            مشاهده تقویم آموزشی
          </Link>
        </div>
      </section>
    </div>
  );
}
