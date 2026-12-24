import {
  ArrowLeft,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Compass,
  FileText,
  GraduationCap,
  Headphones,
  MapPin,
  PlaySquare,
  Search,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Academy3DScene } from '../components/Academy3DScene';
import { MotionCard, Reveal } from '../components/MotionPrimitives';
import { useAcademy } from '../context/AcademyContext';
import { DEPARTMENTS, LEARNING_STEPS } from '../data/academyData';
import { usePageMeta } from '../lib/seo';

export function HomePage() {
  const { publishedCourses, addToCart, siteSettings, jobs } = useAcademy();
  const navigate = useNavigate();

  const [searchScope, setSearchScope] = useState<'courses' | 'jobs' | 'paths'>('courses');
  const [searchQuery, setSearchQuery] = useState('');

  usePageMeta({
    title: 'پلاسما آکادمی | از یادگیری تا کار — آموزش تخصصی، رزومه و فرصت های شغلی',
    description:
      'پلاسما آکادمی (Plusma Academy): پلتفرم یکپارچه آموزش مهارت محور، ارزیابی شایستگی، رزومه سازی، فرصت های شغلی و تامین نیروی متخصص در اکوسیستم پلاسما.',
    path: '/',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'EducationalOrganization',
      name: 'پلاسما آکادمی (Plusma Academy)',
      url: 'https://academy.plusmaco.ir/',
      parentOrganization: { '@type': 'Organization', name: 'Plusma', url: 'https://plusmaco.ir/' },
    },
  });

  const handleSmartSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    const qs = q ? `?q=${encodeURIComponent(q)}` : '';
    if (searchScope === 'jobs') navigate(`/jobs${qs}`);
    else if (searchScope === 'paths') navigate(`/paths${qs}`);
    else navigate(`/courses${qs}`);
  };

  const featured = publishedCourses.slice(0, 3);
  const featuredJobs = jobs.slice(0, 3);

  return (
    <div className="space-y-20">
      {/* Luxury Navy + Jade + Gold Hero with 3D Scene */}
      <section className="bg-[var(--navy)] text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <Reveal className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--gold)] tracking-wide">
              <span>پلاسما آکادمی • Plusma Academy</span>
              <span>•</span>
              <span className="text-slate-200">از یادگیری تا کار</span>
            </div>

            <h1 className="text-[length:var(--pm-text-hero)] font-extrabold leading-[var(--pm-lh-hero)]">
              مهارت حرفه‌ای،{' '}
              <span className="text-[var(--gold)]">برای کار واقعی</span>
            </h1>

            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
              مسیر یادگیری متناسب با هدف شغلی خود را پیدا کنید؛ با تمرین کاربردی، سنجش مهارت و شناخت فرصت‌های کاری پیش بروید.
            </p>

            {/* 3 Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-sm shadow-lg shadow-black/20 transition"
              >
                <span>انتخاب دوره و مسیر یادگیری</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <Link
                to="/jobs"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[var(--gold)]/60 text-[var(--gold)] hover:bg-[var(--gold)]/10 font-bold text-sm transition"
              >
                <Briefcase className="w-4 h-4" />
                <span>فرصت‌های شغلی</span>
              </Link>
              <Link
                to="/corporate"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-white/25 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm transition"
              >
                <span>آموزش و جذب سازمانی</span>
              </Link>
            </div>
            <p className="text-[11px] text-slate-300/90">
              آموزش به‌تنهایی تضمین استخدام نیست؛ مسیر ارزیابی و معرفی را شفاف می‌کنیم.
            </p>

            {/* Smart Search Bar */}
            <form
              onSubmit={handleSmartSearch}
              className="p-2 rounded-2xl bg-white/10 border border-white/15 flex flex-col sm:flex-row gap-2 max-w-2xl"
            >
              <select
                value={searchScope}
                onChange={(e) => setSearchScope(e.target.value as 'courses' | 'jobs' | 'paths')}
                className="px-3 py-2.5 rounded-xl bg-[var(--navy-deep)] text-white text-xs font-semibold border border-white/15"
              >
                <option value="courses">دوره آموزشی و مهارت</option>
                <option value="jobs">فرصت شغلی</option>
                <option value="paths">مسیر یادگیری</option>
              </select>
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="جست وجوی مهارت، دوره یا عنوان شغلی..."
                  className="w-full pr-9 pl-3 py-2.5 rounded-xl bg-white text-[var(--navy)] text-xs font-medium"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold transition"
              >
                جست وجو
              </button>
            </form>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-5">
            <Academy3DScene />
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
                      loading="lazy"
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
              <span className="text-xs font-bold text-[var(--primary)]">دوره های برخط، دوره ضبط‌شده (پنل آنلاین) و حضوری</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">دوره های منتخب آکادمی</h2>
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
                    <img src={course.bannerImg} alt={course.title} loading="lazy" className="w-full h-full object-cover" />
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

      {/* From Learning to Career — Featured Jobs */}
      <Reveal>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-[var(--gold-text)]">مرکز توسعه شغلی پلاسما</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">فرصت های شغلی فعال و مرتبط</h2>
            </div>
            <div className="flex gap-2">
              <Link to="/career/resume" className="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--card)] text-xs font-bold hover:border-[var(--primary)]">
                رزومه ساز فارسی
              </Link>
              <Link to="/jobs" className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-bold">
                همه فرصت های شغلی
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredJobs.map((job) => (
              <MotionCard key={job.id} className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-2.5 py-0.5 rounded bg-[var(--primary)]/10 text-[var(--primary)] font-bold">
                      {job.collaborationType}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[var(--muted)]">
                      <MapPin className="w-3.5 h-3.5" />
                      {job.city}
                    </span>
                  </div>
                  <Link to={`/jobs/${job.id}`} className="block font-extrabold text-base hover:text-[var(--primary)]">
                    {job.title}
                  </Link>
                  <div className="text-xs text-[var(--muted)]">{job.company}</div>
                  <p className="text-xs text-[var(--muted)] line-clamp-2">{job.desc}</p>
                </div>
                <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs">
                  <span className="text-[var(--muted)]">{job.level}</span>
                  <Link to={`/jobs/${job.id}`} className="font-bold text-[var(--primary)] hover:underline">
                    ارسال رزومه ←
                  </Link>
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
              <span className="text-xs font-bold text-[var(--gold)]">از آموزش تا اشتغال</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">چرخه ۵ مرحله ای توسعه شایستگی</h2>
            </div>
            <Link to="/paths" className="text-xs font-bold text-[var(--gold)] hover:underline">
              شروع آزمون تعیین سطح ←
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {LEARNING_STEPS.map((item, idx) => (
              <Reveal key={item.step} delay={idx * 0.05}>
                <div className="p-5 h-full rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[var(--primary)] text-[var(--gold)] font-extrabold text-sm flex items-center justify-center">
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

      {/* Feature Portals (Preserving all existing features + Career & Employers) */}
      <Reveal>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <MotionCard>
            <Link to="/media" className="block h-full p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition space-y-3">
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
            <Link to="/employers" className="block h-full p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition space-y-3">
              <Briefcase className="w-8 h-8 text-[var(--primary)]" />
              <h3 className="font-extrabold text-lg">خدمات کارفرمایان و جذب (ATS)</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                ثبت درخواست نیروی انسانی، ارزیابی شایستگی متقاضیان و برنامه آموزش بدو ورود.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)]">
                ثبت درخواست نیرو <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </Link>
          </MotionCard>

          <MotionCard>
            <Link to="/career/resume" className="block h-full p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition space-y-3">
              <FileText className="w-8 h-8 text-[var(--primary)]" />
              <h3 className="font-extrabold text-lg">رزومه ساز استاندارد فارسی</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                ساخت رزومه سازگار با ATS، پیوست خودکار گواهینامه های معتبر و خروجی PDF.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)]">
                ساخت رزومه <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </Link>
          </MotionCard>

          <MotionCard>
            <Link to="/instructor-portal" className="block h-full p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition space-y-3">
              <GraduationCap className="w-8 h-8 text-[var(--primary)]" />
              <h3 className="font-extrabold text-lg">پنل اساتید و فروش دوره</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                اساتید و متخصصان می توانند دوره های برخط یا دوره ضبط‌شده (پنل آنلاین) خود را بارگذاری و عرضه کنند.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)]">
                ورود به پورتال اساتید <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </Link>
          </MotionCard>

          <MotionCard>
            <Link to="/articles" className="block h-full p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition space-y-3">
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
            <Link to="/corporate" className="block h-full p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition space-y-3">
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
        </section>
      </Reveal>

      {/* Bottom Quick Bar: Aparat + Verify + Calendar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <Link to="/verify" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--bg)] font-bold hover:text-[var(--primary)]">
              <Award className="w-4 h-4 text-[var(--gold)]" />
              <span>استعلام گواهینامه</span>
            </Link>
            <Link to="/calendar" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--bg)] font-bold hover:text-[var(--primary)]">
              <Compass className="w-4 h-4 text-[var(--primary)]" />
              <span>تقویم آموزشی</span>
            </Link>
            <a
              href={siteSettings.aparatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#ED145B]/10 text-[#ED145B] font-bold"
            >
              <PlaySquare className="w-4 h-4" />
              <span>کانال آپارات پلاسما آکادمی</span>
            </a>
          </div>
          <Link to="/free-lessons" className="text-xs font-bold text-[var(--primary)] hover:underline">
            شروع تمرین های رایگان ←
          </Link>
        </div>
      </section>
    </div>
  );
}
