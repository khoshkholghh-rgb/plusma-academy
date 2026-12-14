import { CheckCircle2, ClipboardList, Clock, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AuthGate } from '../components/AuthGate';
import { apiFetch } from '../lib/api';
import { usePageMeta } from '../lib/seo';

interface AssessmentSummary {
  id: string;
  title: string;
  type: string;
  dept: string;
  durationMin: number;
  skillIds: string[];
  questionCount: number;
}

interface AssessmentQuestion {
  id: string;
  text: string;
  options: string[];
}

interface AssessmentDetail {
  id: string;
  title: string;
  durationMin: number;
  questions: AssessmentQuestion[];
}

interface SubmitResult {
  score: number;
  total: number;
  passed: boolean;
  correctAnswers: Record<string, number>;
}

function TakeAssessment({ summary, onClose }: { summary: AssessmentSummary; onClose: () => void }) {
  const [detail, setDetail] = useState<AssessmentDetail | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<AssessmentDetail>(`/api/assessments/${summary.id}`)
      .then(setDetail)
      .catch((err) => setError(err.message));
  }, [summary.id]);

  const handleSubmit = async () => {
    if (!detail) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await apiFetch<SubmitResult>(`/api/assessments/${summary.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ثبت پاسخ‌ها.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-black text-lg">{summary.title}</h3>
        <button type="button" onClick={onClose} className="text-xs text-[var(--muted)] hover:text-[var(--fg)]">
          بستن
        </button>
      </div>

      {error && <p className="text-sm text-[var(--error)]">{error}</p>}

      {!detail && !error && <p className="text-sm text-[var(--muted)]">در حال بارگذاری سوالات…</p>}

      {detail && !result && (
        <div className="space-y-5">
          {detail.questions.map((q, idx) => (
            <div key={q.id}>
              <p className="font-semibold text-sm mb-2">
                {idx + 1}. {q.text}
              </p>
              <div className="space-y-1.5">
                {q.options.map((opt, optIdx) => (
                  <label
                    key={optIdx}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm cursor-pointer transition ${
                      answers[q.id] === optIdx
                        ? 'border-[var(--primary)] bg-[var(--primary)]/10'
                        : 'border-[var(--border)] hover:border-[var(--primary)]/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      className="accent-[var(--primary)]"
                      checked={answers[q.id] === optIdx}
                      onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting || Object.keys(answers).length < detail.questions.length}
            className="w-full py-2.5 rounded-xl bg-[var(--primary)] text-white text-sm font-bold disabled:opacity-50 hover:bg-[var(--primary-hover)] transition"
          >
            {submitting ? 'در حال ثبت…' : 'ثبت پاسخ‌ها'}
          </button>
        </div>
      )}

      {result && (
        <div className="space-y-3">
          <div
            className={`flex items-center gap-3 p-4 rounded-xl ${
              result.passed ? 'bg-[var(--success)]/10 text-[var(--success)]' : 'bg-[var(--error)]/10 text-[var(--error)]'
            }`}
          >
            {result.passed ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
            <span className="font-bold text-sm">
              {result.score} از {result.total} پاسخ درست — {result.passed ? 'قبول شدید' : 'قبول نشدید'}
            </span>
          </div>
          <p className="text-xs text-[var(--muted)]">
            نتیجه این ارزیابی به‌صورت خودکار در نمودار مهارت و پروفایل حرفه‌ای شما به‌عنوان شواهد واقعی ثبت شد.
          </p>
        </div>
      )}
    </div>
  );
}

function AssessmentCenterContent() {
  const [assessments, setAssessments] = useState<AssessmentSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ assessments: AssessmentSummary[] }>('/api/assessments')
      .then((res) => setAssessments(res.assessments))
      .catch(() => setAssessments([]));
  }, []);

  const active = assessments.find((a) => a.id === activeId);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-black mb-2">مرکز ارزیابی مهارت</h1>
        <p className="text-sm text-[var(--muted)]">
          آزمون‌های مهارتی مستقل از دوره؛ قبولی در هر آزمون به‌عنوان شواهد واقعی در نمودار مهارت شما ثبت می‌شود.
        </p>
      </div>

      {active ? (
        <TakeAssessment summary={active} onClose={() => setActiveId(null)} />
      ) : (
        <div className="space-y-3">
          {assessments.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between gap-3 p-4 rounded-xl border border-[var(--border)] bg-[var(--card)]"
            >
              <div className="flex items-center gap-3">
                <span className="shrink-0 w-10 h-10 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                  <ClipboardList className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-bold text-sm">{a.title}</p>
                  <p className="text-xs text-[var(--muted)] flex items-center gap-1.5 mt-0.5">
                    <Clock className="w-3 h-3" /> {a.durationMin} دقیقه · {a.questionCount} سوال
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveId(a.id)}
                className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-bold hover:bg-[var(--primary-hover)] transition shrink-0"
              >
                شروع آزمون
              </button>
            </div>
          ))}
          {assessments.length === 0 && (
            <p className="text-sm text-[var(--muted)]">در حال حاضر آزمونی فعال نیست.</p>
          )}
        </div>
      )}
    </div>
  );
}

export function AssessmentCenterPage() {
  usePageMeta({
    title: 'مرکز ارزیابی مهارت | پلاسما آکادمی',
    description: 'آزمون‌های مهارتی مستقل از دوره که نتیجه آن‌ها در نمودار مهارت شما ثبت می‌شود.',
    path: '/assessments',
    noindex: true,
  });

  return (
    <AuthGate
      requiredRoles={['admin', 'instructor', 'student', 'employer']}
      title="مرکز ارزیابی مهارت"
      subtitle="برای شرکت در آزمون‌های مهارتی و ثبت نتیجه در نمودار مهارت خود، وارد حساب کاربری شوید."
    >
      {() => <AssessmentCenterContent />}
    </AuthGate>
  );
}
