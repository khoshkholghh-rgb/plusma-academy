import { BookOpen, Copy, Layers, Link as LinkIcon, Sparkles, UserCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext';
import { apiFetch } from '../lib/api';
import { usePageMeta } from '../lib/seo';

interface StorefrontCourse {
  id: string;
  title: string;
  price: string;
  priceNum: number;
  bannerImg: string;
}

interface StorefrontPackage {
  id: string;
  title: string;
  type: string;
  priceNum: number;
}

interface StorefrontMentorCard {
  sessionPriceToman: number;
  sessionDurationMin: number;
  completedSessionsCount: number;
  availableSlotCount: number;
}

interface Storefront {
  instructor: { id: string; name: string };
  courses: StorefrontCourse[];
  packages: StorefrontPackage[];
  mentorCard: StorefrontMentorCard | null;
}

function formatToman(n: number) {
  return n === 0 ? 'رایگان' : `${n.toLocaleString('fa-IR')} تومان`;
}

export function InstructorStorefrontPage() {
  const { instructorId = '' } = useParams();
  const { user } = useAcademy();
  const [data, setData] = useState<Storefront | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  usePageMeta({
    title: data ? `${data.instructor.name} | فروشگاه مدرس پلاسما آکادمی` : 'فروشگاه مدرس | پلاسما آکادمی',
    description: 'دوره‌ها، بسته‌های آموزشی و جلسات منتورینگ این مدرس را در یک صفحه ببینید.',
    path: `/instructors/${instructorId}/store`,
  });

  useEffect(() => {
    let active = true;
    setData(null);
    setNotFound(false);
    apiFetch<Storefront>(`/api/instructors/${instructorId}/storefront`)
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setNotFound(true);
      });
    return () => {
      active = false;
    };
  }, [instructorId]);

  const isOwner = user && (user.id === instructorId || user.role === 'admin');
  const referralLink = typeof window !== 'undefined' ? `${window.location.origin}/instructors/${instructorId}/store?ref=${instructorId}` : '';

  const handleCopy = () => {
    navigator.clipboard?.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (notFound) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-xl font-extrabold">مدرس یافت نشد</h1>
        <p className="text-xs text-[var(--muted)]">این صفحه فقط برای مدرسان واقعی و تایید شده پلاسما آکادمی فعال است.</p>
        <Link to="/instructors" className="inline-block text-xs font-bold text-[var(--primary)] hover:underline">
          مشاهده تیم آموزشی ←
        </Link>
      </div>
    );
  }

  if (!data) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-center text-xs text-[var(--muted)]">در حال بارگذاری...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)]">
          <Sparkles className="w-4 h-4" />
          <span>فروشگاه مدرس</span>
        </span>
        <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">{data.instructor.name}</h1>
        <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
          همه دوره‌ها، بسته‌های آموزشی و جلسات منتورینگ این مدرس در پلاسما آکادمی.
        </p>
      </div>

      {isOwner && (
        <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--primary)]/40 space-y-3">
          <h2 className="font-extrabold text-sm flex items-center gap-2">
            <LinkIcon className="w-4 h-4 text-[var(--primary)]" />
            <span>لینک معرفی اختصاصی شما</span>
          </h2>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            این لینک را با دانشجویان و مخاطبان خود به اشتراک بگذارید؛ از هر خریدی که از این طریق انجام شود، پورسانت معرفی
            واقعی برای شما در بخش «درآمد من» پورتال اساتید ثبت می‌شود.
          </p>
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={referralLink}
              className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[11px] font-mono"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-bold shrink-0"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copied ? 'کپی شد' : 'کپی لینک'}</span>
            </button>
          </div>
        </div>
      )}

      {data.mentorCard && (
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <UserCheck className="w-6 h-6 text-[var(--primary)]" />
            <div>
              <div className="font-extrabold text-sm">جلسه مشاوره خصوصی</div>
              <div className="text-xs text-[var(--muted)]">
                {formatToman(data.mentorCard.sessionPriceToman)} • {data.mentorCard.sessionDurationMin} دقیقه •{' '}
                {data.mentorCard.completedSessionsCount} جلسه برگزار شده
              </div>
            </div>
          </div>
          <Link
            to={`/mentors/${data.instructor.id}`}
            className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-bold shrink-0"
          >
            رزرو جلسه
          </Link>
        </div>
      )}

      <div className="space-y-4">
        <h2 className="font-extrabold text-base flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[var(--primary)]" />
          <span>دوره‌ها ({data.courses.length})</span>
        </h2>
        {data.courses.length === 0 ? (
          <p className="text-xs text-[var(--muted)]">این مدرس هنوز دوره منتشرشده‌ای ندارد.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.courses.map((c) => (
              <Link
                key={c.id}
                to={`/courses/${c.id}`}
                className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition space-y-2 block"
              >
                <div className="font-bold text-sm">{c.title}</div>
                <div className="text-xs text-[var(--primary)] font-bold">{c.price}</div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="font-extrabold text-base flex items-center gap-2">
          <Layers className="w-5 h-5 text-[var(--primary)]" />
          <span>بسته‌های آموزشی ({data.packages.length})</span>
        </h2>
        {data.packages.length === 0 ? (
          <p className="text-xs text-[var(--muted)]">این مدرس هنوز بسته آموزشی منتشرشده‌ای ندارد.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.packages.map((p) => (
              <Link
                key={p.id}
                to={`/packages/${p.id}`}
                className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition space-y-2 block"
              >
                <div className="font-bold text-sm">{p.title}</div>
                <div className="text-xs text-[var(--primary)] font-bold">{formatToman(p.priceNum)}</div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
