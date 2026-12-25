import { BookOpen, Briefcase, FileText, Mic, Search, Video } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext';
import { usePageMeta } from '../lib/seo';

type ResultType = 'course' | 'article' | 'video' | 'podcast' | 'job';

interface SearchResult {
  type: ResultType;
  id: string;
  title: string;
  subtitle: string;
  to: string;
}

const TYPE_META: Record<ResultType, { label: string; icon: typeof BookOpen }> = {
  course: { label: 'دوره', icon: BookOpen },
  article: { label: 'مقاله', icon: FileText },
  video: { label: 'ویدئو', icon: Video },
  podcast: { label: 'پادکست', icon: Mic },
  job: { label: 'فرصت شغلی', icon: Briefcase },
};

function normalize(text: string) {
  return text.toLowerCase().replace(/[‌]/g, ' ').trim();
}

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const { courses, articles, videos, podcasts, jobs } = useAcademy();

  usePageMeta({
    title: 'جستجو در پلاسما آکادمی',
    description: 'جستجوی یکپارچه در دوره ها، مقالات، پادکست ها، ویدئوها و فرصت های شغلی پلاسما آکادمی.',
    path: '/search',
    noindex: true,
  });

  const results = useMemo<SearchResult[]>(() => {
    const q = normalize(searchParams.get('q') || '');
    if (!q) return [];

    const items: SearchResult[] = [];

    for (const c of courses) {
      if (c.status === 'pending') continue;
      const hay = normalize(`${c.title} ${c.deptLabel} ${c.level}`);
      if (hay.includes(q)) {
        items.push({ type: 'course', id: c.id, title: c.title, subtitle: c.deptLabel, to: `/courses/${c.id}` });
      }
    }
    for (const a of articles) {
      if (!a.published) continue;
      const hay = normalize(`${a.title} ${a.category} ${a.excerpt}`);
      if (hay.includes(q)) {
        items.push({ type: 'article', id: a.id, title: a.title, subtitle: a.category, to: `/articles/${a.id}` });
      }
    }
    for (const v of videos) {
      const hay = normalize(`${v.title} ${v.deptLabel} ${v.desc}`);
      if (hay.includes(q)) {
        items.push({ type: 'video', id: v.id, title: v.title, subtitle: v.deptLabel, to: '/media' });
      }
    }
    for (const p of podcasts) {
      const hay = normalize(`${p.title} ${p.category} ${p.summary}`);
      if (hay.includes(q)) {
        items.push({ type: 'podcast', id: p.id, title: p.title, subtitle: p.category, to: '/media' });
      }
    }
    for (const j of jobs) {
      if (j.status !== 'active') continue;
      const hay = normalize(`${j.title} ${j.company} ${j.city} ${(j.requiredSkills || []).join(' ')}`);
      if (hay.includes(q)) {
        items.push({ type: 'job', id: j.id, title: j.title, subtitle: `${j.company} — ${j.city}`, to: `/jobs/${j.id}` });
      }
    }

    return items;
  }, [searchParams, courses, articles, videos, podcasts, jobs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams(query.trim() ? { q: query.trim() } : {});
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)] mb-6">جستجو در پلاسما آکادمی</h1>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-8">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو در دوره‌ها، مقالات، پادکست‌ها، ویدئوها و فرصت‌های شغلی…"
            className="w-full pr-10 pl-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm focus:outline-none focus:border-[var(--primary)]"
            autoFocus
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-[var(--primary)] text-white text-sm font-bold hover:bg-[var(--primary-hover)] transition"
        >
          جستجو
        </button>
      </form>

      {searchParams.get('q') && (
        <p className="text-sm text-[var(--muted)] mb-4">
          {results.length > 0
            ? `${results.length} نتیجه برای «${searchParams.get('q')}»`
            : `نتیجه‌ای برای «${searchParams.get('q')}» پیدا نشد.`}
        </p>
      )}

      <div className="space-y-2">
        {results.map((r) => {
          const Icon = TYPE_META[r.type].icon;
          return (
            <Link
              key={`${r.type}-${r.id}`}
              to={r.to}
              className="flex items-center gap-3 p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] transition"
            >
              <span className="shrink-0 w-9 h-9 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-bold text-sm truncate">{r.title}</span>
                <span className="block text-xs text-[var(--muted)] truncate">{r.subtitle}</span>
              </span>
              <span className="shrink-0 text-[11px] px-2 py-1 rounded-full bg-[var(--bg)] text-[var(--muted)]">
                {TYPE_META[r.type].label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
