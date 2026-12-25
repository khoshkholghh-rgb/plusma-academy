import { Award, BookOpen, Briefcase, FlaskConical, Lock, MapPin, Pencil, Plus, Save, Trash2, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Tilt3DCard } from '../components/MotionPrimitives';
import { useAcademy } from '../context/AcademyContext';
import { apiFetch } from '../lib/api';
import { usePageMeta } from '../lib/seo';

interface DerivedSkill {
  skillId: string;
  name: string;
  category: string;
  level: number;
  evidence: string;
}

interface CompletedCourse {
  id: string;
  title: string;
  deptLabel: string;
  cert: string;
}

interface CertificateSummary {
  code: string;
  courseTitle: string;
  issueDate: string;
  status: string;
}

interface Badge {
  id: string;
  skillId: string;
  title: string;
  level: number;
}

interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  link: string;
  courseId: string | null;
  createdAt: string;
}

interface VisibilitySettings {
  phone: 'public' | 'employers' | 'private';
  email: 'public' | 'employers' | 'private';
  resume: 'public' | 'employers' | 'private';
  portfolio: 'public' | 'employers' | 'private';
  employmentStatus: 'public' | 'employers' | 'private';
  salaryExpectation: 'public' | 'employers' | 'private';
}

interface PublicProfile {
  username: string;
  name: string;
  headline: string;
  bio: string;
  location: string;
  avatarUrl: string;
  links: Record<string, string>;
  employmentStatus: string | null;
  phone: string | null;
  email: string | null;
  skills: DerivedSkill[];
  completedCourses: CompletedCourse[];
  certificates: CertificateSummary[];
  badges: Badge[];
  portfolioItems: PortfolioItem[];
  reputation: { helpfulReceived: number; answersGiven: number };
  visibility?: VisibilitySettings;
  talentPoolOptIn?: boolean;
}

const VISIBILITY_FIELDS: Array<{ key: keyof VisibilitySettings; label: string }> = [
  { key: 'employmentStatus', label: 'وضعیت اشتغال' },
  { key: 'phone', label: 'شماره تماس' },
  { key: 'email', label: 'ایمیل' },
];

