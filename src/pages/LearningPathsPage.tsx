import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Compass,
  Layers,
  MapPin,
  MonitorPlay,
  RotateCcw,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Tilt3DCard } from '../components/MotionPrimitives';
import { useAcademy } from '../context/AcademyContext';
import { DEPARTMENTS, LEARNING_STEPS, type Course, type DepartmentId } from '../data/academyData';
import { usePageMeta } from '../lib/seo';

type GoalId = Exclude<DepartmentId, 'all'>;
type ExperienceLevel = 'starter' | 'active';
type FormatPref = 'حضوری' | 'آنلاین';
type WizardStep = 1 | 2 | 3;

interface RoadmapItem {
  phaseLabel: string;
  why: string;
  course: Course;
}

const GOAL_OPTIONS: ReadonlyArray<{ id: GoalId; label: string; hint: string }> = [
  {
    id: 'engineering',
    label: 'فنی، مهندسی، متره و کنترل کیفیت',
    hint: 'دفتر فنی، صورت وضعیت، نظارت و بازرسی کارگاه',
  },
  {
    id: 'finance',
    label: 'مالی، حسابداری پروژه و مالیات',
    hint: 'حسابداری پیمانکاری، ماده ۳۸، سامانه مودیان و دفاع مالیاتی',
  },
  {
    id: 'general',
    label: 'اکسل پیشرفته و مهارت‌های دیجیتال',
    hint: 'توابع جست‌وجو، داشبورد مدیریتی و مستندسازی اداری',
  },
];

const LEVEL_OPTIONS: ReadonlyArray<{ id: ExperienceLevel; label: string; hint: string }> = [
  {
    id: 'starter',
    label: 'دانشجو یا تازه‌وارد به بازار کار',
    hint: 'مسیر را از ابزار پایه و پیش‌نیازها شروع می‌کنیم و تا سطح تخصصی می‌بریم.',
  },
  {
    id: 'active',
    label: 'شاغل هستم و به دنبال ارتقای تخصصی',
    hint: 'مباحث پایه را رد می‌کنیم و مستقیم سراغ دوره‌های تخصصی و کاربردی می‌رویم.',
  },
];

const FORMAT_OPTIONS: ReadonlyArray<{ id: FormatPref; label: string; hint: string }> = [
  {
    id: 'حضوری',
    label: 'حضوری (شعبه اصفهان)',
    hint: 'کلاس‌های کارگاهی حضوری در اصفهان به همراه مکمل‌های ویدئویی',
  },
  {
    id: 'آنلاین',
    label: 'آنلاین (سراسری)',
    hint: 'کلاس‌های برخط و بسته‌های ویدئویی پروژه محور قابل استفاده از سراسر کشور',
  },
];

function getFormatBadge(course: Course, formatPref: FormatPref): { text: string; matched: boolean } {
  if (formatPref === 'حضوری') {
    if (course.format === 'حضوری' || course.format === 'حضوری / آنلاین') {
      return { text: 'مطابق ترجیح شما: حضوری اصفهان', matched: true };
    }
    return { text: 'مکمل ویدئویی (آفلاین) در کنار دوره حضوری', matched: false };
  }

  if (course.format === 'حضوری / آنلاین' || course.format === 'آنلاین') {
    return { text: 'مطابق ترجیح شما: آنلاین سراسری', matched: true };
  }
  if (course.format === 'دوره ضبط‌شده') {
    return { text: 'مطابق ترجیح شما: ویدئویی آنلاین (سراسری)', matched: true };
  }
  return { text: 'در حال حاضر فقط حضوری اصفهان', matched: false };
}

