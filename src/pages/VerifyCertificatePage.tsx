import { Award, CheckCircle2, Search, XCircle } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext';
import { type CertificateRecord } from '../data/academyData';
import { usePageMeta } from '../lib/seo';

export function VerifyCertificatePage() {
  usePageMeta({
    title: 'استعلام و تایید اصالت گواهینامه | پلاسما آکادمی',
    description: 'استعلام آنلاین اصالت گواهینامه های صادرشده توسط پلاسما آکادمی با کد گواهینامه.',
    path: '/verify',
  });
  const { certificates, verifyCertificateCode } = useAcademy();
  const [searchParams] = useSearchParams();
  const [code, setCode] = useState(searchParams.get('code') || '');
  const [result, setResult] = useState<CertificateRecord | 'not-found' | null>(null);

  useEffect(() => {
    const q = searchParams.get('code');
    if (q) {
      setCode(q);
      verifyCertificateCode(q).then((found) => setResult(found || 'not-found'));
    }
  }, [searchParams, verifyCertificateCode]);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    const found = await verifyCertificateCode(code);
    setResult(found || 'not-found');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white space-y-3 text-center">
        <Award className="w-10 h-10 text-[var(--primary)] mx-auto" />
        <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">استعلام و تایید اصالت گواهینامه</h1>
        <p className="text-sm text-slate-300 max-w-xl mx-auto">
          کد یکتای درج شده روی گواهینامه پلاسما آکادمی را وارد کنید تا مشخصات دانش پژوه و دوره نمایش داده شود.
        </p>
      </div>

      <div className="p-6 sm:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-6">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="کد گواهینامه (مثلا PA-1405-1042)"
            dir="ltr"
            className="flex-1 px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
            required
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-sm transition"
          >
            <Search className="w-4 h-4" />
            <span>استعلام گواهی</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
          <span>کدهای نمونه برای آزمایش:</span>
          {certificates.slice(0, 4).map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => {
                setCode(c.code);
                setResult(c);
              }}
              className="px-2.5 py-1 rounded-lg bg-[var(--bg)] border border-[var(--border)] font-mono hover:border-[var(--primary)]"
            >
              {c.code}
            </button>
          ))}
        </div>

        {result === 'not-found' && (
          <div className="p-5 rounded-2xl bg-[var(--error)]/10 border border-[var(--error)]/30 flex items-center gap-3 text-sm">
            <XCircle className="w-6 h-6 text-[var(--error)] shrink-0" />
            <div>
              <div className="font-bold">گواهینامه ای با این کد یافت نشد</div>
              <div className="text-xs text-[var(--muted)] mt-0.5">لطفا کد را دقیق بررسی کنید یا با پشتیبانی آکادمی تماس بگیرید.</div>
            </div>
          </div>
        )}

        {result && result !== 'not-found' && (
          <div className="p-6 rounded-2xl bg-[var(--bg)] border border-[var(--success)]/40 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-extrabold text-[var(--success)]">
                <CheckCircle2 className="w-5 h-5" />
                <span>گواهینامه معتبر و تاییدشده</span>
              </div>
              <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[var(--card)]">{result.code}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[var(--muted)]">نام دانش پژوه:</span>{' '}
                <strong className="text-[var(--fg)]">{result.studentName}</strong>
              </div>
              <div>
                <span className="text-[var(--muted)]">تاریخ صدور:</span>{' '}
                <strong className="text-[var(--fg)]">{result.issueDate}</strong>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[var(--muted)]">عنوان دوره:</span>{' '}
                <strong className="text-[var(--fg)]">{result.courseTitle}</strong>
              </div>
              <div>
                <span className="text-[var(--muted)]">ساعت آموزش:</span>{' '}
                <strong className="text-[var(--fg)]">{result.hours}</strong>
              </div>
              <div>
                <span className="text-[var(--muted)]">نتیجه ارزیابی:</span>{' '}
                <strong className="text-[var(--fg)]">{result.grade}</strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
