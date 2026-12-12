import { ArrowLeft, CheckCircle2, Compass, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext';
import { COURSES, DEPARTMENTS, LEARNING_STEPS, type DepartmentId } from '../data/academyData';

export function LearningPathsPage() {
  const { addToCart } = useAcademy();
  const [goal, setGoal] = useState<Exclude<DepartmentId, 'all'> | null>(null);
  const [level, setLevel] = useState<'starter' | 'active' | null>(null);
  const [formatPref, setFormatPref] = useState<'حضوری' | 'آنلاین' | null>(null);

  const quizComplete = goal !== null && level !== null && formatPref !== null;
  const recommendedDept = DEPARTMENTS.find((d) => d.id === goal);
  const recommendedCourses = goal ? COURSES.filter((c) => c.dept === goal) : [];

  const resetQuiz = () => {
    setGoal(null);
    setLevel(null);
    setFormatPref(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-14">
      {/* Header */}
      <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white space-y-3">
        <span className="text-xs font-bold text-[var(--primary)]">مسیرهای یادگیری پلاسما آکادمی</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold">از ارزیابی نیاز تا ورود به کار واقعی</h1>
        <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
          با آزمون کوتاه انتخاب مسیر، دپارتمان و دوره های متناسب با هدف شغلی خود را پیدا کنید.
        </p>
      </div>

      {/* Interactive Placement Quiz */}
      <section className="p-6 sm:p-8 rounded-3xl bg-[var(--card)] border border-[var(--border)] space-y-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Compass className="w-6 h-6 text-[var(--primary)]" />
            <div>
              <h2 className="font-extrabold text-xl">آزمون انتخاب مسیر یادگیری</h2>
              <p className="text-xs text-[var(--muted)]">۳ سوال کوتاه برای پیشنهاد بهترین مسیر آموزشی</p>
            </div>
          </div>
          {(goal || level || formatPref) && (
            <button
              type="button"
              onClick={resetQuiz}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)] hover:text-[var(--primary)]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>شروع مجدد</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Q1 */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-[var(--primary)]">۱. حوزه شغلی هدف شما چیست؟</div>
            {(
              [
                { id: 'engineering', label: 'فنی، مهندسی، متره و کنترل کیفیت' },
                { id: 'finance', label: 'مالی، حسابداری پروژه و مالیات' },
                { id: 'general', label: 'اکسل پیشرفته و مهارت های دیجیتال' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setGoal(opt.id)}
                className={`w-full text-right p-3 rounded-xl border text-xs font-semibold transition ${
                  goal === opt.id
                    ? 'border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]'
                    : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Q2 */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-[var(--primary)]">۲. تجربه فعلی شما چقدر است؟</div>
            {(
              [
                { id: 'starter', label: 'دانشجو یا تازه وارد به بازار کار' },
                { id: 'active', label: 'شاغل هستم و به دنبال ارتقای تخصصی' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLevel(opt.id)}
                className={`w-full text-right p-3 rounded-xl border text-xs font-semibold transition ${
                  level === opt.id
                    ? 'border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]'
                    : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Q3 */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-[var(--primary)]">۳. ترجیح شما برای شرکت در کلاس؟</div>
            {(['حضوری', 'آنلاین'] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setFormatPref(opt)}
                className={`w-full text-right p-3 rounded-xl border text-xs font-semibold transition ${
                  formatPref === opt
                    ? 'border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]'
                    : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)]'
                }`}
              >
                {opt === 'حضوری' ? 'حضوری (شعبه اصفهان)' : 'آنلاین (سراسری)'}
              </button>
            ))}
          </div>
        </div>

        {quizComplete && recommendedDept && (
          <div className="p-6 rounded-2xl bg-[var(--bg)] border border-[var(--primary)]/40 space-y-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--primary)]">
              <CheckCircle2 className="w-5 h-5" />
              <span>مسیر پیشنهادی شما: {recommendedDept.title}</span>
            </div>
            <p className="text-xs text-[var(--muted)]">{recommendedDept.desc}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recommendedCourses.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-between gap-3"
                >
                  <div>
                    <Link to={`/courses/${c.id}`} className="font-bold text-sm hover:text-[var(--primary)]">
                      {c.title}
                    </Link>
                    <div className="text-xs text-[var(--muted)] mt-0.5">
                      {c.duration} • {c.price}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(c.id)}
                    className="shrink-0 px-3.5 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-bold"
                  >
                    افزودن
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 5-Step Methodology */}
      <section className="space-y-6">
        <h2 className="text-2xl font-extrabold">۵ گام یادگیری در پلاسما آکادمی</h2>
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
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {DEPARTMENTS.map((d) => (
          <div key={d.id} className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
            <h3 className="font-extrabold text-lg">{d.title}</h3>
            <p className="text-xs text-[var(--muted)]">{d.subtitle}</p>
            <ul className="space-y-2 text-xs">
              {d.outcomes.map((out) => (
                <li key={out} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                  <span>{out}</span>
                </li>
              ))}
            </ul>
            <Link
              to={`/courses?dept=${d.id}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] hover:underline"
            >
              <span>مشاهده دوره های دپارتمان</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>
        ))}
      </section>
    </div>
  );
}