function buildLearningRoadmap(
  courses: Course[],
  goal: GoalId,
  level: ExperienceLevel,
  formatPref: FormatPref
): { title: string; summary: string; items: RoadmapItem[] } {
  const byId = (id: string) => courses.find((c) => c.id === id);

  const specs: Array<{ id: string; phaseLabel: string; why: string }> = [];
  let title = '';
  let summary = '';

  if (goal === 'engineering') {
    if (level === 'starter') {
      title = 'مسیر ورود به دفتر فنی و کنترل کیفیت پروژه';
      summary = 'شروع با ابزار اکسل دفتر فنی، سپس تسلط بر متره و صورت وضعیت و در نهایت کنترل کیفیت کارگاهی.';
      specs.push(
        {
          id: 'excel-index-match',
          phaseLabel: 'پیش‌نیاز و ابزار پایه',
          why: 'برای تنظیم ریز متره، جداول قیمت مصالح و گزارش‌های دفتر فنی به تسلط سریع در اکسل نیاز دارید.',
        },
        {
          id: 'metre-estimator',
          phaseLabel: 'تخصص اصلی ورود به کار',
          why: 'هسته اصلی مهارت دفتر فنی: نقشه‌خوانی، فهرست بها، صورت وضعیت موقت/قطعی و تعدیل.',
        },
        {
          id: 'qc-building-pro',
          phaseLabel: 'تکمیل مهارت و ارتقای کارگاهی',
          why: 'تسلط بر چک‌لیست‌های بازرسی کیفیت، ITP و مدیریت تاخیرات و ادعا برای ورود حرفه‌ای به پروژه.',
        }
      );
    } else {
      title = 'مسیر ارتقای تخصصی مهندسان دفتر فنی و کارگاه';
      summary = 'تمرکز مستقیم روی کنترل کیفیت اجرایی، مدیریت ادعا و تنظیم حرفه‌ای صورت وضعیت و تعدیل.';
      specs.push(
        {
          id: 'qc-building-pro',
          phaseLabel: 'تخصص اصلی ارتقا',
          why: 'ارتقای مهارت از اجرای روزمره به بازرسی ساختاریافته، ثبت NCR و مستندسازی ادعا (Claim).',
        },
        {
          id: 'metre-estimator',
          phaseLabel: 'تکمیل و تثبیت مالی پروژه',
          why: 'مرور نکات پیشرفته آیتم‌های ستاره‌دار، آنالیز بها و محاسبه دقیق تعدیل و مابه‌التفاوت.',
        }
      );
    }
  } else if (goal === 'finance') {
    if (level === 'starter') {
      title = 'مسیر ورود به حسابداری پیمانکاری و مالیات پروژه';
      summary = 'ساخت پایه قوی در گزارش‌گیری اکسل، سپس حسابداری پروژه و در نهایت قوانین مالیاتی و سامانه مودیان.';
      specs.push(
        {
          id: 'excel-index-match',
          phaseLabel: 'پیش‌نیاز و ابزار پایه',
          why: 'کارشناس مالی پروژه روزانه با کنترل صورت وضعیت و گزارش هزینه در اکسل سر و کار دارد.',
        },
        {
          id: 'project-finance-expert',
          phaseLabel: 'تخصص اصلی ورود به کار',
          why: 'یادگیری کدینگ پروژه، کسور قانونی صورت وضعیت، تنخواه کارگاهی و بیمه ماده ۳۸.',
        },
        {
          id: 'tax-0-100',
          phaseLabel: 'تکمیل مهارت و دفاع مالیاتی',
          why: 'تسلط بر ارزش افزوده، کارپوشه سامانه مودیان و لایحه‌نویسی برای تبدیل‌شدن به نیروی کلیدی.',
        }
      );
    } else {
      title = 'مسیر ارتقای تخصصی مدیران و کارشناسان مالی';
      summary = 'تمرکز مستقیم بر پرونده‌های مالیاتی، سامانه مودیان، لایحه‌نویسی و کنترل مالی پیمانکاران.';
      specs.push(
        {
          id: 'tax-0-100',
          phaseLabel: 'تخصص اصلی ارتقا',
          why: 'تسلط عملی بر دفاع مالیاتی، کارپوشه مودیان و کاهش ریسک جرایم مالیاتی پروژه.',
        },
        {
          id: 'project-finance-expert',
          phaseLabel: 'کنترل مالی و جریان نقدی',
          why: 'بهینه‌سازی کنترل استهلاک پیش‌پرداخت، مفاصاحساب ماده ۳۸ و داشبورد بهای تمام‌شده.',
        }
      );
    }
  } else {
    if (level === 'starter') {
      title = 'مسیر مهارت‌های دیجیتال و اکسل کاربردی محیط کار';
      summary =
        formatPref === 'حضوری'
          ? 'شروع از مبانی کاربردی آفیس در کارگاه حضوری و سپس ورود به اکسل پیشرفته و داشبوردسازی.'
          : 'شروع مستقیم و بدون پیش‌نیاز با اکسل پروژه محور به صورت ویدئویی آنلاین از سراسر کشور.';
      if (formatPref === 'حضوری') {
        specs.push({
          id: 'icdl-practical',
          phaseLabel: 'پیش‌نیاز و ابزار پایه',
          why: 'تسلط بر مستندسازی استاندارد در Word، جداول پایه Excel و ارائه حرفه‌ای در محیط کار.',
        });
      }
      specs.push({
        id: 'excel-index-match',
        phaseLabel: 'تخصص اصلی ورود به کار',
        why: 'ساخت داشبوردهای مدیریتی، تسلط بر INDEX MATCH، XLOOKUP و اتوماسیون گزارش‌های روزانه.',
      });
    } else {
      title = 'مسیر تحلیل داده و داشبوردسازی پیشرفته در اکسل';
      summary = 'ارتقای سریع سرعت و دقت در گزارش‌دهی مدیریتی بدون اتلاف وقت روی مباحث مقدماتی.';
      specs.push({
        id: 'excel-index-match',
        phaseLabel: 'تخصص اصلی ارتقا',
        why: 'پاک‌سازی داده‌های خام، Pivot Table، Slicer و طراحی داشبورد شاخص‌های کلیدی (KPI).',
      });
    }
  }

  const items: RoadmapItem[] = specs
    .map((spec) => {
      const course = byId(spec.id);
      if (!course) return null;
      return { phaseLabel: spec.phaseLabel, why: spec.why, course };
    })
    .filter((item): item is RoadmapItem => item !== null);

  return { title, summary, items };
}

