import {
  BarChart3,
  BookOpen,
  CalendarPlus,
  CheckCircle2,
  Clock,
  DollarSign,
  Download,
  FlaskConical,
  GraduationCap,
  Layers,
  Paperclip,
  PlusCircle,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  Users,
  Video,
} from 'lucide-react';
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AuthGate } from '../components/AuthGate';
import { Reveal, Tilt3DCard } from '../components/MotionPrimitives';
import { useAcademy } from '../context/AcademyContext';
import { type Course, type DepartmentId } from '../data/academyData';
import { apiFetch, getAuthToken } from '../lib/api';
import { usePageMeta } from '../lib/seo';

const INSTRUCTOR_BENEFITS = [
  {
    icon: Video,
    title: 'انتشار دوره برخط و دوره ضبط‌شده',
    desc: 'زیرساخت اختصاصی میزبانی ویدئو، جلسات زنده و فایل‌های تمرینی کارگاهی بدون دغدغه فنی.',
  },
  {
    icon: Users,
    title: 'دسترسی به جامعه مهندسان و مدیران مالی',
    desc: 'معرفی دوره‌های شما به مخاطبان هدفمند اکوسیستم پلاسما، شرکت‌های پیمانکاری و کارآموزان فعال.',
  },
  {
    icon: BarChart3,
    title: 'داشبورد شفاف فروش و تسویه',
    desc: 'مشاهده لحظه‌ای تعداد ثبت‌نامی‌ها، پیشرفت کارآموزان و گزارش مالی شفاف برای هر دوره.',
  },
  {
    icon: GraduationCap,
    title: 'صدور گواهینامه معتبر به نام مدرس',
    desc: 'گواهی پایان دوره قابل استعلام با کد رهگیری رسمی پلاسما آکادمی و نام شما.',
  },
] as const;

export function InstructorPortalPage() {
  const { user } = useAcademy();
  const isAuthorized = user && (user.role === 'instructor' || user.role === 'admin');

  usePageMeta({
    title: 'پورتال اساتید و مدرسان تخصصی | پلاسما آکادمی',
    description: 'تجربه عملی خود را به دوره های کاربردی تبدیل کنید و در کنار اکوسیستم پلاسما آکادمی به بازار کار آموزش دهید.',
    path: '/instructor-portal',
    noindex: Boolean(isAuthorized),
  });

  if (isAuthorized) {
    return <InstructorPortalContent />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)]">
          <Sparkles className="w-4 h-4" />
          <span>همکاری با پلاسما آکادمی</span>
        </span>
        <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">پورتال اساتید و مدرسان تخصصی</h1>
        <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
          تجربه عملی خود در پروژه‌های ساختمانی، دفتر فنی، مالیات یا اکسل را به دوره‌های کاربردی تبدیل کنید و در کنار اکوسیستم پلاسما به بازار کار آموزش دهید.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {INSTRUCTOR_BENEFITS.map((item) => {
            const Icon = item.icon;
            return (
              <Tilt3DCard key={item.title}>
                <div className="h-full p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-sm space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="font-extrabold text-base">{item.title}</h2>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">{item.desc}</p>
                </div>
              </Tilt3DCard>
            );
          })}
        </div>

        <div className="lg:col-span-5">
          <AuthGate
            requiredRoles={['instructor', 'admin']}
            title="ورود به پورتال اساتید"
            subtitle="برای بارگذاری دوره و مدیریت کلاس‌ها وارد حساب مدرس خود شوید یا ثبت‌نام کنید."
            allowRegister
            defaultRegisterRole="instructor"
          >
            {() => <InstructorPortalContent />}
          </AuthGate>
        </div>
      </div>
    </div>
  );
}

