import { ArrowLeft, Award, BookOpen, Building2, Compass, GraduationCap, Headphones, PlaySquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MotionCard, Reveal } from '../components/MotionPrimitives';
import { useAcademy } from '../context/AcademyContext';
import { DEPARTMENTS, LEARNING_STEPS } from '../data/academyData';

export function HomePage() {
  const { publishedCourses, addToCart, siteSettings } = useAcademy();
  const featured = publishedCourses.slice(0, 3);

  return (
    <div className="space-y-20">
      {/* Navy Hero Section with Custom Graphic */}
      <section className="bg-[var(--navy)] text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <Reveal className="lg:col-span-7 space-y-6">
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
              دوره های برخط، بسته های آفلاین ویدئویی، پادکست های تخصصی و تمرین روی پرونده واقعی؛ از یادگیری تا اتصال به پروژه های صنعت.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-sm shadow-lg shadow-black/20 transition"
              >
                <span>مشاهده دوره ها و ویدئوها</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <Link
                to="/paths"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-white/25 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm transition"
              >
                <Compass className="w-4 h-4 text-[var(--primary)]" />
                <span>آزمون انتخاب مسیر</span>
              </Link>
              <a
                href={siteSettings.aparatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-xl bg-[#ED145B]/20 border border-[#ED145B]/40 text-white text-xs font-bold hover:bg-[#ED145B]/35 transition"
              >
                <PlaySquare className="w-4 h-4 text-[#FF4B82]" />
                <span>آپارات آکادمی</span>
              </a>
            </div>

            <div className="pt-4 grid grid-cols-3 gap-4 max-w-lg border-t border-white/10 text-xs">
              <div>
                <div className="text-xl font-extrabold text-[var(--primary)]">۳</div>
                <div className="text-slate-300 mt-0.5">دپارتمان تخصصی</div>
              </div>
              <div>
                <div className="text-xl font-extrabold text-white">{publishedCourses.length}+</div>
                <div className="text-slate-300 mt-0.5">دوره برخط و ویدئویی</div>
              </div>
              <div>
                <div className="text-xl font-extrabold text-[var(--primary)]">۱۰۰٪</div>
                <div className="text-slate-300 mt-0.5">تمرین روی پروژه واقعی</div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-5">
            <div className="rounded-3xl overflow-hidden border border-white/15 shadow-2xl bg-[var(--navy-deep)]">
              <img
                src="/img/hero-academy.jpg"
                alt="گرافیک تخصصی پلاسما آکادمی — مهندسی و مالی ساخت و ساز"
                className="w-full h-auto object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3 Visual Department Cards */}
      <Reveal>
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
              <MotionCard key={dept.id} className="h-full">
                <Link
                  to={`/courses?dept=${dept.id}`}
                  className="group h-full rounded-2xl overflow-hidden bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] shadow-xs hover:shadow-lg transition flex flex-col"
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
              </MotionCard>
            ))}
          </div>
        </section>
      </Reveal>

      {/* Featured Courses */}
      <Reveal>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-[var(--primary)]">فروشگاه دوره های برخط و آفلاین</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">دوره های منتخب و پرفروش</h2>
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
              <MotionCard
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
                    <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-black/55 text-white text-[11px]">
                      {course.deliveryType}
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
              </MotionCard>
            ))}
          </div>
        </section>
      </Reveal>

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
            {LEARNING_STEPS.map((item, idx) => (
              <Reveal key={item.step} delay={idx * 0.05}>
                <div className="p-5 h-full rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[var(--primary)] text-white font-extrabold text-sm flex items-center justify-center">
                    {item.step}
                  </div>
                  <h3 className="font-bold text-sm">{item.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Portals: Media/Podcast, Articles, Instructor Studio, Corporate, Verify */}
      <Reveal>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <MotionCard>
            <Link
              to="/media"
              className="block h-full p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition space-y-3"
            >
              <Headphones className="w-8 h-8 text-[var(--primary)]" />
              <h3 className="font-extrabold text-lg">پادکست و ویدئوهای آموزشی</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                پخش کننده اختصاصی پادکست های تخصصی و آرشیو ویدئوهای میکروکلاس متصل به آپارات.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)]">
                ورود به رسانه آکادمی <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </Link>
          </MotionCard>

          <MotionCard>
            <Link
              to="/instructor-portal"
              className="block h-full p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition space-y-3"
            >
              <GraduationCap className="w-8 h-8 text-[var(--primary)]" />
              <h3 className="font-extrabold text-lg">پنل اساتید و فروش دوره</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                اساتید و متخصصان می توانند دوره های برخط یا آفلاین ویدئویی خود را بارگذاری و عرضه کنند.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)]">
                ورود به پورتال اساتید <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </Link>
          </MotionCard>

          <MotionCard>
            <Link
              to="/articles"
              className="block h-full p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition space-y-3"
            >
              <BookOpen className="w-8 h-8 text-[var(--primary)]" />
              <h3 className="font-extrabold text-lg">مقالات و دانشنامه تخصصی</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                راهنماهای کاربردی کنترل کیفیت، مالیات پیمانکاری، سامانه مودیان و اکسل مدیریتی.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)]">
                مطالعه مقالات <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </Link>
          </MotionCard>

          <MotionCard>
            <Link
              to="/corporate"
              className="block h-full p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition space-y-3"
            >
              <Building2 className="w-8 h-8 text-[var(--primary)]" />
              <h3 className="font-extrabold text-lg">آموزش اختصاصی سازمان ها</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                نیازسنجی تیم فنی و مالی شرکت شما و طراحی دوره اختصاصی متصل به کلینیک پلاسما.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)]">
                ثبت درخواست سازمانی <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </Link>
          </MotionCard>

          <MotionCard>
            <Link
              to="/verify"
              className="block h-full p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition space-y-3"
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
          </MotionCard>

          <MotionCard>
            <Link
              to="/admin"
              className="block h-full p-6 rounded-2xl bg-[var(--navy)] text-white border border-[var(--navy)] hover:border-[var(--primary)] transition space-y-3"
            >
              <PlaySquare className="w-8 h-8 text-[var(--primary)]" />
              <h3 className="font-extrabold text-lg">پنل مدیریت کامل سایت (CMS)</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                بارگذاری تصاویر، صوت و فیلم، انتشار مقالات و دوره ها، تایید اساتید و مدیریت کامل تنظیمات.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)]">
                ورود به پنل مدیریت <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </Link>
          </MotionCard>
        </section>
      </Reveal>
    </div>
  );
}
