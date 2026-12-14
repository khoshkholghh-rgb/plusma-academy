import { Award, MessageCircle, Send, ThumbsUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAcademy } from '../context/AcademyContext';
import { apiFetch } from '../lib/api';

interface QAAnswer {
  id: string;
  authorName: string;
  isInstructor: boolean;
  body: string;
  createdAt: string;
  helpfulCount: number;
}

interface QAQuestion {
  id: string;
  courseId: string;
  authorName: string;
  title: string;
  body: string;
  createdAt: string;
  answers: QAAnswer[];
}

export function CourseQAPanel({ courseId }: { courseId: string }) {
  const { user } = useAcademy();
  const [questions, setQuestions] = useState<QAQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [newQuestion, setNewQuestion] = useState({ title: '', body: '' });
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});

  const load = () => {
    apiFetch<{ questions: QAQuestion[] }>(`/api/courses/${encodeURIComponent(courseId)}/questions`)
      .then((res) => setQuestions(res.questions))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const handleAsk = async () => {
    if (!newQuestion.title.trim()) {
      setError('عنوان سوال الزامی است.');
      return;
    }
    setPosting(true);
    setError('');
    try {
      await apiFetch(`/api/courses/${encodeURIComponent(courseId)}/questions`, {
        method: 'POST',
        body: JSON.stringify(newQuestion),
      });
      setNewQuestion({ title: '', body: '' });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ثبت سوال ناموفق بود.');
    } finally {
      setPosting(false);
    }
  };

  const handleAnswer = async (questionId: string) => {
    const body = answerDrafts[questionId];
    if (!body?.trim()) return;
    try {
      await apiFetch(`/api/courses/${encodeURIComponent(courseId)}/questions/${questionId}/answers`, {
        method: 'POST',
        body: JSON.stringify({ body }),
      });
      setAnswerDrafts((d) => ({ ...d, [questionId]: '' }));
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ثبت پاسخ ناموفق بود.');
    }
  };

  const handleHelpful = async (questionId: string, answerId: string) => {
    try {
      await apiFetch(`/api/courses/${encodeURIComponent(courseId)}/questions/${questionId}/answers/${answerId}/helpful`, {
        method: 'POST',
      });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ثبت رای مفید ناموفق بود.');
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-5">
      <h2 className="font-extrabold text-base flex items-center gap-2">
        <MessageCircle className="w-5 h-5 text-[var(--primary)]" />
        <span>پرسش و پاسخ انجمن ({questions.length})</span>
      </h2>

      {loading ? (
        <p className="text-xs text-[var(--muted)]">در حال بارگذاری...</p>
      ) : questions.length === 0 ? (
        <p className="text-xs text-[var(--muted)]">هنوز سوالی برای این دوره ثبت نشده است.</p>
      ) : (
        <div className="space-y-4">
          {questions.map((q) => (
            <div key={q.id} className="p-4 rounded-xl bg-[var(--bg)] space-y-3">
              <div>
                <div className="font-bold text-sm">{q.title}</div>
                {q.body && <p className="text-xs text-[var(--muted)] mt-1">{q.body}</p>}
                <div className="text-[11px] text-[var(--muted)] mt-1">پرسیده شده توسط {q.authorName}</div>
              </div>

              {q.answers.length > 0 && (
                <div className="space-y-2 pr-3 border-r-2 border-[var(--border)]">
                  {q.answers.map((a) => (
                    <div key={a.id} className="space-y-1">
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="font-bold">{a.authorName}</span>
                        {a.isInstructor && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--gold)]/15 text-[var(--gold)] text-[10px] font-bold">
                            <Award className="w-3 h-3" />
                            <span>مدرس</span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--muted)]">{a.body}</p>
                      {user && (
                        <button
                          type="button"
                          onClick={() => handleHelpful(q.id, a.id)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--muted)] hover:text-[var(--primary)]"
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span>مفید بود ({a.helpfulCount})</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {user && (
                <div className="flex gap-2 pt-1">
                  <input
                    value={answerDrafts[q.id] || ''}
                    onChange={(e) => setAnswerDrafts((d) => ({ ...d, [q.id]: e.target.value }))}
                    placeholder="پاسخ شما..."
                    className="flex-1 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleAnswer(q.id)}
                    className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-white text-xs font-bold shrink-0"
                  >
                    ارسال
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {error && <p className="text-xs text-[var(--error)]">{error}</p>}

      {user ? (
        <div className="p-4 rounded-xl bg-[var(--bg)] space-y-2.5">
          <div className="text-xs font-bold">سوال جدید بپرسید</div>
          <input
            value={newQuestion.title}
            onChange={(e) => setNewQuestion((f) => ({ ...f, title: e.target.value }))}
            placeholder="عنوان سوال"
            className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs"
          />
          <textarea
            value={newQuestion.body}
            onChange={(e) => setNewQuestion((f) => ({ ...f, body: e.target.value }))}
            placeholder="توضیح بیشتر (اختیاری)"
            rows={2}
            className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs"
          />
          <button
            type="button"
            onClick={handleAsk}
            disabled={posting}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--primary)] text-white text-xs font-bold disabled:opacity-60"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{posting ? 'در حال ارسال...' : 'ثبت سوال'}</span>
          </button>
        </div>
      ) : (
        <p className="text-xs text-[var(--muted)]">برای پرسیدن سوال یا پاسخ دادن، وارد حساب کاربری خود شوید.</p>
      )}
    </div>
  );
}
