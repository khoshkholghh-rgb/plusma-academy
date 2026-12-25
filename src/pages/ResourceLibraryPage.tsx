import { BookOpen, Download, FileText, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AuthGate } from '../components/AuthGate';
import { Reveal } from '../components/MotionPrimitives';
import { apiFetch, getAuthToken } from '../lib/api';
import { usePageMeta } from '../lib/seo';

interface AcademyResource {
  id: string;
  title: string;
  description: string;
  category: string;
  courseId: string | null;
  courseTitle: string;
  fileOriginalName: string;
  sizeBytes: number;
  createdByName: string;
  createdAt: string;
}

function formatSize(bytes: number) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} کیلوبایت`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} مگابایت`;
}

// Phase 24: Knowledge Hub / Resource Library. Every item here is a real
// file a real instructor or admin uploaded -- a standalone resource
// (courseId null) is visible to any logged-in user; a course-tied resource
// is only ever returned by the backend when this user actually has real
// LMS access to that course (see resourceVisibleTo/hasLmsAccess in
// server.mjs). An empty list simply means nothing has been published yet.
function ResourceLibraryContent() {
  const [items, setItems] = useState<AcademyResource[] | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    apiFetch<{ resources: AcademyResource[] }>('/api/resources')
      .then((res) => setItems(res.resources))
      .catch(() => setItems([]));
  }, []);

  const handleDownload = async (resource: AcademyResource) => {
    setDownloadingId(resource.id);
    setErr('');
    try {
      const token = getAuthToken();
      const res = await fetch(`/api/resources/${resource.id}/download`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error('دانلود این فایل ناموفق بود.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = resource.fileOriginalName || resource.title;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setErr((e as Error).message || 'دانلود ناموفق بود.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Reveal>
        <div className="space-y-2">
          <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)] flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-[var(--primary)]" />
            کتابخانه منابع
          </h1>
          <p className="text-sm text-[var(--muted)]">
            فایل‌های تکمیلی واقعی -- راهنماها، چک‌لیست‌ها و اسلایدها -- برخی برای همه کارآموزان و برخی فقط برای
            دوره‌هایی که در آن‌ها ثبت‌نام کرده‌اید.
          </p>
        </div>
      </Reveal>

      {err && <p className="text-xs text-[var(--error)]">{err}</p>}

      {items === null ? (
        <div className="flex items-center gap-2 text-sm text-[var(--muted)] py-10 justify-center">
          <Loader2 className="w-4 h-4 animate-spin" />
          در حال بارگذاری...
        </div>
      ) : items.length === 0 ? (
        <div className="p-10 text-center rounded-2xl bg-[var(--card)] border border-[var(--border)] text-sm text-[var(--muted)]">
          هنوز منبعی منتشر نشده است.
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((r) => (
            <li
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--card)] border border-[var(--border)]"
            >
              <div className="flex items-start gap-3 min-w-0">
                <FileText className="w-5 h-5 text-[var(--primary)] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-sm font-extrabold flex items-center gap-2 flex-wrap">
                    <span>{r.title}</span>
                    <span className="px-1.5 py-0.5 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[10px] font-bold text-[var(--muted)]">
                      {r.category}
                    </span>
                    {r.courseId && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] text-[10px] font-bold">
                        {r.courseTitle}
                      </span>
                    )}
                  </div>
                  {r.description && <p className="text-xs text-[var(--muted)] mt-1">{r.description}</p>}
                  <div className="text-[10px] text-[var(--muted)] mt-1">
                    {r.fileOriginalName} {formatSize(r.sizeBytes) ? `• ${formatSize(r.sizeBytes)}` : ''}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleDownload(r)}
                disabled={downloadingId === r.id}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold shrink-0 disabled:opacity-60"
              >
                <Download className="w-3.5 h-3.5" />
                {downloadingId === r.id ? 'در حال دانلود...' : 'دانلود'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ResourceLibraryPage() {
  usePageMeta({
    title: 'کتابخانه منابع | پلاسما آکادمی',
    description: 'دسترسی به راهنماها، چک‌لیست‌ها و فایل‌های تکمیلی دوره‌های پلاسما آکادمی.',
    path: '/resources',
  });
  return (
    <AuthGate
      requiredRoles={['admin', 'instructor', 'student', 'employer']}
      title="کتابخانه منابع"
      subtitle="برای دسترسی به فایل‌های تکمیلی و منابع دوره‌ها، وارد حساب کاربری خود شوید."
    >
      {() => <ResourceLibraryContent />}
    </AuthGate>
  );
}