export function ProfessionalProfilePage() {
  const { username } = useParams<{ username: string }>();
  const { user } = useAcademy();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ headline: '', bio: '', location: '', employmentStatus: '' });
  const [visibility, setVisibility] = useState<VisibilitySettings | null>(null);
  const [talentPoolOptIn, setTalentPoolOptIn] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newItem, setNewItem] = useState({ title: '', description: '', link: '' });
  const [addingItem, setAddingItem] = useState(false);
  const [portfolioError, setPortfolioError] = useState('');

  useEffect(() => {
    if (!username) return;
    let active = true;
    setLoading(true);
    apiFetch<{ profile: PublicProfile; isOwner: boolean }>(`/api/profile/${encodeURIComponent(username)}`)
      .then((res) => {
        if (!active) return;
        setProfile(res.profile);
        setIsOwner(res.isOwner);
        setForm({
          headline: res.profile.headline || '',
          bio: res.profile.bio || '',
          location: res.profile.location || '',
          employmentStatus: res.profile.employmentStatus || '',
        });
        if (res.profile.visibility) setVisibility(res.profile.visibility);
        setTalentPoolOptIn(!!res.profile.talentPoolOptIn);
        setError('');
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'پروفایل یافت نشد.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [username]);

  usePageMeta({
    title: profile ? `${profile.name} | پروفایل حرفه ای پلاسما آکادمی` : 'پروفایل حرفه ای | پلاسما آکادمی',
    description: profile?.headline || 'پروفایل حرفه ای، مهارت ها و گواهینامه های کارآموز پلاسما آکادمی.',
    path: `/p/${username || ''}`,
    noindex: !profile,
    schema: profile
      ? {
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: profile.name,
          jobTitle: profile.headline || undefined,
          address: profile.location || undefined,
        }
      : undefined,
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await apiFetch<{ profile: PublicProfile }>('/api/profile/me', {
        method: 'PUT',
        body: JSON.stringify({ ...form, visibility, talentPoolOptIn }),
      });
      setProfile((prev) => (prev ? { ...prev, ...res.profile } : prev));
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ذخیره پروفایل ناموفق بود.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddPortfolioItem = async () => {
    if (!newItem.title.trim()) {
      setPortfolioError('عنوان نمونه کار الزامی است.');
      return;
    }
    setAddingItem(true);
    setPortfolioError('');
    try {
      const res = await apiFetch<{ item: PortfolioItem }>('/api/profile/me/portfolio', {
        method: 'POST',
        body: JSON.stringify(newItem),
      });
      setProfile((prev) => (prev ? { ...prev, portfolioItems: [...prev.portfolioItems, res.item] } : prev));
      setNewItem({ title: '', description: '', link: '' });
    } catch (err) {
      setPortfolioError(err instanceof Error ? err.message : 'ثبت نمونه کار ناموفق بود.');
    } finally {
      setAddingItem(false);
    }
  };

  const handleDeletePortfolioItem = async (itemId: string) => {
    try {
      await apiFetch(`/api/profile/me/portfolio/${encodeURIComponent(itemId)}`, { method: 'DELETE' });
      setProfile((prev) => (prev ? { ...prev, portfolioItems: prev.portfolioItems.filter((it) => it.id !== itemId) } : prev));
    } catch (err) {
      setPortfolioError(err instanceof Error ? err.message : 'حذف نمونه کار ناموفق بود.');
    }
  };

  if (loading) {
    return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-[var(--muted)]">در حال بارگذاری پروفایل...</div>;
  }

  if (error || !profile) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">پروفایل یافت نشد</h1>
        <p className="text-sm text-[var(--muted)]">{error || 'چنین پروفایل عمومی در پلاسما آکادمی ثبت نشده است.'}</p>
        <button type="button" onClick={() => navigate('/')} className="text-[var(--primary)] font-bold text-sm hover:underline">
          بازگشت به صفحه اصلی
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)]">
            <Users className="w-4 h-4" />
            <span>پروفایل حرفه ای پلاسما آکادمی</span>
          </span>
          <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">{profile.name}</h1>
          {profile.headline && <p className="text-sm text-slate-300">{profile.headline}</p>}
          {profile.location && (
            <p className="text-xs text-slate-400 inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>{profile.location}</span>
            </p>
          )}
        </div>
        {isOwner && (
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="px-4 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold inline-flex items-center gap-1.5 self-start"
          >
            {editing ? <X className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
            <span>{editing ? 'انصراف' : 'ویرایش پروفایل'}</span>
          </button>
        )}
      </div>

      {editing && isOwner && (
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
          <h2 className="font-extrabold text-base">ویرایش اطلاعات عمومی</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">عنوان حرفه ای</label>
              <input
                value={form.headline}
                onChange={(e) => setForm((f) => ({ ...f, headline: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                placeholder="مثلا کارشناس کنترل پروژه"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">محل فعالیت</label>
              <input
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                placeholder="مثلا اصفهان"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold mb-1">درباره من</label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">وضعیت اشتغال</label>
              <input
                value={form.employmentStatus}
                onChange={(e) => setForm((f) => ({ ...f, employmentStatus: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                placeholder="مثلا آماده همکاری تمام وقت"
              />
            </div>
          </div>

          {visibility && (
            <div className="space-y-2 pt-2 border-t border-[var(--border)]">
              <h3 className="font-bold text-xs inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                <span>کنترل حریم خصوصی اطلاعات تماس</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {VISIBILITY_FIELDS.map(({ key, label }) => (
                  <div key={key}>
                    <label className="block text-[11px] font-bold mb-1 text-[var(--muted)]">{label}</label>
                    <select
                      value={visibility[key]}
                      onChange={(e) =>
                        setVisibility((v) => (v ? { ...v, [key]: e.target.value as VisibilitySettings[typeof key] } : v))
                      }
                      className="w-full px-2.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs"
                    >
                      <option value="public">عمومی</option>
                      <option value="employers">فقط کارفرمایان</option>
                      <option value="private">خصوصی</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-start gap-2.5 pt-2 border-t border-[var(--border)]">
            <input
              id="talent-pool-opt-in"
              type="checkbox"
              checked={talentPoolOptIn}
              onChange={(e) => setTalentPoolOptIn(e.target.checked)}
              className="mt-0.5 accent-[var(--primary)]"
            />
            <label htmlFor="talent-pool-opt-in" className="text-xs">
              <span className="font-bold block">نمایش ناشناس در بانک استعدادهای پلاسما آکادمی</span>
              <span className="text-[var(--muted)]">
                فقط در صورت فعال‌سازی و داشتن حداقل یک مهارت دارای شواهد واقعی (از تکمیل دوره یا قبولی در آزمون مهارت)،
                با یک کد ناشناس به کارفرمایان نمایش داده می‌شوید؛ اطلاعات تماس شما محرمانه باقی می‌ماند.
              </span>
            </label>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'در حال ذخیره...' : 'ذخیره تغییرات'}</span>
          </button>
        </div>
      )}

      {!editing && profile.bio && (
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)]">
          <h2 className="font-extrabold text-base mb-2">درباره</h2>
          <p className="text-sm text-[var(--muted)] leading-relaxed">{profile.bio}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
          <h2 className="font-extrabold text-base flex items-center gap-2">
            <Award className="w-5 h-5 text-[var(--gold)]" />
            <span>نقشه مهارت (بر اساس شواهد واقعی)</span>
          </h2>
          {profile.skills.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">با تکمیل و قبولی در دوره ها، مهارت های اثبات شده اینجا نمایش داده می شوند.</p>
          ) : (
            <div className="space-y-3">
              {profile.skills.map((skill) => (
                <div key={skill.skillId} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">{skill.name}</span>
                    <span className="font-mono text-[var(--muted)]">{skill.level.toFixed(1)}/۱۰</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[var(--bg)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--primary)]"
                      style={{ width: `${Math.min(100, skill.level * 10)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <Tilt3DCard>
            <div className="h-full p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3">
              <h2 className="font-extrabold text-base flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[var(--primary)]" />
                <span>دوره های تکمیل شده ({profile.completedCourses.length})</span>
              </h2>
              {profile.completedCourses.length === 0 ? (
                <p className="text-xs text-[var(--muted)]">هنوز دوره ای به اتمام نرسیده است.</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {profile.completedCourses.map((c) => (
                    <li key={c.id} className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{c.title}</span>
                      <span className="text-[var(--muted)]">{c.deptLabel}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Tilt3DCard>

          <Tilt3DCard>
            <div className="h-full p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3">
              <h2 className="font-extrabold text-base flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[var(--gold)]" />
                <span>گواهینامه ها ({profile.certificates.length})</span>
              </h2>
              {profile.certificates.length === 0 ? (
                <p className="text-xs text-[var(--muted)]">هنوز گواهینامه ای صادر نشده است.</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {profile.certificates.map((c) => (
                    <li key={c.code} className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{c.courseTitle}</span>
                      <span className="font-mono text-[var(--muted)]">{c.code}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Tilt3DCard>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-extrabold text-base flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-[var(--primary)]" />
            <span>پلاسما لب — نشان‌ها و نمونه‌کارهای واقعی</span>
          </h2>
          {profile.reputation.answersGiven > 0 && (
            <span className="text-xs font-semibold text-[var(--muted)]">
              اعتبار انجمن: <strong className="text-[var(--primary)]">{profile.reputation.helpfulReceived}</strong> رای مفید از{' '}
              {profile.reputation.answersGiven} پاسخ
            </span>
          )}
        </div>

        {profile.badges.length === 0 ? (
          <p className="text-xs text-[var(--muted)]">با رسیدن سطح مهارت به حد تخصصی، نشان آن مهارت اینجا نمایش داده می‌شود.</p>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {profile.badges.map((b) => (
              <span
                key={b.id}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--gold)]/15 text-[var(--gold)] text-xs font-bold border border-[var(--gold)]/30"
              >
                <Award className="w-3.5 h-3.5" />
                <span>{b.title}</span>
              </span>
            ))}
          </div>
        )}

        <div className="pt-4 border-t border-[var(--border)] space-y-3">
          <h3 className="font-bold text-sm">نمونه‌کارها ({profile.portfolioItems.length})</h3>
          {profile.portfolioItems.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">هنوز نمونه‌کاری ثبت نشده است.</p>
          ) : (
            <div className="space-y-2.5">
              {profile.portfolioItems.map((item) => (
                <div key={item.id} className="p-4 rounded-xl bg-[var(--bg)] flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-bold text-sm">{item.title}</div>
                    {item.description && <p className="text-xs text-[var(--muted)] leading-relaxed">{item.description}</p>}
                    {item.link && (
                      <a href={item.link} target="_blank" rel="noreferrer" className="text-xs text-[var(--primary)] hover:underline">
                        مشاهده لینک
                      </a>
                    )}
                  </div>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => handleDeletePortfolioItem(item.id)}
                      className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--error)] shrink-0"
                      aria-label="حذف نمونه کار"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {isOwner && (
            <div className="p-4 rounded-xl bg-[var(--bg)] space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  value={newItem.title}
                  onChange={(e) => setNewItem((f) => ({ ...f, title: e.target.value }))}
                  placeholder="عنوان نمونه کار"
                  className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs"
                />
                <input
                  value={newItem.link}
                  onChange={(e) => setNewItem((f) => ({ ...f, link: e.target.value }))}
                  placeholder="لینک (اختیاری)"
                  dir="ltr"
                  className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs"
                />
              </div>
              <textarea
                value={newItem.description}
                onChange={(e) => setNewItem((f) => ({ ...f, description: e.target.value }))}
                placeholder="توضیح کوتاه این نمونه کار"
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs"
              />
              {portfolioError && <p className="text-xs text-[var(--error)]">{portfolioError}</p>}
              <button
                type="button"
                onClick={handleAddPortfolioItem}
                disabled={addingItem}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--primary)] text-white text-xs font-bold disabled:opacity-60"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{addingItem ? 'در حال ثبت...' : 'افزودن نمونه کار'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {(profile.employmentStatus || profile.phone || profile.email) && (
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex flex-wrap gap-6 text-xs">
          {profile.employmentStatus && (
            <div>
              <span className="text-[var(--muted)]">وضعیت اشتغال: </span>
              <span className="font-bold">{profile.employmentStatus}</span>
            </div>
          )}
          {profile.phone && (
            <div dir="ltr">
              <span className="text-[var(--muted)]">تماس: </span>
              <span className="font-bold font-mono">{profile.phone}</span>
            </div>
          )}
          {profile.email && (
            <div dir="ltr">
              <span className="text-[var(--muted)]">ایمیل: </span>
              <span className="font-bold font-mono">{profile.email}</span>
            </div>
          )}
        </div>
      )}

      {!user && (
        <p className="text-center text-xs text-[var(--muted)]">
          برای ساخت پروفایل حرفه ای خودتان، از پنل کارآموز وارد شوید.
        </p>
      )}
    </div>
  );
}
