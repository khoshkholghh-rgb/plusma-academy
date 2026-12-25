import { ArrowLeft, CheckCircle2, Scale, Search, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext';
import { type DepartmentId } from '../data/academyData';
import { usePageMeta } from '../lib/seo';

export function CoursesPage() {
  usePageMeta({
    title: 'دوره های تخصصی پلاسما آکادمی | آموزش مهارت محور',
    description: 'کاتالوگ دوره های تخصصی مهندسی، مالی، اداری و فناوری پلاسما آکادمی به همراه فیلتر حوزه، نحوه ارائه و قیمت.',
    path: '/courses',
  });
  const [searchParams, setSearchParams] = useSearchParams();
  const initialDept = (searchParams.get('dept') as DepartmentId) || 'all';
  const [dept, setDept] = useState<DepartmentId>(initialDept);
  const [deliveryFilter, setDeliveryFilter] = useState<'all' | 'دوره ضبط‌شده' | 'برخط' | 'حضوری'>('all');
  const [sort, setSort] = useState<'default' | 'price-asc' | 'price-desc'>('default');
  const [query, setQuery] = useState(() => searchParams.get('q') || '');

  const { publishedCourses, addToCart, compareIds, toggleCompare, setCompareOpen } = useAcademy();

  const handleDeptChange = (next: DepartmentId) => {
    setDept(next);
    if (next === 'all') setSearchParams({});
    else setSearchParams({ dept: next });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = publishedCourses.filter((c) => {
      const matchDept = dept === 'all' || c.dept === dept;
      const matchDelivery =
        deliveryFilter === 'all' ||
        c.deliveryType === deliveryFilter ||
        (deliveryFilter === 'دوره ضبط‌شده' && c.deliveryType === 'آفلاین ویدئویی') ||
        (deliveryFilter === 'برخط' && c.deliveryType === 'ترکیبی');
      const matchQ =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q) ||
        c.deptLabel.toLowerCase().includes(q);
      return matchDept && matchDelivery && matchQ;
    });

    if (sort === 'price-asc') return [...list].sort((a, b) => a.priceNum - b.priceNum);
    if (sort === 'price-desc') return [...list].sort((a, b) => b.priceNum - a.priceNum);
    return list;
  }, [publishedCourses, dept, deliveryFilter, sort, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="p-8 rounded-3xl bg-[var(--navy)] text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="text-xs font-bold text-[var(--primary)]">کاتالوگ کامل دوره ها</span>
          <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">دوره های تخصصی پلاسما آکادمی</h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            جست وجو، فیلتر بر اساس دپارتمان و قالب برگزاری، مقایسه همزمان تا ۳ دوره و افزودن به سبد ثبت نام.
          </p>
        </div>
        {compareIds.length > 0 && (
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--primary)] text-white text-xs font-bold shadow-lg"
          >
            <Scale className="w-4 h-4" />
            <span>مقایسه {compareIds.length} دوره انتخابی</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[var(--muted)] absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جست وجو در عنوان یا مهارت (مثلا مالیات، اکسل، کنترل کیفیت)..."
              className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[var(--muted)] shrink-0" />
            <select
              value={deliveryFilter}
              onChange={(e) => setDeliveryFilter(e.target.value as 'all' | 'دوره ضبط‌شده' | 'برخط' | 'حضوری')}
              className="w-full px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-semibold"
            >
              <option value="all">همه نوع ها (برخط، ضبط‌شده، حضوری)</option>
              <option value="دوره ضبط‌شده">دوره ضبط‌شده با پخش برخط</option>
              <option value="برخط">دوره های برخط (آنلاین)</option>
              <option value="حضوری">دوره های حضوری (اصفهان)</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as 'default' | 'price-asc' | 'price-desc')}
              className="w-full px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-semibold"
            >
              <option value="default">مرتب سازی پیش فرض</option>
              <option value="price-asc">شهریه: کم به زیاد</option>
              <option value="price-desc">شهریه: زیاد به کم</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: 'همه دپارتمان ها' },
              { id: 'engineering', label: 'فنی و مهندسی' },
              { id: 'finance', label: 'مالی و حسابداری' },
              { id: 'general', label: 'عمومی و دیجیتال' },
            ] as const
          ).map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => handleDeptChange(d.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                dept === d.id
                  ? 'bg-[var(--navy)] text-white'
                  : 'bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--fg)]'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((course) => {
          const isCompared = compareIds.includes(course.id);
          return (
            <article
              key={course.id}
              className="rounded-2xl bg-[var(--card)] border border-[var(--border)] overflow-hidden flex flex-col justify-between hover:shadow-lg transition"
            >
              <div>
                <div className="relative h-40 overflow-hidden">
                  <img src={course.bannerImg} alt={course.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--navy)]/85 via-transparent to-transparent" />
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-[var(--primary)] text-white text-[11px] font-bold">
                    {course.deptLabel}
                  </span>
                  {course.badge && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[var(--navy)]/90 text-white text-[11px] font-semibold">
                      {course.badge}
                    </span>
                  )}
                </div>

                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
                    <span>{course.format}</span>
                    <span>سطح: {course.level}</span>
                  </div>
                  <Link
                    to={`/courses/${course.id}`}
                    className="block font-extrabold text-base hover:text-[var(--primary)] transition"
                  >
                    {course.title}
                  </Link>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">{course.desc}</p>
                  <div className="text-xs text-[var(--muted)]">
                    مدت: <strong className="text-[var(--fg)]">{course.duration}</strong>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 pt-4 border-t border-[var(--border)] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    {course.oldPrice && (
                      <div className="text-[11px] text-[var(--muted)] line-through">{course.oldPrice}</div>
                    )}
                    <div className="font-extrabold text-sm text-[var(--primary)]">{course.price}</div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleCompare(course.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition ${
                      isCompared
                        ? 'border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]'
                        : 'border-[var(--border)] text-[var(--muted)] hover:text-[var(--fg)]'
                    }`}
                  >
                    {isCompared ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Scale className="w-3.5 h-3.5" />}
                    <span>{isCompared ? 'در مقایسه' : 'مقایسه'}</span>
                  </button>
                </div>

                <div className="flex gap-2">
                  <Link
                    to={`/courses/${course.id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-2.5 rounded-xl border border-[var(--border)] text-xs font-bold hover:border-[var(--primary)] transition"
                  >
                    <span>مشاهده سرفصل</span>
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => addToCart(course.id)}
                    className="flex-1 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold transition"
                  >
                    افزودن به سبد
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
