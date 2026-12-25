import { Calendar, Clock, MapPin } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext';
import { CALENDAR_EVENTS } from '../data/academyData';
import { usePageMeta } from '../lib/seo';

export function CalendarPage() {
  usePageMeta({
    title: 'تقویم آموزشی و رویدادهای پلاسما آکادمی',
    description: 'زمان بندی دوره های حضوری اصفهان، دوره های آنلاین و وبینارهای رایگان پلاسما آکادمی.',
    path: '/calendar',
  });
  const [filter, setFilter] = useState<'همه' | 'در حال ثبت نام' | 'ثبت نام آزاد' | 'برگزار شده'>('همه');
  const { addToCart } = useAcademy();

  const today = new Date().toISOString().slice(0, 10);
  const enrichedEvents = CALENDAR_EVENTS.map((ev) => {
    const isPast = Boolean(ev.isoDate && ev.isoDate < today) || ev.status === 'برگزار شده';
    return {
      ...ev,
      isPast,
      effectiveStatus: isPast ? 'برگزار شده' : ev.status,
    };
  });

  const events = enrichedEvents.filter((ev) => filter === 'همه' || ev.effectiveStatus === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white space-y-3">
        <span className="text-xs font-bold text-[var(--primary)]">تقویم آموزشی و رویدادها</span>
        <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">زمان بندی دوره ها و کارگاه های آموزشی</h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          تاریخ شروع دوره های حضوری اصفهان، دوره های آنلاین، دوره های ضبط‌شده و آرشیو رویدادهای برگزارشده آکادمی.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['همه', 'در حال ثبت نام', 'ثبت نام آزاد', 'برگزار شده'] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              filter === status
                ? 'bg-[var(--navy)] text-white'
                : 'bg-[var(--card)] border border-[var(--border)] text-[var(--muted)]'
            }`}
          >
            {status === 'برگزار شده' ? 'آرشیو (برگزار شده)' : status}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {events.map((ev) => (
          <div
            key={ev.id}
            className={`p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex flex-col md:flex-row md:items-center justify-between gap-4 ${
              ev.isPast ? 'opacity-80' : ''
            }`}
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-md bg-[var(--primary)]/15 text-[var(--primary)] font-bold">
                  {ev.deptLabel}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-md font-semibold ${
                    ev.isPast
                      ? 'bg-slate-200 text-slate-700'
                      : 'bg-[var(--bg)] text-[var(--fg)]'
                  }`}
                >
                  {ev.isPast ? 'برگزار شده (آرشیو)' : ev.effectiveStatus}
                </span>
              </div>
              <h2 className="font-extrabold text-lg">{ev.title}</h2>
              <div className="flex flex-wrap gap-4 text-xs text-[var(--muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[var(--primary)]" />
                  {ev.isPast ? `تاریخ برگزاری: ${ev.startDate}` : `شروع: ${ev.startDate}`}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[var(--primary)]" />
                  {ev.schedule}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[var(--primary)]" />
                  {ev.format}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {ev.courseId && (
                <>
                  <Link
                    to={`/courses/${ev.courseId}`}
                    className="px-4 py-2.5 rounded-xl border border-[var(--border)] text-xs font-bold hover:border-[var(--primary)]"
                  >
                    مشاهده دوره مرتبط
                  </Link>
                  {ev.isPast ? (
                    <span className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-500 text-xs font-bold cursor-not-allowed">
                      مهلت ثبت نام پایان یافته
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => addToCart(ev.courseId!)}
                      className="px-4 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold"
                    >
                      رزرو و ثبت نام
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
