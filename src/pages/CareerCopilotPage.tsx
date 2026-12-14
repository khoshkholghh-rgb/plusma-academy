import { Award, ClipboardList, Compass, Lightbulb, Target } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthGate } from '../components/AuthGate';
import { apiFetch } from '../lib/api';
import { usePageMeta } from '../lib/seo';

interface TopGap {
  skillId: string;
  name: string;
  current: number;
  gap: number;
}

interface NearestRole {
  roleId: string;
  roleTitle: string;
  matchPct: number;
  topGaps: TopGap[];
}

interface RecommendedCourse {
  courseId: string;
  title: string;
  reason: string;
}

interface RecommendedAssessment {
  id: string;
  title: string;
  reason: string;
}

interface CopilotSummary {
  derivedSkillCount: number;
  badgeCount: number;
  nearestRole: NearestRole | null;
  recommendedCourses: RecommendedCourse[];
  recommendedAssessment: RecommendedAssessment | null;
}

function CopilotContent() {
  const [summary, setSummary] = useState<CopilotSummary | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<CopilotSummary>('/api/copilot/summary').then((res) => {
      if (active) setSummary(res);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!summary) {
    return <p className="text-sm text-[var(--muted)]">در حال بارگذاری...</p>;
  }

  const hasEvidence = summary.derivedSkillCount > 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] text-center">
          <div className="text-2xl font-black text-[var(--primary)]">{summary.derivedSkillCount}</div>
          <div className="text-xs text-[var(--muted)] mt-1">مهارت دارای شواهد واقعی</div>
        </div>
        <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] text-center">
          <div className="text-2xl font-black text-[var(--gold)]">{summary.badgeCount}</div>
          <div className="text-xs text-[var(--muted)] mt-1">نشان پلاسما لب</div>
        </div>
        <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] text-center">
          <div className="text-2xl font-black text-[var(--success)]">
            {summary.nearestRole ? `${summary.nearestRole.matchPct}٪` : '—'}
          </div>
          <div className="text-xs text-[var(--muted)] mt-1">تطابق با نزدیک‌ترین مسیر شغلی</div>
        </div>
      </div>

      {!hasEvidence && (
        <div className="p-5 rounded-xl border border-dashed border-[var(--border)] text-sm text-[var(--muted)] text-center">
          هنوز هیچ مهارتی با شواهد واقعی ثبت نشده است. یک دوره را تکمیل کنید یا در{' '}
          <Link to="/assessments" className="text-[var(--primary)] font-bold hover:underline">
            مرکز ارزیابی مهارت
          </Link>{' '}
          شرکت کنید تا دستیار مسیر شغلی بتواند مسیر پیشنهادی واقعی به شما نشان دهد.
        </div>
      )}

      {summary.nearestRole && (
        <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] space-y-3">
          <h2 className="font-extrabold text-base flex items-center gap-2">
            <Compass className="w-5 h-5 text-[var(--primary)]" />
            <span>نزدیک‌ترین مسیر شغلی: {summary.nearestRole.roleTitle}</span>
          </h2>
          {summary.nearestRole.topGaps.length > 0 ? (
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[var(--warning)]">بزرگ‌ترین شکاف‌های مهارتی:</div>
              {summary.nearestRole.topGaps.map((g) => (
                <div key={g.skillId} className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-[var(--bg)]">
                  <span>{g.name}</span>
                  <span className="text-[var(--muted)]">
                    {g.current} از {g.current + g.gap}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--success)] font-bold">تمام مهارت‌های لازم این مسیر را دارید.</p>
          )}
          <Link
            to={`/career/skill-gap?role=${summary.nearestRole.roleId}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] hover:underline"
          >
            <Target className="w-3.5 h-3.5" />
            <span>مشاهده برنامه ۹۰ روزه ←</span>
          </Link>
        </div>
      )}

      {summary.recommendedCourses.length > 0 && (
        <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] space-y-3">
          <h2 className="font-extrabold text-base flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-[var(--gold)]" />
            <span>قدم بعدی پیشنهادی</span>
          </h2>
          <div className="space-y-2">
            {summary.recommendedCourses.map((c) => (
              <Link
                key={c.courseId}
                to={`/courses/${c.courseId}`}
                className="block p-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)] transition"
              >
                <div className="font-bold text-sm">{c.title}</div>
                <div className="text-[11px] text-[var(--muted)]">{c.reason}</div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {summary.recommendedAssessment && (
        <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] space-y-3">
          <h2 className="font-extrabold text-base flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-[var(--primary)]" />
            <span>آزمون مهارتی پیشنهادی</span>
          </h2>
          <Link
            to="/assessments"
            className="block p-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)] transition"
          >
            <div className="font-bold text-sm">{summary.recommendedAssessment.title}</div>
            <div className="text-[11px] text-[var(--muted)]">{summary.recommendedAssessment.reason}</div>
          </Link>
        </div>
      )}

      {summary.badgeCount > 0 && (
        <Link
          to="/profile"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] hover:underline"
        >
          <Award className="w-3.5 h-3.5" />
          <span>مشاهده پروفایل حرفه‌ای و نشان‌ها ←</span>
        </Link>
      )}
    </div>
  );
}

export function CareerCopilotPage() {
  usePageMeta({
    title: 'دستیار مسیر شغلی | پلاسما آکادمی',
    description: 'خلاصه‌ای واقعی از مهارت‌های اثبات‌شده، نزدیک‌ترین مسیر شغلی و قدم بعدی پیشنهادی شما.',
    path: '/copilot',
    noindex: true,
  });

  return (
    <AuthGate
      requiredRoles={['admin', 'instructor', 'student', 'employer']}
      title="دستیار مسیر شغلی"
      subtitle="برای مشاهده خلاصه واقعی مهارت‌ها و مسیر شغلی خود، وارد حساب کاربری شوید."
    >
      {() => <CopilotContent />}
    </AuthGate>
  );
}