function InstructorPortalContent() {
  const { courses, addCourse, submitCourseForReview, uploadMediaFile, user } = useAcademy();

  const [instructorName, setInstructorName] = useState(user?.name || '');
  const [title, setTitle] = useState('');
  const [dept, setDept] = useState<Exclude<DepartmentId, 'all'>>('engineering');
  const [deliveryType, setDeliveryType] = useState<'برخط' | 'دوره ضبط‌شده'>('دوره ضبط‌شده');
  const [duration, setDuration] = useState('۲۰ ساعت ویدئو HD');
  const [priceNum, setPriceNum] = useState('9500000');
  const [desc, setDesc] = useState('');
  const [syllabusText, setSyllabusText] = useState('فصل اول: مفاهیم پایه و استانداردها\nفصل دوم: تمرین عملی و پروژه واقعی');
  const [previewVideoUrl, setPreviewVideoUrl] = useState('');
  const [coverPreview, setCoverPreview] = useState('/img/dept-engineering.jpg');
  const [submittedMsg, setSubmittedMsg] = useState('');
  // Phase 22: the shared `courses` from context comes from /api/bootstrap,
  // which (correctly, for the public catalog) only ever returns published
  // courses -- a draft/submitted/rejected course never appears there, even
  // for its own owner. Review status needs the real, ownership-aware
  // /api/instructor/courses endpoint instead (the same one
  // LessonVideoManager/LabExerciseManager already use).
  const [myOwnCourses, setMyOwnCourses] = useState<Course[]>([]);
  useEffect(() => {
    if (!user) return;
    apiFetch<{ courses: Course[] }>('/api/instructor/courses')
      .then((res) => setMyOwnCourses(res.courses.filter((c) => c.ownerId === user.id)))
      .catch(() => {});
  }, [user, submittedMsg]);

  const deptLabelMap: Record<Exclude<DepartmentId, 'all'>, string> = {
    engineering: 'فنی و مهندسی',
    finance: 'مالی و حسابداری',
    general: 'عمومی و دیجیتال',
  };

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const asset = await uploadMediaFile(file);
      setCoverPreview(asset.url);
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !instructorName.trim() || !desc.trim()) return;
    const numericPrice = Math.max(0, Number(priceNum) || 0);
    const chapters = syllabusText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => ({ title: line, topics: ['آموزش گام به گام', 'فایل تمرین و پروژه'] }));

    const newCourse: Course = {
      id: `inst-course-${Date.now()}`,
      title: title.trim(),
      dept,
      deptLabel: deptLabelMap[dept],
      bannerImg: coverPreview,
      format: deliveryType === 'برخط' ? 'آنلاین' : 'دوره ضبط‌شده',
      deliveryType,
      duration: duration.trim() || '۲۰ ساعت',
      sessions: deliveryType === 'برخط' ? '۸ جلسه آنلاین زنده' : '۱۶ ویدئو آموزشی ضبط شده',
      level: 'میانی',
      price: numericPrice === 0 ? 'رایگان' : `${numericPrice.toLocaleString('fa-IR')} تومان`,
      priceNum: numericPrice,
      cert: 'گواهی مهارت پلاسما آکادمی',
      instructorId: 'inst-custom',
      instructorName: instructorName.trim(),
      desc: desc.trim(),
      audience: ['علاقه مندان و شاغلان تخصصی حوزه'],
      syllabus: chapters.length ? chapters : [{ title: 'سرفصل جامع دوره', topics: ['آموزش عملی و پروژه محور'] }],
      sampleLesson: {
        title: `پیش نمایش: ${title.trim()}`,
        summary: 'ارزیابی اولیه مفاهیم این دوره',
        duration: '۵ دقیقه',
        question: 'آیا آماده شروع این دوره مهارت محور هستید؟',
        options: [
          { label: 'بله، با تمرین عملی پیش می روم', correct: true, feedback: 'عالی! می توانید دوره را به سبد اضافه کنید.' },
        ],
      },
      previewVideoUrl: previewVideoUrl.trim() || undefined,
      badge: deliveryType === 'دوره ضبط‌شده' ? 'دوره ضبط‌شده' : 'برخط زنده',
      status: 'pending',
      salesCount: 0,
    };

    await addCourse(newCourse);
    // Phase 22: a brand-new course goes straight into the real review
    // queue, same single-step flow instructors already had -- the
    // draft/resubmit path only matters after an admin rejection.
    await submitCourseForReview(newCourse.id);
    setSubmittedMsg(`دوره «${newCourse.title}» با موفقیت ثبت شد و برای تایید نهایی به پنل مدیریت ارسال گردید.`);
    setTitle('');
    setDesc('');
    setPreviewVideoUrl('');
  };

  // Scoped to this instructor's own courses only -- the instructor-courses
  // endpoint has no way to show another instructor's unpublished review
  // status anyway (by design -- see hasLmsAccess-style ownership checks),
  // so this panel is "my submissions", not a cross-instructor board.
  const pendingCourses = myOwnCourses.filter((c) => c.reviewStatus === 'submitted');
  const myRejectedCourses = myOwnCourses.filter((c) => c.reviewStatus === 'rejected');
  const totalSales = courses.reduce((sum, c) => sum + (c.salesCount || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <Reveal>
        <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <span className="text-xs font-bold text-[var(--primary)]">پورتال مدرسان پلاسما آکادمی</span>
            <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">بارگذاری و فروش دوره‌های برخط و ضبط‌شده با پخش برخط</h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              اساتید و متخصصان می توانند دوره های آنلاین زنده (برخط) یا بسته های ویدئویی ضبط شده (آفلاین) خود را ثبت کرده و پس از تایید آکادمی بفروشند.
            </p>
          </div>
        </div>
      </Reveal>

      {/* Instructor KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[var(--primary)]/15 text-[var(--primary)] flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-[var(--muted)]">دوره های فعال در کاتالوگ</div>
            <div className="text-xl font-extrabold">{courses.filter((c) => c.status !== 'pending').length}</div>
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[var(--navy)]/10 text-[var(--navy)] dark:text-white flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-[var(--muted)]">دوره های در انتظار تایید</div>
            <div className="text-xl font-extrabold">{pendingCourses.length}</div>
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[var(--success)]/15 text-[var(--success)] flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-[var(--muted)]">کل ثبت نام ثبت شده</div>
            <div className="text-xl font-extrabold">{totalSales} دانش پژوه</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Upload / Submit Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 p-6 sm:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-5"
        >
          <div className="flex items-center gap-2 font-extrabold text-lg">
            <PlusCircle className="w-5 h-5 text-[var(--primary)]" />
            <span>ثبت و بارگذاری دوره جدید توسط استاد</span>
          </div>

          {submittedMsg && (
            <div className="p-4 rounded-xl bg-[var(--success)]/10 border border-[var(--success)]/30 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
              <span>{submittedMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">نام و نام خانوادگی استاد</label>
              <input
                type="text"
                value={instructorName}
                onChange={(e) => setInstructorName(e.target.value)}
                placeholder="مثال: مهندس علیرضا محمدی"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">دپارتمان</label>
              <select
                value={dept}
                onChange={(e) => setDept(e.target.value as Exclude<DepartmentId, 'all'>)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
              >
                <option value="engineering">فنی و مهندسی</option>
                <option value="finance">مالی و حسابداری</option>
                <option value="general">عمومی و دیجیتال</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">عنوان دوره</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: آموزش کاربردی Primavera P6 در پروژه های ساختمانی"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">نوع ارائه دوره</label>
              <select
                value={deliveryType}
                onChange={(e) => setDeliveryType(e.target.value as 'برخط' | 'دوره ضبط‌شده')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
              >
                <option value="دوره ضبط‌شده">دوره ضبط‌شده (فروش پکیج)</option>
                <option value="برخط">برخط (کلاس آنلاین زنده)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">مدت زمان کل</label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">قیمت فروش (تومان)</label>
              <input
                type="number"
                value={priceNum}
                onChange={(e) => setPriceNum(e.target.value)}
                dir="ltr"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">توضیح و دستاوردهای دوره</label>
            <textarea
              rows={3}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="کارآموز پس از پایان این دوره چه مهارتی به دست می آورد؟"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">سرفصل ها (هر فصل در یک خط)</label>
            <textarea
              rows={3}
              value={syllabusText}
              onChange={(e) => setSyllabusText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">آپلود تصویر کاور دوره</label>
              <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] text-xs cursor-pointer hover:border-[var(--primary)]">
                <Upload className="w-4 h-4 text-[var(--primary)]" />
                <span>انتخاب تصویر از سیستم</span>
                <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
              </label>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">لینک ویدئوی معرفی / آپارات (اختیاری)</label>
              <input
                type="url"
                value={previewVideoUrl}
                onChange={(e) => setPreviewVideoUrl(e.target.value)}
                placeholder="https://www.aparat.com/..."
                dir="ltr"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-sm transition"
          >
            ثبت دوره برای انتشار و فروش
          </button>
        </form>

        {/* Instructor Submissions & Status */}
        <div className="lg:col-span-5 space-y-5">
          {myRejectedCourses.length > 0 && (
            <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--error)]/40 space-y-4">
              <div className="flex items-center gap-2 font-extrabold text-base text-[var(--error)]">
                <GraduationCap className="w-5 h-5" />
                <span>دوره های نیازمند اصلاح ({myRejectedCourses.length})</span>
              </div>
              <div className="space-y-3">
                {myRejectedCourses.map((c) => (
                  <div key={c.id} className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--error)]/30 space-y-2">
                    <div className="font-bold text-sm">{c.title}</div>
                    {c.rejectionReason && (
                      <div className="text-xs text-[var(--error)]">دلیل رد: {c.rejectionReason}</div>
                    )}
                    <button
                      type="button"
                      onClick={() => submitCourseForReview(c.id)}
                      className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-white text-xs font-bold"
                    >
                      ارسال مجدد برای بررسی
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
            <div className="flex items-center gap-2 font-extrabold text-base">
              <GraduationCap className="w-5 h-5 text-[var(--primary)]" />
              <span>دوره های من در انتظار بررسی ({pendingCourses.length})</span>
            </div>
            {pendingCourses.length === 0 ? (
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                در حال حاضر دوره ای در صف انتظار نیست. پس از ثبت فرم، دوره شما اینجا و در پنل مدیریت برای تایید نمایش داده می شود.
              </p>
            ) : (
              <div className="space-y-3">
                {pendingCourses.map((c) => (
                  <div key={c.id} className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[var(--primary)]">{c.deliveryType}</span>
                      <span className="px-2 py-0.5 rounded bg-[var(--warning)]/15 text-[var(--warning)] font-bold">
                        در انتظار تایید
                      </span>
                    </div>
                    <div className="font-bold text-sm">{c.title}</div>
                    <div className="text-xs text-[var(--muted)]">{c.price}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 rounded-2xl bg-[var(--navy)] text-white space-y-3">
            <div className="flex items-center gap-2 font-bold text-sm">
              <Video className="w-4 h-4 text-[var(--primary)]" />
              <span>مزایای تدریس در پلاسما آکادمی</span>
            </div>
            <ul className="text-xs text-slate-300 space-y-2 leading-relaxed">
              <li>• امکان فروش همزمان دوره های برخط (زنده) و بسته های دوره ضبط‌شده</li>
              <li>• اتصال مستقیم به سبد خرید، کد تخفیف و صدور گواهینامه قابل استعلام</li>
              <li>• معرفی و تبلیغ در تریبون، آپارات و اکوسیستم پلاسما</li>
            </ul>
          </div>
        </div>
      </div>

      {user && (
        <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-extrabold text-sm">فروشگاه عمومی و لینک معرفی من</div>
            <p className="text-xs text-[var(--muted)]">دوره‌ها، بسته‌ها و جلسات منتورینگ شما در یک صفحه عمومی قابل اشتراک‌گذاری.</p>
          </div>
          <Link
            to={`/instructors/${user.id}/store`}
            className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-bold shrink-0"
          >
            مشاهده فروشگاه من
          </Link>
        </div>
      )}

      <LessonVideoManager />
      <LabExerciseManager />
      <ResourceManager />
      <EarningsSection />
      <MentorProfileSection />
      <PackageSubmitSection />
    </div>
  );
}

// Phase 19: real per-lesson video upload, scoped to courses this instructor
// actually owns (GET /api/instructor/courses already filters by ownerId for
// a non-admin). The warning banner is deliberate and literal: there is no
// real DRM behind this, only an access-checked, short-lived streaming link
// -- the admin/instructor-facing copy says exactly that so no one oversells
// the protection to a buyer.
function LessonVideoManager() {
  const { user } = useAcademy();
  const [myCourses, setMyCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState('');
  const [msg, setMsg] = useState('');

  const loadCourses = useCallback(async () => {
    try {
      // GET /api/instructor/courses also returns every OTHER published
      // course (so an instructor can see the live catalog context) -- the
      // upload/delete routes correctly reject a course this user doesn't
      // own, but showing an upload button for someone else's course would
      // be a confusing dead end. Only admin manages every course here.
      const res = await apiFetch<{ courses: Course[] }>('/api/instructor/courses');
      const mine = res.courses.filter((c) => user?.role === 'admin' || c.ownerId === user?.id);
      setMyCourses(mine);
    } catch {
      // ignore -- section simply stays empty
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const handleUpload = async (courseId: string, lessonKey: string, file: File) => {
    setBusyKey(`${courseId}:${lessonKey}`);
    setMsg('');
    try {
      const form = new FormData();
      form.append('file', file);
      await apiFetch(`/api/instructor/courses/${courseId}/lessons/${lessonKey}/video`, {
        method: 'POST',
        body: form,
      });
      setMsg('ویدیوی درس با موفقیت بارگذاری شد.');
      await loadCourses();
    } catch (err) {
      setMsg((err as Error).message || 'خطا در بارگذاری ویدیو.');
    } finally {
      setBusyKey('');
    }
  };

  const handleDelete = async (courseId: string, lessonKey: string) => {
    setBusyKey(`${courseId}:${lessonKey}`);
    try {
      await apiFetch(`/api/instructor/courses/${courseId}/lessons/${lessonKey}/video`, { method: 'DELETE' });
      await loadCourses();
    } finally {
      setBusyKey('');
    }
  };

  if (loading || myCourses.length === 0) return null;

  return (
    <Reveal>
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--card)] border border-[var(--border)] space-y-5">
        <div className="flex items-center gap-2">
          <Video className="w-5 h-5 text-[var(--primary)]" />
          <h2 className="font-extrabold text-lg">مدیریت ویدیوی درس ها</h2>
        </div>
        <p className="text-xs text-[var(--muted)] leading-relaxed">
          برای هر سرفصل یک ویدیوی واقعی بارگذاری کنید. پخش فقط برای دانشجوی واقعا ثبت نام شده از طریق لینک موقت و امن
          انجام می شود، نه لینک عمومی دائمی. توجه: این DRM کامل نیست — فقط از لینک دهی عمومی و دانلود مستقیم جلوگیری
          می کند و در برابر فیلمبرداری از صفحه محافظتی ایجاد نمی کند.
        </p>
        {msg && <div className="text-xs font-bold text-[var(--primary)]">{msg}</div>}
        <div className="space-y-4">
          {myCourses.map((course) => (
            <div key={course.id} className="p-4 rounded-2xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
              <div className="text-sm font-extrabold">{course.title}</div>
              {course.syllabus.map((ch, ci) => (
                <div key={ch.title} className="space-y-1.5">
                  <div className="text-xs font-bold text-[var(--primary)]">{ch.title}</div>
                  {ch.topics.map((topic, ti) => {
                    const key = `${ci}-${ti}`;
                    const has = Boolean(course.lessonVideos?.[key]);
                    const busy = busyKey === `${course.id}:${key}`;
                    return (
                      <div
                        key={key}
                        className="flex flex-wrap items-center justify-between gap-2 text-xs p-2.5 rounded-xl bg-[var(--card)] border border-[var(--border)]"
                      >
                        <span className="flex-1 min-w-[140px]">{topic}</span>
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                            has ? 'bg-[var(--success)]/15 text-[var(--success)]' : 'bg-[var(--warning)]/15 text-[var(--warning)]'
                          }`}
                        >
                          {has ? 'ویدیو موجود' : 'بدون ویدیو'}
                        </span>
                        <label className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] font-bold cursor-pointer">
                          {busy ? '...' : has ? 'جایگزینی' : 'بارگذاری'}
                          <input
                            type="file"
                            accept="video/mp4,video/webm,video/quicktime,.mov,.m4v"
                            className="hidden"
                            disabled={busy}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUpload(course.id, key, file);
                              e.target.value = '';
                            }}
                          />
                        </label>
                        {has && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDelete(course.id, key)}
                            className="px-2.5 py-1.5 rounded-lg text-[var(--error)] font-bold"
                          >
                            حذف
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </Reveal>
  );
}

interface LabSubmission {
  id: string;
  userId: string;
  textAnswer: string;
  hasFile: boolean;
  fileOriginalName: string;
  status: 'pending' | 'reviewed';
  instructorFeedback?: string;
  skillLevel?: number | null;
  submittedAt: string;
}

interface LabExercise {
  id: string;
  courseId: string;
  title: string;
  scenario: string;
  skillIds: string[];
  submissions: LabSubmission[];
}

async function downloadLabFile(submissionId: string, fileName: string) {
  const token = getAuthToken();
  const res = await fetch(`/api/lab-submissions/${submissionId}/file`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) return;
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName || 'file';
  a.click();
  URL.revokeObjectURL(url);
}

// Phase 24: Knowledge Hub / Resource Library -- an instructor can attach a
// real reference file (PDF guide, slide deck, spreadsheet) to any of their
// own courses. Only an admin can publish a standalone (no-course) resource,
// so this manager only ever lets an instructor pick one of their own
// courses -- there is no "no course" option here.
function ResourceManager() {
  const { user } = useAcademy();
  const [myCourses, setMyCourses] = useState<Course[]>([]);
  const [resources, setResources] = useState<
    { id: string; title: string; description: string; category: string; courseId: string | null; courseTitle: string; fileOriginalName: string; createdAt: string }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('راهنما');
  const [courseId, setCourseId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    try {
      const [coursesRes, resourcesRes] = await Promise.all([
        apiFetch<{ courses: Course[] }>('/api/instructor/courses'),
        apiFetch<{ resources: typeof resources }>('/api/instructor/resources'),
      ]);
      const mine = coursesRes.courses.filter((c) => user?.role === 'admin' || c.ownerId === user?.id);
      setMyCourses(mine);
      setResources(resourcesRes.resources);
      if (!courseId && mine[0]) setCourseId(mine[0].id);
    } catch {
      // stays empty
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim() || !courseId) return;
    setBusy(true);
    setMsg('');
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('title', title.trim());
      form.append('description', description.trim());
      form.append('category', category.trim() || 'عمومی');
      form.append('courseId', courseId);
      await apiFetch('/api/instructor/resources', { method: 'POST', body: form });
      setMsg('منبع با موفقیت منتشر شد.');
      setTitle('');
      setDescription('');
      setFile(null);
      await load();
    } catch (err) {
      setMsg((err as Error).message || 'خطا در بارگذاری منبع.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    try {
      await apiFetch(`/api/instructor/resources/${id}`, { method: 'DELETE' });
      await load();
    } finally {
      setBusy(false);
    }
  };

  if (loading || myCourses.length === 0) return null;

  return (
    <Reveal>
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--card)] border border-[var(--border)] space-y-5">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[var(--primary)]" />
          <h2 className="font-extrabold text-lg">کتابخانه منابع دوره‌های من</h2>
        </div>
        <p className="text-xs text-[var(--muted)] leading-relaxed">
          فایل تکمیلی واقعی (راهنما، چک‌لیست، اسلاید) برای یکی از دوره‌های خودتان منتشر کنید. این فایل فقط برای
          کارآموزانی که واقعا در آن دوره دسترسی دارند قابل دانلود است.
        </p>
        {msg && <div className="text-xs font-bold text-[var(--primary)]">{msg}</div>}

        <form onSubmit={handleUpload} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs sm:col-span-2"
          >
            {myCourses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="عنوان منبع"
            required
            className="px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
          />
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="دسته‌بندی (مثلا: چک‌لیست)"
            className="px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="توضیح کوتاه (اختیاری)"
            rows={2}
            className="px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs sm:col-span-2"
          />
          <input
            type="file"
            accept=".pdf,.docx,.xlsx,.pptx,.jpg,.jpeg,.png,.webp"
            onChange={(e: ChangeEvent<HTMLInputElement>) => setFile(e.target.files?.[0] || null)}
            className="text-xs sm:col-span-2"
          />
          <button
            type="submit"
            disabled={busy || !file || !title.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold disabled:opacity-60 sm:col-span-2"
          >
            <Upload className="w-3.5 h-3.5" />
            {busy ? 'در حال انتشار...' : 'انتشار منبع'}
          </button>
        </form>

        {resources.length > 0 && (
          <ul className="space-y-2 pt-2 border-t border-[var(--border)]">
            {resources.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold">{r.title}</div>
                  <div className="text-[10px] text-[var(--muted)]">
                    {r.courseTitle || 'عمومی'} • {r.fileOriginalName}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(r.id)}
                  disabled={busy}
                  className="p-1.5 rounded-lg text-[var(--error)] hover:bg-[var(--error)]/10 shrink-0"
                  title="حذف منبع"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Reveal>
  );
}

// Phase 20: Plusma Lab -- scenario exercises for courses this instructor
// owns, plus the real review queue (feedback + skill level 1-10). A skill
// level is only ever set here, by a human; nothing on this page computes
// one automatically.
function LabExerciseManager() {
  const { user } = useAcademy();
  const [myCourses, setMyCourses] = useState<Course[]>([]);
  const [courseSkills, setCourseSkills] = useState<Record<string, string[]>>({});
  const [skillNames, setSkillNames] = useState<Record<string, string>>({});
  const [exercisesByCourse, setExercisesByCourse] = useState<Record<string, LabExercise[]>>({});
  const [loading, setLoading] = useState(true);
  const [newTitle, setNewTitle] = useState<Record<string, string>>({});
  const [newScenario, setNewScenario] = useState<Record<string, string>>({});
  const [newSkillIds, setNewSkillIds] = useState<Record<string, string[]>>({});
  const [reviewDrafts, setReviewDrafts] = useState<Record<string, { feedback: string; level: string }>>({});
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    try {
      const [coursesRes, graphRes] = await Promise.all([
        apiFetch<{ courses: Course[] }>('/api/instructor/courses'),
        apiFetch<{ skills: { id: string; name: string }[]; courseSkills: Record<string, string[]> }>('/api/skill-graph'),
      ]);
      const mine = coursesRes.courses.filter((c) => user?.role === 'admin' || c.ownerId === user?.id);
      setMyCourses(mine);
      setCourseSkills(graphRes.courseSkills || {});
      setSkillNames(Object.fromEntries((graphRes.skills || []).map((s) => [s.id, s.name])));

      const entries = await Promise.all(
        mine.map(async (c) => {
          const res = await apiFetch<{ exercises: LabExercise[] }>(`/api/instructor/courses/${c.id}/lab-exercises`);
          return [c.id, res.exercises] as const;
        })
      );
      setExercisesByCourse(Object.fromEntries(entries));
    } catch {
      // ignore -- section simply stays empty
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (courseId: string) => {
    const title = (newTitle[courseId] || '').trim();
    const scenario = (newScenario[courseId] || '').trim();
    if (!title || !scenario) return;
    setBusy(`create:${courseId}`);
    setMsg('');
    try {
      await apiFetch(`/api/instructor/courses/${courseId}/lab-exercises`, {
        method: 'POST',
        body: JSON.stringify({ title, scenario, skillIds: newSkillIds[courseId] || [] }),
      });
      setNewTitle((prev) => ({ ...prev, [courseId]: '' }));
      setNewScenario((prev) => ({ ...prev, [courseId]: '' }));
      setNewSkillIds((prev) => ({ ...prev, [courseId]: [] }));
      await load();
    } catch (err) {
      setMsg((err as Error).message || 'ثبت تمرین ناموفق بود.');
    } finally {
      setBusy('');
    }
  };

  const handleDeleteExercise = async (courseId: string, exerciseId: string) => {
    setBusy(`delete:${exerciseId}`);
    setMsg('');
    try {
      await apiFetch(`/api/instructor/courses/${courseId}/lab-exercises/${exerciseId}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setMsg((err as Error).message || 'حذف تمرین ناموفق بود.');
    } finally {
      setBusy('');
    }
  };

  const handleReview = async (submissionId: string) => {
    const draft = reviewDrafts[submissionId];
    const level = Number(draft?.level);
    if (!draft?.feedback?.trim() || !Number.isFinite(level) || level < 1 || level > 10) return;
    setBusy(`review:${submissionId}`);
    setMsg('');
    try {
      await apiFetch(`/api/instructor/lab-submissions/${submissionId}/review`, {
        method: 'PATCH',
        body: JSON.stringify({ feedback: draft.feedback.trim(), skillLevel: level }),
      });
      await load();
    } catch (err) {
      setMsg((err as Error).message || 'ثبت بازخورد ناموفق بود.');
    } finally {
      setBusy('');
    }
  };

  if (loading || myCourses.length === 0) return null;

  return (
    <Reveal>
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--card)] border border-[var(--border)] space-y-5">
        <div className="flex items-center gap-2">
          <FlaskConical className="w-5 h-5 text-[var(--primary)]" />
          <h2 className="font-extrabold text-lg">آزمایشگاه پلاسما — تمرین سناریومحور</h2>
        </div>
        <p className="text-xs text-[var(--muted)] leading-relaxed">
          برای هر دوره یک سناریوی واقعی بسازید. دانشجو پاسخ می‌دهد و شما به‌عنوان مدرس بازخورد واقعی و سطح مهارت
          (۱ تا ۱۰) ثبت می‌کنید — این سطح مستقیماً وارد نمودار مهارت واقعی دانشجو می‌شود، پس فقط پس از بررسی واقعی
          پاسخ ثبت کنید.
        </p>
        {msg && <div className="text-xs font-bold text-[var(--error)]">{msg}</div>}

        <div className="space-y-5">
          {myCourses.map((course) => {
            const skillOptions = (courseSkills[course.id] || []).map((sid) => ({ id: sid, name: skillNames[sid] || sid }));
            const exercises = exercisesByCourse[course.id] || [];
            return (
              <div key={course.id} className="p-4 rounded-2xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
                <div className="text-sm font-extrabold">{course.title}</div>

                {exercises.map((ex) => (
                  <div key={ex.id} className="p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-bold">{ex.title}</div>
                      <button
                        type="button"
                        disabled={busy === `delete:${ex.id}`}
                        onClick={() => handleDeleteExercise(course.id, ex.id)}
                        className="text-[11px] font-bold text-[var(--error)]"
                      >
                        حذف
                      </button>
                    </div>
                    <p className="text-[11px] text-[var(--muted)] whitespace-pre-wrap">{ex.scenario}</p>

                    {ex.submissions.length === 0 && (
                      <div className="text-[11px] text-[var(--muted)]">هنوز پاسخی ثبت نشده است.</div>
                    )}
                    {ex.submissions.map((sub) => (
                      <div key={sub.id} className="p-2.5 rounded-lg bg-[var(--bg)] space-y-1.5 text-[11px]">
                        <div className="flex items-center justify-between">
                          <span className="font-bold">
                            {sub.status === 'reviewed' ? 'بررسی شده' : 'در انتظار بررسی'} •{' '}
                            {new Date(sub.submittedAt).toLocaleDateString('fa-IR')}
                          </span>
                        </div>
                        <p className="whitespace-pre-wrap">{sub.textAnswer}</p>
                        {sub.hasFile && (
                          <button
                            type="button"
                            onClick={() => downloadLabFile(sub.id, sub.fileOriginalName)}
                            className="inline-flex items-center gap-1 text-[var(--primary)] font-bold"
                          >
                            <Paperclip className="w-3 h-3" />
                            <span>{sub.fileOriginalName || 'دانلود فایل پیوست'}</span>
                            <Download className="w-3 h-3" />
                          </button>
                        )}
                        {sub.status === 'reviewed' ? (
                          <div className="pt-1 border-t border-[var(--border)]">
                            <div className="font-bold">بازخورد شما: {sub.instructorFeedback}</div>
                            <div className="font-bold">سطح ثبت‌شده: {sub.skillLevel} از ۱۰</div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <input
                              type="text"
                              placeholder="بازخورد واقعی برای دانشجو"
                              value={reviewDrafts[sub.id]?.feedback || ''}
                              onChange={(e) =>
                                setReviewDrafts((prev) => ({
                                  ...prev,
                                  [sub.id]: { feedback: e.target.value, level: prev[sub.id]?.level || '' },
                                }))
                              }
                              className="flex-1 min-w-[140px] px-2 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)]"
                            />
                            <input
                              type="number"
                              min={1}
                              max={10}
                              step={0.5}
                              placeholder="سطح (۱-۱۰)"
                              value={reviewDrafts[sub.id]?.level || ''}
                              onChange={(e) =>
                                setReviewDrafts((prev) => ({
                                  ...prev,
                                  [sub.id]: { feedback: prev[sub.id]?.feedback || '', level: e.target.value },
                                }))
                              }
                              className="w-20 px-2 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)]"
                            />
                            <button
                              type="button"
                              disabled={busy === `review:${sub.id}`}
                              onClick={() => handleReview(sub.id)}
                              className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-white font-bold"
                            >
                              ثبت بازخورد
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ))}

                <div className="p-3 rounded-xl border border-dashed border-[var(--border)] space-y-2">
                  <div className="text-[11px] font-bold text-[var(--primary)]">افزودن تمرین جدید</div>
                  <input
                    type="text"
                    placeholder="عنوان تمرین"
                    value={newTitle[course.id] || ''}
                    onChange={(e) => setNewTitle((prev) => ({ ...prev, [course.id]: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs"
                  />
                  <textarea
                    placeholder="متن سناریوی واقعی"
                    rows={2}
                    value={newScenario[course.id] || ''}
                    onChange={(e) => setNewScenario((prev) => ({ ...prev, [course.id]: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs resize-y"
                  />
                  {skillOptions.length > 0 && (
                    <div className="flex flex-wrap gap-2 text-[11px]">
                      {skillOptions.map((s) => {
                        const checked = (newSkillIds[course.id] || []).includes(s.id);
                        return (
                          <label key={s.id} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--bg)] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setNewSkillIds((prev) => {
                                  const current = prev[course.id] || [];
                                  return {
                                    ...prev,
                                    [course.id]: e.target.checked ? [...current, s.id] : current.filter((id) => id !== s.id),
                                  };
                                })
                              }
                            />
                            <span>{s.name}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                  <button
                    type="button"
                    disabled={busy === `create:${course.id}`}
                    onClick={() => handleCreate(course.id)}
                    className="px-4 py-2 rounded-lg bg-[var(--primary)] text-white text-xs font-bold"
                  >
                    ثبت تمرین
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Reveal>
  );
}

interface InstructorEarning {
  id: string;
  orderId: string;
  itemType: string;
  itemTitle: string;
  grossAmountToman: number;
  sharePercent: number;
  instructorAmountToman: number;
  source: string;
  settled: boolean;
  voided?: boolean;
  createdAt: string;
}

function formatToman(n: number) {
  return `${n.toLocaleString('fa-IR')} تومان`;
}

// Phase 18: a real, append-only earnings ledger -- no payout API exists for
// any instructor, so "settled" only ever means an admin recorded a manual
// payout outside this system; this section never implies an automatic
// transfer.
function EarningsSection() {
  const [earnings, setEarnings] = useState<InstructorEarning[]>([]);
  const [pendingTotal, setPendingTotal] = useState(0);
  const [settledTotal, setSettledTotal] = useState(0);
  const [sharePercent, setSharePercent] = useState<number | null>(null);

  useEffect(() => {
    apiFetch<{ earnings: InstructorEarning[]; pendingTotal: number; settledTotal: number; sharePercent?: number }>(
      '/api/instructor/earnings'
    ).then((res) => {
      setEarnings(res.earnings || []);
      setPendingTotal(res.pendingTotal || 0);
      setSettledTotal(res.settledTotal || 0);
      setSharePercent(res.sharePercent ?? null);
    });
  }, []);

  const active = earnings.filter((e) => !e.voided);

  return (
    <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="font-extrabold text-base flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-[var(--primary)]" />
          <span>درآمد من از فروش و معرفی</span>
        </h2>
        {sharePercent !== null && (
          <span className="text-[11px] text-[var(--muted)]">سهم شما از هر فروش: {sharePercent}٪</span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-[var(--bg)]">
          <div className="text-[11px] text-[var(--muted)]">در انتظار تسویه</div>
          <div className="text-lg font-extrabold mt-1 text-[var(--warning)]">{formatToman(pendingTotal)}</div>
        </div>
        <div className="p-4 rounded-xl bg-[var(--bg)]">
          <div className="text-[11px] text-[var(--muted)]">تسویه شده</div>
          <div className="text-lg font-extrabold mt-1 text-[var(--success)]">{formatToman(settledTotal)}</div>
        </div>
      </div>
      {active.length === 0 ? (
        <p className="text-xs text-[var(--muted)]">هنوز درآمدی از فروش یا معرفی ثبت نشده است.</p>
      ) : (
        <div className="space-y-2 text-xs">
          {active.slice(0, 8).map((e) => (
            <div key={e.id} className="p-3 rounded-xl bg-[var(--bg)] flex items-center justify-between gap-2">
              <div>
                <div className="font-bold">{e.itemTitle || (e.source === 'referral' ? 'پورسانت معرفی' : 'فروش')}</div>
                <div className="text-[11px] text-[var(--muted)]">
                  {new Date(e.createdAt).toLocaleDateString('fa-IR')} • سهم {e.sharePercent}٪
                </div>
              </div>
              <div className="text-left">
                <div className="font-bold">{formatToman(e.instructorAmountToman)}</div>
                <span className={`text-[11px] font-bold ${e.settled ? 'text-[var(--success)]' : 'text-[var(--warning)]'}`}>
                  {e.settled ? 'تسویه شده' : 'در انتظار'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface MentorProfile {
  instructorId: string;
  instructorName: string;
  bio: string;
  expertiseTags: string[];
  sessionPriceToman: number;
  sessionDurationMin: number;
  active: boolean;
  availabilitySlots: Array<{ id: string; startsAt: string; booked: boolean }>;
}

interface MentorSession {
  id: string;
  studentName: string | null;
  studentPhone: string | null;
  startsAt: string;
  durationMin: number;
  status: 'pending_payment' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

const MENTOR_SESSION_STATUS_LABEL: Record<MentorSession['status'], string> = {
  pending_payment: 'در انتظار پرداخت',
  confirmed: 'تایید شده (پرداخت شده)',
  completed: 'برگزار شده',
  cancelled: 'لغو شده',
};

function formatMentorDateTime(iso: string) {
  try {
    return new Date(iso).toLocaleString('fa-IR', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

function MentorProfileSection() {
  const [profile, setProfile] = useState<MentorProfile | null>(null);
  const [sessions, setSessions] = useState<MentorSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [bio, setBio] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [price, setPrice] = useState('0');
  const [duration, setDuration] = useState('45');
  const [active, setActive] = useState(false);
  const [newSlot, setNewSlot] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const loadProfile = () => {
    apiFetch<{ profile: MentorProfile | null }>('/api/instructor/mentor-profile').then((res) => {
      if (res.profile) {
        setProfile(res.profile);
        setBio(res.profile.bio);
        setTagsText((res.profile.expertiseTags || []).join('، '));
        setPrice(String(res.profile.sessionPriceToman));
        setDuration(String(res.profile.sessionDurationMin));
        setActive(res.profile.active);
      }
      setLoading(false);
    });
  };

  const loadSessions = () => {
    apiFetch<{ sessions: MentorSession[] }>('/api/instructor/mentor-sessions').then((res) => {
      setSessions(res.sessions || []);
    });
  };

  useEffect(() => {
    loadProfile();
    loadSessions();
  }, []);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!bio.trim()) return;
    const expertiseTags = tagsText
      .split(/[،,]/)
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 10);
    const res = await apiFetch<{ profile: MentorProfile }>('/api/instructor/mentor-profile', {
      method: 'PUT',
      body: JSON.stringify({
        bio: bio.trim(),
        expertiseTags,
        sessionPriceToman: Number(price) || 0,
        sessionDurationMin: Number(duration) || 45,
        active,
      }),
    });
    setProfile(res.profile);
    setSavedMsg('پروفایل منتورینگ ذخیره شد.');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleAddSlot = async (e: FormEvent) => {
    e.preventDefault();
    if (!newSlot) return;
    await apiFetch('/api/instructor/mentor-profile/slots', {
      method: 'POST',
      body: JSON.stringify({ startsAt: new Date(newSlot).toISOString() }),
    });
    setNewSlot('');
    loadProfile();
  };

  const handleDeleteSlot = async (slotId: string) => {
    await apiFetch(`/api/instructor/mentor-profile/slots/${slotId}`, { method: 'DELETE' });
    loadProfile();
  };

  const handleCompleteSession = async (sessionId: string) => {
    await apiFetch(`/api/instructor/mentor-sessions/${sessionId}/complete`, { method: 'PATCH' });
    loadSessions();
  };

  if (loading) return null;

  const openSlots = (profile?.availabilitySlots || []).filter((s) => !s.booked);

  return (
    <Reveal>
      <div className="p-6 sm:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-6">
        <div className="flex items-center gap-2 font-extrabold text-lg">
          <UserCheck className="w-5 h-5 text-[var(--primary)]" />
          <span>بازار منتورها — جلسات مشاوره فردی پرداختی</span>
        </div>
        <p className="text-xs text-[var(--muted)] leading-relaxed -mt-4">
          با تکمیل این پروفایل و افزودن بازه‌های زمانی آزاد، در «بازار منتورها» قابل رزرو خواهید بود. پرداخت از همان درگاه
          پرداخت دوره‌ها انجام می‌شود.
        </p>

        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold mb-1">معرفی کوتاه برای دانش‌پژوهان</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="مثال: ۸ سال سابقه اجرای پروژه و تدریس کنترل پروژه، آماده پاسخ به سوالات شما درباره مسیر شغلی و پروژه‌های واقعی."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold mb-1">تگ‌های تخصص (با ، جدا کنید)</label>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="کنترل پروژه، پریماورا، تحلیل ریسک"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">قیمت هر جلسه (تومان)</label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              dir="ltr"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">مدت هر جلسه (دقیقه)</label>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              dir="ltr"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
            />
          </div>
          <label className="sm:col-span-2 flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
            نمایش پروفایل من در بازار منتورها (فعال)
          </label>
          {savedMsg && (
            <div className="sm:col-span-2 p-3 rounded-xl bg-[var(--success)]/10 border border-[var(--success)]/30 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
              <span>{savedMsg}</span>
            </div>
          )}
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-sm transition"
            >
              ذخیره پروفایل منتورینگ
            </button>
          </div>
        </form>

        {profile && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-[var(--border)]">
            <div className="space-y-3">
              <div className="font-bold text-sm flex items-center gap-1.5">
                <CalendarPlus className="w-4 h-4 text-[var(--primary)]" />
                افزودن بازه زمانی آزاد
              </div>
              <form onSubmit={handleAddSlot} className="flex items-center gap-2">
                <input
                  type="datetime-local"
                  value={newSlot}
                  onChange={(e) => setNewSlot(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
                  required
                />
                <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-bold shrink-0">
                  افزودن
                </button>
              </form>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {openSlots.length === 0 ? (
                  <p className="text-xs text-[var(--muted)]">بازه زمانی آزادی ثبت نشده است.</p>
                ) : (
                  openSlots.map((s) => (
                    <div key={s.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--bg)] text-xs">
                      <span>{formatMentorDateTime(s.startsAt)}</span>
                      <button type="button" onClick={() => handleDeleteSlot(s.id)} className="text-[var(--error)]">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-3">
              <div className="font-bold text-sm flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[var(--primary)]" />
                جلسات رزرو شده ({sessions.length})
              </div>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {sessions.length === 0 ? (
                  <p className="text-xs text-[var(--muted)]">هنوز جلسه‌ای رزرو نشده است.</p>
                ) : (
                  sessions.map((s) => (
                    <div key={s.id} className="px-3 py-2 rounded-lg bg-[var(--bg)] text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold">{s.studentName || 'در انتظار پرداخت'}</span>
                        <span className="text-[10px] text-[var(--muted)]">{MENTOR_SESSION_STATUS_LABEL[s.status]}</span>
                      </div>
                      <div className="flex items-center justify-between text-[var(--muted)]">
                        <span>{formatMentorDateTime(s.startsAt)}</span>
                        {s.status === 'confirmed' && (
                          <button
                            type="button"
                            onClick={() => handleCompleteSession(s.id)}
                            className="text-[var(--primary)] font-bold"
                          >
                            علامت به عنوان برگزار شده
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Reveal>
  );
}

interface InstructorPackage {
  id: string;
  title: string;
  type: string;
  description: string;
  courseIds: string[];
  priceNum: number;
  status: 'published' | 'pending';
  salesCount: number;
}

const PACKAGE_TYPE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'bundle', label: 'بسته ترکیبی' },
  { value: 'career', label: 'بسته مسیر شغلی' },
  { value: 'skill', label: 'بسته مهارتی' },
];

function PackageSubmitSection() {
  const { courses } = useAcademy();
  const publishedCourses = courses.filter((c) => c.status !== 'pending');

  const [myPackages, setMyPackages] = useState<InstructorPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [type, setType] = useState('bundle');
  const [description, setDescription] = useState('');
  const [priceNum, setPriceNum] = useState('');
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const loadPackages = () => {
    apiFetch<{ packages: InstructorPackage[] }>('/api/instructor/packages')
      .then((res) => setMyPackages(res.packages || []))
      .finally(() => setLoading(false));
  };

  useEffect(loadPackages, []);

  const individualTotal = publishedCourses
    .filter((c) => selectedCourseIds.includes(c.id))
    .reduce((s, c) => s + (Number(c.priceNum) || 0), 0);

  const toggleCourse = (id: string) => {
    setSelectedCourseIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || selectedCourseIds.length < 2) return;
    setSubmitting(true);
    setMessage('');
    try {
      await apiFetch('/api/packages', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          type,
          description: description.trim(),
          courseIds: selectedCourseIds,
          priceNum: Math.max(0, Number(priceNum) || 0),
        }),
      });
      setMessage('بسته شما ثبت شد و برای تایید نهایی به پنل مدیریت ارسال گردید.');
      setTitle('');
      setDescription('');
      setPriceNum('');
      setSelectedCourseIds([]);
      loadPackages();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'خطا در ثبت بسته');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return null;

  return (
    <Reveal>
      <div className="p-6 sm:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-6">
        <div className="flex items-center gap-2 font-extrabold text-lg">
          <Layers className="w-5 h-5 text-[var(--primary)]" />
          پیشنهاد بسته آموزشی جدید
        </div>
        <p className="text-xs text-[var(--muted)] leading-relaxed -mt-4">
          چند دوره منتشرشده خود (یا سایر مدرسان) را با قیمتی ترکیبی در قالب یک بسته پیشنهاد دهید. بسته پس از تایید مدیر، در صفحه{' '}
          <span className="font-bold text-[var(--primary)]">بسته‌های آموزشی</span> عمومی نمایش داده می‌شود.
        </p>

        {publishedCourses.length < 2 ? (
          <p className="text-xs text-[var(--muted)]">
            برای ساخت بسته، حداقل باید ۲ دوره منتشرشده در آکادمی وجود داشته باشد.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[var(--muted)]">عنوان بسته</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm"
                  placeholder="مثلا: بسته جامع مدیریت پروژه های عمرانی"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[var(--muted)]">نوع بسته</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm"
                >
                  {PACKAGE_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[var(--muted)]">توضیح بسته</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full mt-1 px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm resize-none"
                placeholder="این بسته چه ارزشی برای خریدار دارد؟"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[var(--muted)]">دوره‌های این بسته (حداقل ۲ مورد)</label>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto p-1">
                {publishedCourses.map((c) => (
                  <label
                    key={c.id}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs cursor-pointer transition ${
                      selectedCourseIds.includes(c.id)
                        ? 'border-[var(--primary)] bg-[var(--primary)]/5'
                        : 'border-[var(--border)] bg-[var(--bg)]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedCourseIds.includes(c.id)}
                      onChange={() => toggleCourse(c.id)}
                      className="shrink-0"
                    />
                    <span className="flex-1 truncate">{c.title}</span>
                    <span className="text-[var(--muted)] shrink-0">{(c.priceNum || 0).toLocaleString('fa-IR')}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <div>
                <label className="text-xs font-bold text-[var(--muted)]">قیمت ترکیبی بسته (تومان)</label>
                <input
                  type="number"
                  min={0}
                  value={priceNum}
                  onChange={(e) => setPriceNum(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm"
                  placeholder="0"
                />
              </div>
              {selectedCourseIds.length > 0 && (
                <p className="text-xs text-[var(--muted)]">
                  مجموع قیمت جداگانه این {selectedCourseIds.length} دوره:{' '}
                  <span className="font-bold">{individualTotal.toLocaleString('fa-IR')} تومان</span>
                </p>
              )}
            </div>

            {message && <p className="text-xs text-[var(--primary)] font-bold">{message}</p>}

            <button
              type="submit"
              disabled={submitting || selectedCourseIds.length < 2}
              className="px-5 py-2.5 rounded-lg bg-[var(--primary)] text-white text-sm font-bold hover:bg-[var(--primary-hover)] transition disabled:opacity-50"
            >
              {submitting ? 'در حال ثبت...' : 'ثبت بسته برای تایید'}
            </button>
          </form>
        )}

        <div className="space-y-2 pt-2 border-t border-[var(--border)]">
          <div className="font-bold text-sm">بسته‌های ثبت‌شده من ({myPackages.length})</div>
          {myPackages.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">هنوز بسته‌ای ثبت نکرده‌اید.</p>
          ) : (
            myPackages.map((p) => (
              <div key={p.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--bg)] text-xs">
                <span className="font-bold">{p.title}</span>
                <span className={p.status === 'pending' ? 'text-[var(--warning)] font-bold' : 'text-[var(--success)] font-bold'}>
                  {p.status === 'pending' ? 'در انتظار تایید' : 'منتشرشده'}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </Reveal>
  );
}
