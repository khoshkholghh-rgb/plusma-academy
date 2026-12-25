import { ArrowLeft, Compass, LogIn, Target } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext';
import { apiFetch } from '../lib/api';
import { usePageMeta } from '../lib/seo';

interface CareerRoleMatch {
  id: string;
  slug: string;
  title: string;
  dept: string;
  summary: string;
  requiredSkillCount: number;
  matchPct: number | null;
}

export function CareerExplorePage() {
  const { user } = useAcademy();
  const [roles, setRoles] = useState<CareerRoleMatch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ roles: CareerRoleMatch[] }>('/api/career/explore')
      .then((res) => {
        if (active) setRoles(res.roles);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  usePageMeta({
    title: 'مسیر حرفه ای من | پلاسما آکادمی',
    description: 'مسیرهای شغلی متناسب با مهارت های اثبات شده شما را کشف کنید.',
    path: '/career/explore',
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)]">
          <Compass className="w-4 h-4" />
          <span>Career Explorer</span>
        </span>
        <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">مسیر حرفه ای من</h1>
        <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
          بر اساس مهارت هایی که تا امروز با دوره ها و آزمون های واقعی اثبات کرده اید، این مسیرهای شغلی برایتان تطابق دارند.
        </p>
      </div>

      {!user && (
        <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-between gap-3 text-xs">
          <span className="text-[var(--muted)]">برای دیدن درصد تطابق شخصی خودتان، وارد حساب کاربری شوید.</span>
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 font-bold text-[var(--primary)] hover:underline shrink-0">
            <LogIn className="w-3.5 h-3.5" />
            <span>ورود</span>
          </Link>
        </div>
      )}

      {loading ? (
        <div className="text-center text-sm text-[var(--muted)] py-10">در حال بارگذاری مسیرها...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {roles.map((role) => (
            <div key={role.id} className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-extrabold text-base">{role.title}</h2>
                  <p className="text-xs text-[var(--muted)] mt-1">{role.summary}</p>
                </div>
                {role.matchPct !== null && (
                  <div className="shrink-0 text-left">
                    <div className="text-xl font-extrabold text-[var(--primary)]">{role.matchPct}٪</div>
                    <div className="text-[10px] text-[var(--muted)]">تطابق</div>
                  </div>
                )}
              </div>

              {role.matchPct !== null && (
                <div className="w-full h-2 rounded-full bg-[var(--bg)] overflow-hidden">
                  <div className="h-full rounded-full bg-[var(--primary)]" style={{ width: `${role.matchPct}%` }} />
                </div>
              )}

              <Link
                to={`/career/skill-gap?role=${role.id}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] hover:underline"
              >
                <Target className="w-3.5 h-3.5" />
                <span>تحلیل شکاف مهارتی این مسیر</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
