import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface EnrollModalProps {
  courseTitle: string | null;
  onClose: () => void;
}

export function EnrollModal({ courseTitle, onClose }: EnrollModalProps) {
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (courseTitle) {
      setSubmittedId(null);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [courseTitle]);

  useEffect(() => {
    if (!courseTitle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [courseTitle, onClose]);

  if (!courseTitle) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const randomCode = Math.floor(100 + Math.random() * 900);
    setSubmittedId(`ACA-1405-${randomCode}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enroll-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 id="enroll-title" className="font-bold text-base">
            ثبت‌نام / درخواست مشاوره دوره
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[var(--bg)]"
            aria-label="بستن"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="text-xs text-[var(--muted)]">
          انتخاب شما: <strong className="text-[var(--fg)]">{courseTitle}</strong>
        </div>

        {submittedId ? (
          <div className="space-y-4">
            <div className="text-xs sm:text-sm p-4 rounded-xl bg-[var(--success)]/15 text-[var(--success)] border border-[var(--success)]/30 leading-relaxed">
              درخواست شما در پلاسما آکادمی با کد پیگیری{' '}
              <strong className="font-mono">{submittedId}</strong> ثبت شد. کارشناس آکادمی به‌زودی با شما تماس می‌گیرد.
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-[14px] border border-[var(--border)] bg-[var(--bg)] text-sm font-semibold"
            >
              بستن
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 text-sm">
            <div>
              <label className="block text-xs mb-1" htmlFor="student-name">
                نام و نام خانوادگی
              </label>
              <input
                ref={inputRef}
                id="student-name"
                type="text"
                required
                placeholder="مثلاً: علی محمدی"
                className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label className="block text-xs mb-1" htmlFor="student-phone">
                شماره تماس
              </label>
              <input
                id="student-phone"
                type="tel"
                required
                dir="ltr"
                placeholder="0913..."
                className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <label className="flex items-start gap-2 text-xs text-[var(--muted)] leading-relaxed">
              <input type="checkbox" required className="mt-1 accent-[var(--primary)]" />
              <span>شرایط ثبت‌نام، نوع گواهی و ضوابط بازگشت وجه پلاسما آکادمی را مطالعه کرده‌ام.</span>
            </label>

            <button
              type="submit"
              className="w-full py-2.5 rounded-[14px] bg-[var(--primary)] text-[var(--primary-fg)] font-semibold text-sm hover:opacity-90 transition"
            >
              تأیید و ثبت درخواست معتبر
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
