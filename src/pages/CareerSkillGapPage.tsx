import { ArrowLeft, Sparkles, Target } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AuthGate } from '../components/AuthGate';
import { apiFetch } from '../lib/api';
import { usePageMeta } from '../lib/seo';

interface CareerRoleOption {
  id: string;
  title: string;
}

interface SkillGapRow {
  skillId: string;
  name: string;
  required: number;
  current: number;
  gap: number;
}

interface DevelopmentPlanItem {
  courseId: string;
  title: string;
  skillsCovered: string[];
}

interface SkillGapResponse {
  role: { id: string; slug: string; title: string; summary: string };
  breakdown: SkillGapRow[];
  developmentPlan: { durationDays: number; items: DevelopmentPlanItem[] };
}

export function CareerSkillGapPage() {
  usePageMeta({
    title: 'تحلیل شکاف شایستگی | پلاسما آکادمی',
    description: 'سطح فعلی مهارت های شما در برابر نیاز واقعی مسیر شغلی انتخابی.',
    path: '/career/skill-gap',
    noindex: true,
  });

  return (
    <AuthGate
      requiredRoles={['admin', 'instructor', 'student', 'employer']}
      title="تحلیل شکاف شایستگی"
      subtitle="برای مقایسه مهارت های خود با یک مسیر شغلی، وارد حساب کاربری شوید."
    >
      {() => <SkillGapContent />}
    </AuthGate>
  );
}

function SkillGapContent() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [roles, setRoles] = useState<CareerRoleOption[]>([]);
  const [data, setData] = useState<SkillGapResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectedRole = searchParams.get('role') || '';

  useEffect(() => {
    apiFetch<{ roles: CareerRoleOption[] }>('/api/career/explore').then((res) => {
      setRoles(res.roles);
      if (!selectedRole && res.roles[0]) {
        setSearchParams({ role: res.roles[0].id }, { replace: true });
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedRole) return;
    let active = true;
    setLoading(true);
    setError('');
    apiFetch<SkillGapResponse>(`/api/career/skill-gap/${encodeURIComponent(selectedRole)}`)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'خطا در دریافت تحلیل شکاف شایستگی.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedRole]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)]">
          <Target className="w-4 h-4" />
          <span>Skill Gap Analysis</span>
        </span>
        <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">تحلیل شکاف شایستگی</h1>
        <div className="pt-2">
          <select
            value={selectedRole}
            onChange={(e) => setSearchParams({ role: e.target.value })}
            className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm font-bold text-white [&>option]:text-[var(--fg)]"
          >
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <div className="text-center text-sm text-[var(--muted)] py-10">در حال محاسبه...</div>}
      {error && <div className="text-center text-sm text-[var(--error)] py-10">{error}</div>}

      {!loading && data && (
        <>
          <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
            <h2 className="font-extrabold text-base">{data.role.title}</h2>
            {data.breakdown.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">برای این مسیر هنوز مهارت تعریف نشده است.</p>
            ) : (
              <div className="space-y-4">
                {data.breakdown.map((row) => (
                  <div key={row.skillId} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold">{row.name}</span>
                      <span className="font-mono text-[var(--muted)]">
                        فعلی {row.current.toFixed(1)} / نیاز {row.required.toFixed(1)}
                        {row.gap > 0 && <span className="text-[var(--warning)] font-bold mr-1.5">(شکاف {row.gap.toFixed(1)})</span>}
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-[var(--bg)] overflow-hidden relative">
                      <div
                        className="h-full rounded-full bg-[var(--primary)] absolute top-0 right-0"
                        style={{ width: `${Math.min(100, (row.current / 10) * 100)}%` }}
                      />
                      <div
                        className="absolute top-0 h-full border-l-2 border-[var(--navy)] dark:border-white"
                        style={{ right: `${Math.min(100, (row.required / 10) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
            <h2 className="font-extrabold text-base flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[var(--gold)]" />
              <span>برنامه توسعه ۹۰ روزه پیشنهادی</span>
            </h2>
            {data.developmentPlan.items.length === 0 ? (
              <p className="text-xs text-[var(--success)] font-bold">
                تبریک! شما در حال حاضر شکاف مهارتی برای این مسیر ندارید.
              </p>
            ) : (
              <div className="space-y-3">
                {data.developmentPlan.items.map((item, idx) => (
                  <div
                    key={item.courseId}
                    className="p-4 rounded-xl bg-[var(--bg)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-7 h-7 rounded-lg bg-[var(--navy)] text-[var(--primary)] font-extrabold text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </div>
                      <div>
                        <Link to={`/courses/${item.courseId}`} className="font-bold text-sm hover:text-[var(--primary)]">
                          {item.title}
                        </Link>
                        <div className="text-[11px] text-[var(--muted)] mt-0.5">
                          پوشش شکاف: {item.skillsCovered.join('، ')}
                        </div>
                      </div>
                    </div>
                    <Link
                      to={`/courses/${item.courseId}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)] hover:underline shrink-0 self-end sm:self-center"
                    >
                      <span>مشاهده دوره</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
