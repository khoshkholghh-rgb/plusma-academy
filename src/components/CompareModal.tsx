import { Scale, X } from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';

export function CompareModal() {
  const { compareOpen, setCompareOpen, compareCourses, toggleCompare, addToCart } = useAcademy();

  if (!compareOpen || compareCourses.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      onClick={() => setCompareOpen(false)}
    >
      <div
        className="w-full max-w-4xl bg-[var(--card)] rounded-2xl border border-[var(--border)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 bg-[var(--navy)] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold">
            <Scale className="w-5 h-5 text-[var(--primary)]" />
            <span>مقایسه دوره ها ({compareCourses.length})</span>
          </div>
          <button type="button" onClick={() => setCompareOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-x-auto p-5">
          <table className="w-full text-sm text-right border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)]">
                <th className="py-3 px-3 text-xs text-[var(--muted)] font-semibold">شاخص مقایسه</th>
                {compareCourses.map((c) => (
                  <th key={c.id} className="py-3 px-3 font-bold min-w-[200px]">
                    <div className="flex items-center justify-between gap-2">
                      <span>{c.title}</span>
                      <button
                        type="button"
                        onClick={() => toggleCompare(c.id)}
                        className="text-xs text-[var(--muted)] hover:text-[var(--error)]"
                      >
                        حذف
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-xs">
              <tr>
                <td className="py-3 px-3 font-semibold text-[var(--muted)]">دپارتمان</td>
                {compareCourses.map((c) => (
                  <td key={c.id} className="py-3 px-3">{c.deptLabel}</td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-3 font-semibold text-[var(--muted)]">مدت و جلسات</td>
                {compareCourses.map((c) => (
                  <td key={c.id} className="py-3 px-3">{c.duration}</td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-3 font-semibold text-[var(--muted)]">قالب برگزاری</td>
                {compareCourses.map((c) => (
                  <td key={c.id} className="py-3 px-3">{c.format}</td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-3 font-semibold text-[var(--muted)]">سطح</td>
                {compareCourses.map((c) => (
                  <td key={c.id} className="py-3 px-3">{c.level}</td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-3 font-semibold text-[var(--muted)]">گواهینامه</td>
                {compareCourses.map((c) => (
                  <td key={c.id} className="py-3 px-3">{c.cert}</td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-3 font-semibold text-[var(--muted)]">شهریه</td>
                {compareCourses.map((c) => (
                  <td key={c.id} className="py-3 px-3 font-extrabold text-[var(--primary)]">{c.price}</td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-3" />
                {compareCourses.map((c) => (
                  <td key={c.id} className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => {
                        setCompareOpen(false);
                        addToCart(c.id);
                      }}
                      className="w-full py-2 rounded-xl bg-[var(--primary)] text-white font-bold"
                    >
                      افزودن به سبد
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