export function LearningPathsPage() {
  usePageMeta({
    title: 'مسیرهای یادگیری پلاسما آکادمی | از ارزیابی نیاز تا ورود به کار',
    description: 'مسیر یادگیری متناسب با هدف و سطح تجربه شما؛ از ارزیابی نیاز تا ورود به کار واقعی با دوره های پلاسما آکادمی.',
    path: '/paths',
  });
  const { publishedCourses, cartIds, enrolledIds, addToCart, setCartOpen } = useAcademy();
  const builderRef = useRef<HTMLElement>(null);

  const [activeStep, setActiveStep] = useState<WizardStep>(1);
  const [goal, setGoal] = useState<GoalId | null>(null);
  const [level, setLevel] = useState<ExperienceLevel | null>(null);
  const [formatPref, setFormatPref] = useState<FormatPref | null>(null);

  const answeredCount = [goal, level, formatPref].filter(Boolean).length;
  const quizComplete = goal !== null && level !== null && formatPref !== null;
  const recommendedDept = DEPARTMENTS.find((d) => d.id === goal);

  const roadmap =
    quizComplete && goal && level && formatPref
      ? buildLearningRoadmap(publishedCourses, goal, level, formatPref)
      : null;

  const resetQuiz = () => {
    setGoal(null);
    setLevel(null);
    setFormatPref(null);
    setActiveStep(1);
  };

  const handleSelectGoal = (nextGoal: GoalId) => {
    setGoal(nextGoal);
    setActiveStep(level === null ? 2 : formatPref === null ? 3 : activeStep);
  };

  const handleSelectLevel = (nextLevel: ExperienceLevel) => {
    setLevel(nextLevel);
    setActiveStep(formatPref === null ? 3 : activeStep);
  };

  const handleSelectFormat = (nextFormat: FormatPref) => {
    setFormatPref(nextFormat);
  };

  const handleStartDeptPath = (deptId: GoalId) => {
    setGoal(deptId);
    setActiveStep(level === null ? 2 : formatPref === null ? 3 : 3);
    builderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleAddAllToCart = () => {
    if (!roadmap) return;
    roadmap.items.forEach(({ course }) => {
      if (!cartIds.includes(course.id) && !enrolledIds.includes(course.id)) {
        addToCart(course.id);
      }
    });
    setCartOpen(true);
  };

  const stepsMeta: ReadonlyArray<{ step: WizardStep; title: string; valueLabel: string | null }> = [
    {
      step: 1,
      title: 'هدف شغلی',
      valueLabel: GOAL_OPTIONS.find((g) => g.id === goal)?.label ?? null,
    },
    {
      step: 2,
      title: 'سطح تجربه',
      valueLabel: LEVEL_OPTIONS.find((l) => l.id === level)?.label ?? null,
    },
    {
      step: 3,
      title: 'شیوه شرکت',
      valueLabel: FORMAT_OPTIONS.find((f) => f.id === formatPref)?.label ?? null,
    },
  ];

  const allInCartOrEnrolled =
    roadmap !== null &&
    roadmap.items.every(({ course }) => cartIds.includes(course.id) || enrolledIds.includes(course.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-14">
      {/* Header */}
      <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white space-y-3">
        <span className="text-xs font-bold text-[var(--primary)]">مسیرساز یادگیری پلاسما آکادمی</span>
        <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">از ارزیابی نیاز تا ورود به کار واقعی</h1>
        <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
          در ۳ قدم کوتاه هدف شغلی، سطح فعلی و شیوه شرکت در کلاس را مشخص کنید تا ترتیب دقیق دوره‌ها، پیش‌نیازها و مسیر ورود به بازار کار شما ساخته شود.
        </p>
      </div>

      {/* Guided Step-by-Step Path Builder */}
      <section
        ref={builderRef}
        className="p-6 sm:p-8 rounded-3xl bg-[var(--card)] border border-[var(--border)] space-y-6 shadow-sm"
      >
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center shrink-0">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-extrabold text-xl">ساخت نقشه راه شخصی شما</h2>
              <p className="text-xs text-[var(--muted)]">
                {quizComplete
                  ? 'مسیر شما آماده است؛ با کلیک روی هر مرحله می‌توانید انتخاب خود را تغییر دهید.'
                  : `گام ${activeStep} از ۳ • (${answeredCount} از ۳ انتخاب تکمیل شده)`}
              </p>
            </div>
          </div>

          {(goal || level || formatPref) && (
            <button
              type="button"
              onClick={resetQuiz}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border)] text-xs font-semibold text-[var(--muted)] hover:text-[var(--primary)] hover:border-[var(--primary)] transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>شروع مجدد</span>
            </button>
          )}
        </div>

        {/* Stepper Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {stepsMeta.map((item) => {
            const isActive = activeStep === item.step;
            const isDone = item.valueLabel !== null;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => setActiveStep(item.step)}
                className={`text-right p-3.5 rounded-2xl border transition flex items-start gap-3 ${
                  isActive
                    ? 'border-[var(--primary)] bg-[var(--primary)]/10'
                    : isDone
                      ? 'border-[var(--success)]/40 bg-[var(--bg)] hover:border-[var(--primary)]'
                      : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)]/60'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 ${
                    isDone
                      ? 'bg-[var(--success)] text-white'
                      : isActive
                        ? 'bg-[var(--primary)] text-white'
                        : 'bg-[var(--card)] border border-[var(--border)] text-[var(--muted)]'
                  }`}
                >
                  {isDone ? '✓' : item.step}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[var(--muted)]">گام {item.step}: {item.title}</div>
                  <div className="text-xs font-extrabold truncate mt-0.5">
                    {item.valueLabel ?? 'هنوز انتخاب نشده'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Step Options */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
          {activeStep === 1 && (
            <>
              <div className="text-sm font-extrabold">۱. حوزه شغلی هدف شما چیست؟</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {GOAL_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectGoal(opt.id)}
                    className={`text-right p-4 rounded-2xl border transition space-y-1.5 ${
                      goal === opt.id
                        ? 'border-[var(--primary)] bg-[var(--primary)]/10'
                        : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'
                    }`}
                  >
                    <div className="text-sm font-extrabold">{opt.label}</div>
                    <div className="text-xs text-[var(--muted)] leading-relaxed">{opt.hint}</div>
                  </button>
                ))}
              </div>
            </>
          )}

          {activeStep === 2 && (
            <>
              <div className="text-sm font-extrabold">۲. تجربه فعلی شما در این حوزه چقدر است؟</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {LEVEL_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectLevel(opt.id)}
                    className={`text-right p-4 rounded-2xl border transition space-y-1.5 ${
                      level === opt.id
                        ? 'border-[var(--primary)] bg-[var(--primary)]/10'
                        : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'
                    }`}
                  >
                    <div className="text-sm font-extrabold">{opt.label}</div>
                    <div className="text-xs text-[var(--muted)] leading-relaxed">{opt.hint}</div>
                  </button>
                ))}
              </div>
            </>
          )}

          {activeStep === 3 && (
            <>
              <div className="text-sm font-extrabold">۳. ترجیح شما برای شرکت در کلاس‌ها چیست؟</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {FORMAT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectFormat(opt.id)}
                    className={`text-right p-4 rounded-2xl border transition space-y-1.5 ${
                      formatPref === opt.id
                        ? 'border-[var(--primary)] bg-[var(--primary)]/10'
                        : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-extrabold">
                      {opt.id === 'حضوری' ? (
                        <MapPin className="w-4 h-4 text-[var(--primary)]" />
                      ) : (
                        <MonitorPlay className="w-4 h-4 text-[var(--primary)]" />
                      )}
                      <span>{opt.label}</span>
                    </div>
                    <div className="text-xs text-[var(--muted)] leading-relaxed">{opt.hint}</div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Generated Sequential Roadmap */}
        {roadmap && recommendedDept && formatPref && (
          <div className="p-6 sm:p-7 rounded-2xl bg-[var(--bg)] border border-[var(--primary)]/40 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)]">
                  <Sparkles className="w-4 h-4" />
                  <span>نقشه راه پیشنهادی شما • {recommendedDept.title}</span>
                </div>
                <h3 className="text-xl font-extrabold">{roadmap.title}</h3>
                <p className="text-xs sm:text-sm text-[var(--muted)] max-w-3xl leading-relaxed">
                  {roadmap.summary}
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddAllToCart}
                disabled={allInCartOrEnrolled}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold disabled:opacity-60 hover:opacity-95 transition shrink-0"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {allInCartOrEnrolled ? 'همه دوره‌های مسیر در سبد شماست' : `افزودن کل مسیر (${roadmap.items.length} دوره)`}
                </span>
              </button>
            </div>

            {/* Ordered Course Steps */}
            <div className="space-y-4">
              {roadmap.items.map(({ phaseLabel, why, course }, idx) => {
                const badge = getFormatBadge(course, formatPref);
                const inCart = cartIds.includes(course.id);
                const enrolled = enrolledIds.includes(course.id);

                return (
                  <div
                    key={course.id}
                    className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-9 h-9 rounded-xl bg-[var(--navy)] text-[var(--primary)] font-extrabold text-sm flex items-center justify-center shrink-0">
                        {idx + 1}
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] text-[11px] font-bold">
                            گام {idx + 1}: {phaseLabel}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                              badge.matched
                                ? 'bg-[var(--success)]/15 text-[var(--success)]'
                                : 'bg-[var(--bg)] text-[var(--muted)] border border-[var(--border)]'
                            }`}
                          >
                            {badge.text}
                          </span>
                        </div>

                        <Link
                          to={`/courses/${course.id}`}
                          className="block font-extrabold text-base hover:text-[var(--primary)] transition"
                        >
                          {course.title}
                        </Link>
                        <p className="text-xs text-[var(--muted)] leading-relaxed">{why}</p>
                        <div className="text-xs text-[var(--muted)] pt-0.5">
                          {course.duration} • سطح {course.level} • <strong className="text-[var(--text)]">{course.price}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 self-end lg:self-center">
                      <Link
                        to={`/courses/${course.id}`}
                        className="px-3.5 py-2 rounded-xl border border-[var(--border)] text-xs font-bold hover:border-[var(--primary)] transition"
                      >
                        جزئیات دوره
                      </Link>
                      <button
                        type="button"
                        onClick={() => addToCart(course.id)}
                        disabled={inCart || enrolled}
                        className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-bold disabled:bg-[var(--success)]/20 disabled:text-[var(--success)] transition"
                      >
                        {enrolled ? 'ثبت‌نام‌شده' : inCart ? 'در سبد خرید' : 'افزودن به سبد'}
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Final Career Step */}
              <div className="p-5 rounded-2xl bg-[var(--navy)] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center shrink-0">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-[var(--primary)]">
                      گام {roadmap.items.length + 1}: سنجش عملی، گواهی و اتصال به کار
                    </div>
                    <div className="font-extrabold text-sm">
                      پس از اتمام مسیر، گواهی معتبر قابل استعلام دریافت کرده و به فرصت‌های شغلی پلاسما معرفی می‌شوید.
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to="/jobs"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-bold hover:opacity-95"
                  >
                    <span>فرصت‌های شغلی</span>
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 5-Step Methodology */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold">۵ گام یادگیری در پلاسما آکادمی</h2>
          <p className="text-xs text-[var(--muted)]">تمامی مسیرهای بالا بر پایه این استاندارد ۵ مرحله‌ای اجرا می‌شوند.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {LEARNING_STEPS.map((s) => (
            <div key={s.step} className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-2">
              <div className="w-8 h-8 rounded-lg bg-[var(--navy)] text-[var(--primary)] font-extrabold text-sm flex items-center justify-center">
                {s.step}
              </div>
              <h3 className="font-bold text-sm">{s.title}</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Department Outcomes */}
      <section className="space-y-6">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-[var(--primary)]" />
          <h2 className="text-2xl font-extrabold">دپارتمان‌ها و خروجی‌های مهارتی</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEPARTMENTS.map((d) => (
            <Tilt3DCard key={d.id}>
              <div className="h-full p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div>
                  <h3 className="font-extrabold text-lg">{d.title}</h3>
                  <p className="text-xs text-[var(--muted)] mt-1">{d.subtitle}</p>
                </div>
                <ul className="space-y-2 text-xs">
                  {d.outcomes.map((out) => (
                    <li key={out} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                      <span>{out}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => handleStartDeptPath(d.id as GoalId)}
                  className="text-xs font-bold text-[var(--primary)] hover:underline"
                >
                  ساخت مسیر این دپارتمان
                </button>
                <Link
                  to={`/courses?dept=${d.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--muted)] hover:text-[var(--primary)]"
                >
                  <span>مشاهده دوره‌ها</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Link>
              </div>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </section>
    </div>
  );
}
