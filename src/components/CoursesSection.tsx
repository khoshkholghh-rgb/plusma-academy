import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { COURSES, type Course, type DepartmentId } from '../data/academyData';

interface CoursesSectionProps {
  onSelectCourse: (courseTitle: string) => void;
}

const DEPT_TABS: { id: DepartmentId; label: string }[] = [
  { id: 'all', label: 'همه دپارتمان‌ها' },
  { id: 'engineering', label: 'فنی و مهندسی' },
  { id: 'finance', label: 'مالی و حسابداری' },
  { id: 'general', label: 'عمومی و دیجیتال' },
];

export function CoursesSection({ onSelectCourse }: CoursesSectionProps) {
  const [selectedDept, setSelectedDept] = useState<DepartmentId>('all');
  const [query, setQuery] = useState('');
  const [expandedSyllabus, setExpandedSyllabus] = useState<string | null>(null);

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COURSES.filter((c) => {
      const matchesDept = selectedDept === 'all' || c.dept === selectedDept;
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q) ||
        c.deptLabel.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [selectedDept, query]);

  return (
    <section id="courses" className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-[var(--primary)]">
            سه دپارتمان، یک هدف: مهارت قابل استفاده
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold mt-1">دوره‌ها و دپارتمان‌های آکادمی</h2>
          <p className="text-sm text-[var(--muted)] mt-1">
            تمامی دوره‌های فعال با سرفصل، قالب برگزاری، شهریه شفاف و نوع گواهی در یک جا.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--muted)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جست‌وجوی دوره (مثلاً مالیات، اکسل...)"
              className="w-full sm:w-64 pr-9 pl-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--card)] text-xs sm:text-sm focus:outline-none focus:border-[var(--primary)]"
              aria-label="جست‌وجوی دوره"
            />
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="فیلتر دپارتمان">
            {DEPT_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedDept(tab.id)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  selectedDept === tab.id
                    ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                    : 'border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center text-sm text-[var(--muted)]">
          دوره‌ای با این عبارت یافت نشد. فیلتر را تغییر دهید.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCourses.map((course: Course) => {
            const isOpen = expandedSyllabus === course.id;
            return (
              <article
                key={course.id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 flex flex-col justify-between gap-4 hover:border-[var(--primary)] transition"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-md bg-[var(--primary)]/15 text-[var(--primary)] font-semibold">
                      {course.deptLabel}
                    </span>
                    <span className="text-[var(--muted)]">{course.format}</span>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-base leading-snug">{course.title}</h3>
                    {course.badge && (
                      <span className="shrink-0 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--warning)]/15 text-[var(--warning)]">
                        {course.badge}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[var(--muted)] leading-relaxed">{course.desc}</p>

                  <div className="text-[11px] text-[var(--muted)]">مدت دوره: {course.duration}</div>

                  <button
                    type="button"
                    onClick={() => setExpandedSyllabus(isOpen ? null : course.id)}
                    className="text-xs font-semibold text-[var(--primary)] hover:underline"
                    aria-expanded={isOpen}
                  >
                    {isOpen ? 'بستن سرفصل‌ها ▲' : 'مشاهده سرفصل‌ها ▼'}
                  </button>

                  {isOpen && (
                    <ul className="pt-1 pr-4 list-disc space-y-1 text-xs text-[var(--muted)]">
                      {course.syllabus.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="pt-3 border-t border-[var(--border)] space-y-3">
                  <div className="text-xs text-[var(--muted)]">گواهی: {course.cert}</div>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      {course.oldPrice && (
                        <span className="block text-[11px] line-through text-[var(--muted)]">
                          {course.oldPrice}
                        </span>
                      )}
                      <span className="font-bold text-sm">{course.price}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectCourse(course.title)}
                      className="px-3.5 py-2 rounded-xl bg-[var(--primary)] text-[var(--primary-fg)] text-xs font-semibold hover:opacity-90 transition"
                    >
                      انتخاب و ثبت‌نام
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
