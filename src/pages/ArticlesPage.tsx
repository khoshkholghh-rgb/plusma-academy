import { ArrowLeft, ArrowRight, BookOpen, Calendar, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MotionCard, Reveal } from '../components/MotionPrimitives';
import { useAcademy } from '../context/AcademyContext';
import { usePageMeta } from '../lib/seo';

export function ArticlesPage() {
  const { id } = useParams<{ id: string }>();
  const { publishedArticles } = useAcademy();
  const [category, setCategory] = useState('همه');
  const activeArticle = id ? publishedArticles.find((a) => a.id === id) : undefined;

  usePageMeta(
    id
      ? {
          title: activeArticle ? `${activeArticle.title} | مقالات پلاسما آکادمی` : 'مقاله مورد نظر یافت نشد | پلاسما آکادمی',
          description: activeArticle ? activeArticle.excerpt : 'این مقاله یافت نشد یا منتشر نشده است.',
          path: `/articles/${id}`,
          noindex: !activeArticle,
        }
      : {
          title: 'مقالات تخصصی مهندسی، مالی و ابزارهای داده | پلاسما آکادمی',
          description: 'دانشنامه و مقالات آموزشی پلاسما آکادمی در حوزه های مهندسی، مالی و ابزارهای داده که توسط تیم مدرسان منتشر می شوند.',
          path: '/articles',
        }
  );

  if (id) {
    const article = activeArticle;
    if (!article) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="font-extrabold text-2xl">مقاله مورد نظر یافت نشد</h1>
          <Link to="/articles" className="inline-block px-5 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold">
            بازگشت به مقالات
          </Link>
        </div>
      );
    }

    return (
      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <Link to="/articles" className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] hover:underline">
          <ArrowRight className="w-4 h-4" />
          <span>بازگشت به فهرست مقالات</span>
        </Link>

        <div className="space-y-4">
          <span className="px-3 py-1 rounded-lg bg-[var(--primary)]/15 text-[var(--primary)] text-xs font-bold">
            {article.category}
          </span>
          <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">{article.title}</h1>
          <div className="flex flex-wrap gap-4 text-xs text-[var(--muted)]">
            <span className="inline-flex items-center gap-1"><User className="w-3.5 h-3.5" /> {article.author}</span>
            <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {article.date}</span>
            <span className="inline-flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> {article.readTime}</span>
          </div>
        </div>

        <div className="rounded-3xl overflow-hidden border border-[var(--border)] h-64 sm:h-80">
          <img src={article.coverImg} alt={article.title} className="w-full h-full object-cover" />
        </div>

        <div className="p-6 sm:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4 text-[length:var(--pm-text-article)] leading-[var(--pm-lh-article)]">
          <p className="font-bold text-[var(--fg)]">{article.excerpt}</p>
          {article.content.map((para, idx) => (
            <p key={idx} className="text-[var(--muted)]">{para}</p>
          ))}
        </div>
      </article>
    );
  }

  const categories = ['همه', ...Array.from(new Set(publishedArticles.map((a) => a.category)))];
  const filtered = publishedArticles.filter((a) => category === 'همه' || a.category === category);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <Reveal>
        <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white space-y-3">
          <span className="text-xs font-bold text-[var(--primary)]">دانشنامه و مقالات پلاسما آکادمی</span>
          <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">مقالات تخصصی مهندسی، مالی و ابزارهای داده</h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            مطالب آموزشی کاربردی که توسط تیم مدرسان و تحریریه آکادمی منتشر می شوند (قابل مدیریت مستقیم از پنل مدیریت).
          </p>
        </div>
      </Reveal>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              category === cat ? 'bg-[var(--navy)] text-white' : 'bg-[var(--card)] border border-[var(--border)] text-[var(--muted)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filtered.map((art) => (
          <MotionCard
            key={art.id}
            className="rounded-2xl bg-[var(--card)] border border-[var(--border)] overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-lg transition"
          >
            <div>
              <div className="h-44 overflow-hidden">
                <img src={art.coverImg} alt={art.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="px-2.5 py-0.5 rounded bg-[var(--primary)]/15 text-[var(--primary)] font-bold">
                    {art.category}
                  </span>
                  <span className="text-[var(--muted)]">{art.readTime}</span>
                </div>
                <Link to={`/articles/${art.id}`} className="block font-extrabold text-base hover:text-[var(--primary)] transition">
                  {art.title}
                </Link>
                <p className="text-xs text-[var(--muted)] leading-relaxed">{art.excerpt}</p>
              </div>
            </div>
            <div className="px-6 pb-5 pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs">
              <span className="text-[var(--muted)]">{art.date}</span>
              <Link to={`/articles/${art.id}`} className="inline-flex items-center gap-1 font-bold text-[var(--primary)] hover:underline">
                <span>مطالعه مقاله</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </Link>
            </div>
          </MotionCard>
        ))}
      </div>
    </div>
  );
}
