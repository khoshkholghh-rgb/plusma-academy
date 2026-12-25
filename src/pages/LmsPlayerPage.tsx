import { Award, Clock, FlaskConical, Lock, Paperclip, PlayCircle, Printer, ShieldCheck } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext';
import { type CertificateRecord } from '../data/academyData';
import { apiFetch } from '../lib/api';
import { usePageMeta } from '../lib/seo';

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
}

export function LmsPlayerPage() {
  const { id } = useParams<{ id: string }>();
  const { courses, user } = useAcademy();
  const course = courses.find((c) => c.id === id);

  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [activeLesson, setActiveLesson] = useState<string>('');
  const [studentName, setStudentName] = useState(user?.name || '');
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [quizResult, setQuizResult] = useState<{
    score: number;
    passed: boolean;
    certificate?: CertificateRecord | null;
    certificateBlockedReason?: string | null;
  } | null>(null);
  const [qrUrl, setQrUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // Phase 19: real, access-controlled lesson video. accessError is set when
  // the server's hasLmsAccess check rejects us (not actually enrolled) --
  // in that case we show nothing else, not even the syllabus. lessonsWithVideo
  // lists only the lesson keys that actually have a real uploaded video, so
  // a lesson with none shows an honest "not uploaded yet" message instead
  // of a broken or fake player.
  const [accessError, setAccessError] = useState('');
  const [lessonsWithVideo, setLessonsWithVideo] = useState<Set<string>>(new Set());
  const [videoSrc, setVideoSrc] = useState('');
  const [videoLoading, setVideoLoading] = useState(false);
  const [watchProgress, setWatchProgress] = useState<Record<string, number>>({});
  const [resumePositions, setResumePositions] = useState<Record<string, number>>({});
  const [lessonError, setLessonError] = useState('');
  const [watermarkPos, setWatermarkPos] = useState<{ top: string; left: string }>({ top: '12%', left: '10%' });

  usePageMeta({
    title: course ? `محیط یادگیری: ${course.title} | پلاسما آکادمی` : 'محیط یادگیری | پلاسما آکادمی',
    description: 'سیستم مدیریت یادگیری پلاسما آکادمی: درس ها، تکمیل واقعی، آزمون زمان دار و صدور گواهینامه QR.',
    path: course ? `/lms/${course.id}` : '/lms',
    noindex: true,
  });

  useEffect(() => {
    if (!course) return;
    const firstTopic = course.syllabus[0]?.topics[0] || '';
    setActiveLesson(firstTopic);
    apiFetch<{
      completedLessons: string[];
      questions: QuizQuestion[];
      quizResult: { score: number; passed: boolean } | null;
      lessonVideoLessons: string[];
      lessonWatchProgress?: Record<string, { watchedPercent: number; lastPositionSec?: number }>;
    }>(`/api/lms/courses/${course.id}`)
      .then((res) => {
        setCompletedLessons(res.completedLessons || []);
        setQuestions(res.questions || []);
        setLessonsWithVideo(new Set(res.lessonVideoLessons || []));
        if (res.lessonWatchProgress) {
          const map: Record<string, number> = {};
          const posMap: Record<string, number> = {};
          Object.entries(res.lessonWatchProgress).forEach(([k, v]) => {
            map[k] = v?.watchedPercent || 0;
            if (v?.lastPositionSec) posMap[k] = v.lastPositionSec;
          });
          setWatchProgress(map);
          setResumePositions(posMap);
        }
        if (res.quizResult) setQuizResult(res.quizResult);
      })
      .catch((err: Error & { status?: number }) => {
        if (err.status === 401 || err.status === 403) {
          setAccessError(err.message || 'برای دسترسی به این دوره باید ابتدا ثبت نام یا خرید را تکمیل کنید.');
        }
      });
  }, [course]);

  // Moving watermark position rotation every 4 seconds
  useEffect(() => {
    if (!videoSrc) return;
    const positions = [
      { top: '10%', left: '8%' },
      { top: '14%', left: '62%' },
      { top: '72%', left: '12%' },
      { top: '68%', left: '58%' },
      { top: '42%', left: '36%' },
    ];
    let idx = 0;
    const timer = setInterval(() => {
      idx = (idx + 1) % positions.length;
      setWatermarkPos(positions[idx]);
    }, 4000);
    return () => clearInterval(timer);
  }, [videoSrc]);

  // Fetch a fresh short-lived streaming token whenever the active lesson
  // (identified by its "<chapterIndex>-<topicIndex>" key) changes and that
  // lesson actually has a real uploaded video -- see lessonsWithVideo above.
  useEffect(() => {
    if (!course || accessError) return;
    const activeKey = course.syllabus
      .flatMap((ch, ci) => ch.topics.map((t, ti) => ({ key: `${ci}-${ti}`, title: t })))
      .find((t) => t.title === activeLesson)?.key;
    if (!activeKey || !lessonsWithVideo.has(activeKey)) {
      setVideoSrc('');
      return;
    }
    setVideoLoading(true);
    setVideoSrc('');
    apiFetch<{ token: string }>(`/api/lms/courses/${course.id}/lessons/${activeKey}/video-token`)
      .then((res) => {
        setVideoSrc(`/api/stream/lesson-video?token=${encodeURIComponent(res.token)}`);
      })
      .catch(() => setVideoSrc(''))
      .finally(() => setVideoLoading(false));
  }, [course, activeLesson, lessonsWithVideo, accessError]);

  useEffect(() => {
    if (quizResult?.passed || questions.length === 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [quizResult, questions.length]);

  useEffect(() => {
    const code = quizResult?.certificate?.code;
    if (!code) return;
    QRCode.toDataURL(`https://academy.plusmaco.ir/verify?code=${code}`, { width: 140, margin: 1 })
      .then(setQrUrl)
      .catch(() => {});
  }, [quizResult]);

  if (!course) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">دوره یافت نشد</h1>
        <Link to="/courses" className="inline-block px-5 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold">
          بازگشت به کاتالوگ
        </Link>
      </div>
    );
  }

  if (accessError) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-[var(--error)]/10 text-[var(--error)] flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold">دسترسی به این محیط یادگیری ندارید</h1>
        <p className="text-sm text-[var(--muted)]">{accessError}</p>
        <Link
          to={`/courses/${course.id}`}
          className="inline-block px-5 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold"
        >
          مشاهده و خرید دوره
        </Link>
      </div>
    );
  }

  const allTopics = course.syllabus.flatMap((ch, ci) =>
    ch.topics.map((t, ti) => ({ key: `${ci}-${ti}`, title: t, chapter: ch.title }))
  );
  const activeKey = allTopics.find((t) => t.title === activeLesson)?.key || '';

  const reportWatchProgress = (key: string, pct: number, currentTimeSec?: number) => {
    if (!key) return;
    const rounded = Math.max(0, Math.min(100, Math.round(pct)));
    const prev = watchProgress[key] || 0;
    if (rounded <= prev || (rounded < 80 && rounded - prev < 10 && rounded < 100)) return;
    setWatchProgress((p) => ({ ...p, [key]: Math.max(p[key] || 0, rounded) }));
    if (currentTimeSec !== undefined) {
      setResumePositions((p) => ({ ...p, [key]: Math.round(currentTimeSec) }));
    }
    apiFetch<{ watchedPercent: number }>(`/api/lms/courses/${course.id}/lessons/${key}/watch`, {
      method: 'POST',
      body: JSON.stringify({ watchedPercent: rounded, currentTime: currentTimeSec }),
    }).catch(() => {});
  };

  const handleCompleteLesson = async (key: string) => {
    setLessonError('');
    try {
      const res = await apiFetch<{ completedLessons: string[] }>(`/api/lms/courses/${course.id}/complete-lesson`, {
        method: 'POST',
        body: JSON.stringify({ lessonKey: key }),
      });
      setCompletedLessons(res.completedLessons);
    } catch (err) {
      // Access lost mid-session (e.g. a refund) or <80% video watched -- surface the real gate
      const status = (err as Error & { status?: number }).status;
      if (status === 401 || status === 403) {
        setAccessError((err as Error).message || 'دسترسی شما به این دوره لغو شده است.');
        return;
      }
      setLessonError((err as Error).message || 'تکمیل درس با خطا مواجه شد.');
    }
  };

  const handleSubmitQuiz = async () => {
    setSubmitting(true);
    try {
      const res = await apiFetch<{
        score: number;
        passed: boolean;
        certificate: CertificateRecord | null;
        certificateBlockedReason?: string | null;
      }>(`/api/lms/courses/${course.id}/submit-quiz`, {
        method: 'POST',
        body: JSON.stringify({ answers, studentName }),
      });
      setQuizResult(res);
    } catch (err) {
      const status = (err as Error & { status?: number }).status;
      if (status === 401 || status === 403) {
        setAccessError((err as Error).message || 'دسترسی شما به این دوره لغو شده است.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const progressPct = Math.min(
    100,
    Math.round((completedLessons.length / Math.max(1, allTopics.length)) * 80) + (quizResult?.passed ? 20 : 0)
  );

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="no-print p-6 sm:p-8 rounded-3xl bg-[var(--navy)] text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <span className="text-xs font-bold text-[var(--primary)]">سامانه مدیریت یادگیری (LMS)</span>
          <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">{course.title}</h1>
          <div className="text-xs text-slate-300">پیشرفت واقعی بر اساس تکمیل درس ها و قبولی آزمون: {progressPct}٪</div>
        </div>
        <Link to="/dashboard" className="px-4 py-2.5 rounded-xl border border-white/20 text-xs font-bold hover:bg-white/10">
          بازگشت به داشبورد
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Curriculum Sidebar */}
        <aside className="no-print lg:col-span-4 p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
          <div className="flex items-center justify-between text-xs font-bold">
            <span>سرفصل و درس ها</span>
            <span className="text-[var(--primary)]">{completedLessons.length} از {allTopics.length}</span>
          </div>
          <div className="w-full h-2 rounded-full bg-[var(--bg)] overflow-hidden">
            <div className="h-full bg-[var(--primary)] transition-all" style={{ width: `${progressPct}%` }} />
          </div>
          {lessonError && (
            <div className="p-2.5 rounded-xl bg-[var(--error)]/10 text-[var(--error)] text-xs font-semibold">
              {lessonError}
            </div>
          )}

          <div className="space-y-3">
            {course.syllabus.map((ch, ci) => (
              <div key={ch.title} className="space-y-1.5">
                <div className="text-xs font-extrabold text-[var(--primary)]">{ch.title}</div>
                {ch.topics.map((topic, ti) => {
                  const key = `${ci}-${ti}`;
                  const done = completedLessons.includes(key);
                  return (
                    <div
                      key={key}
                      className={`p-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                        activeLesson === topic
                          ? 'border-[var(--primary)] bg-[var(--primary)]/10 font-bold'
                          : 'border-[var(--border)] bg-[var(--bg)]'
                      }`}
                    >
                      <button type="button" onClick={() => setActiveLesson(topic)} className="text-right flex-1">
                        {topic}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCompleteLesson(key)}
                        className={`shrink-0 px-2 py-1 rounded-lg text-[11px] font-bold ${
                          done ? 'bg-[var(--success)]/15 text-[var(--success)]' : 'bg-[var(--card)] border border-[var(--border)]'
                        }`}
                      >
                        {done ? 'تکمیل شد ✓' : 'ثبت تکمیل'}
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </aside>

        {/* Lesson Content + Timed Quiz + QR Certificate */}
        <div className="lg:col-span-8 space-y-8">
          <div className="no-print p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--primary)]">
              <div className="flex items-center gap-2">
                <PlayCircle className="w-4 h-4" />
                <span>درس فعال</span>
              </div>
              {activeKey && lessonsWithVideo.has(activeKey) && (
                <span className="text-[11px] px-2.5 py-0.5 rounded-lg bg-[var(--bg)] text-[var(--muted)]">
                  مشاهده ویدیو: {watchProgress[activeKey] || 0}٪ (حداقل ۸۰٪)
                </span>
              )}
            </div>
            <h2 className="text-xl font-extrabold">{activeLesson || course.title}</h2>
            <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">{course.desc}</p>

            {videoLoading && (
              <div className="rounded-2xl bg-[var(--navy)] text-white p-10 text-center text-xs text-slate-300">
                در حال آماده سازی ویدیو...
              </div>
            )}

            {!videoLoading && videoSrc && (
              <div className="relative rounded-2xl overflow-hidden bg-black">
                <video
                  key={videoSrc}
                  src={videoSrc}
                  controls
                  controlsList="nodownload"
                  disablePictureInPicture
                  onContextMenu={(e) => e.preventDefault()}
                  onLoadedMetadata={(e) => {
                    const el = e.currentTarget;
                    const saved = activeKey ? resumePositions[activeKey] || 0 : 0;
                    if (saved > 5 && el.duration > 0 && saved < el.duration - 5) {
                      el.currentTime = saved;
                    }
                  }}
                  onTimeUpdate={(e) => {
                    const el = e.currentTarget;
                    if (el.duration > 0 && activeKey) {
                      reportWatchProgress(activeKey, (el.currentTime / el.duration) * 100, el.currentTime);
                    }
                  }}
                  onEnded={() => {
                    if (activeKey) reportWatchProgress(activeKey, 100, 0);
                  }}
                  className="w-full max-h-[480px]"
                />
                {user && (
                  <div
                    className="pointer-events-none select-none absolute z-10 px-2.5 py-1 rounded bg-black/45 text-white/75 text-[11px] font-mono transition-all duration-700"
                    style={{ top: watermarkPos.top, left: watermarkPos.left }}
                  >
                    {user.name} • {user.id}
                  </div>
                )}
              </div>
            )}

            {!videoLoading && !videoSrc && (
              <div className="rounded-2xl overflow-hidden bg-[var(--navy)] text-white p-6 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs text-[var(--primary)] font-bold">
                    ویدیوی این درس هنوز توسط مدرس بارگذاری نشده است
                  </div>
                  <div className="text-sm font-bold">{activeLesson}</div>
                </div>
                <span className="text-xs px-3 py-1.5 rounded-lg bg-white/10">{course.duration}</span>
              </div>
            )}
          </div>

          {/* Server-Graded Timed Assessment */}
          <div className="no-print p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-extrabold text-lg">آزمون ارزیابی نهایی (تصحیح سمت سرور)</h2>
                <p className="text-xs text-[var(--muted)]">حد نصاب قبولی و صدور گواهینامه: ۶۶٪ • پاسخ ها در فرانت اند افشا نمی شوند.</p>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg)] font-mono text-xs font-bold">
                <Clock className="w-4 h-4 text-[var(--primary)]" />
                <span>{mins}:{secs}</span>
              </div>
            </div>

            {questions.map((q, qi) => (
              <div key={q.id} className="p-4 rounded-xl bg-[var(--bg)] space-y-2.5">
                <div className="font-bold text-xs">{qi + 1}. {q.question}</div>
                <div className="space-y-1.5">
                  {q.options.map((opt, oi) => (
                    <label key={opt} className="flex items-center gap-2 text-xs cursor-pointer p-2 rounded-lg hover:bg-[var(--card)]">
                      <input
                        type="radio"
                        name={q.id}
                        checked={answers[q.id] === oi}
                        onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                        className="accent-[var(--primary)]"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="نام درج روی گواهینامه (در صورت قبولی)"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
              />
              <button
                type="button"
                disabled={submitting || secondsLeft === 0}
                onClick={handleSubmitQuiz}
                className="px-6 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold disabled:opacity-60"
              >
                {submitting ? 'در حال تصحیح...' : 'ثبت نهایی و ارزیابی آزمون'}
              </button>
            </div>

            {quizResult && !quizResult.passed && (
              <div className="p-4 rounded-xl bg-[var(--error)]/10 border border-[var(--error)]/30 text-xs font-bold text-[var(--error)]">
                نمره شما: {quizResult.score}٪ — برای دریافت گواهینامه حداقل ۶۶٪ نیاز است. درس ها را مرور و مجددا تلاش کنید.
              </div>
            )}
            {quizResult?.passed && !quizResult.certificate && quizResult.certificateBlockedReason && (
              <div className="p-4 rounded-xl bg-[var(--primary)]/10 border border-[var(--primary)]/30 text-xs font-bold text-[var(--primary)]">
                نمره آزمون شما: {quizResult.score}٪ (قبول) — {quizResult.certificateBlockedReason}
              </div>
            )}
          </div>

          {/* Printable Certificate with QR Code */}
          {quizResult?.passed && quizResult.certificate && (
            <div className="p-8 rounded-3xl bg-white text-[#142B3B] border-4 border-[var(--navy)] space-y-5 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F7931E]">
                    <ShieldCheck className="w-4 h-4" />
                    <span>گواهینامه معتبر پلاسما آکادمی</span>
                  </div>
                  <h3 className="text-2xl font-extrabold">{quizResult.certificate.courseTitle}</h3>
                </div>
                {qrUrl && <img src={qrUrl} alt="QR استعلام گواهینامه" className="w-24 h-24 rounded-lg border border-slate-200" />}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-4 rounded-2xl">
                <div><span className="text-slate-500 block">فراگیر:</span><strong>{quizResult.certificate.studentName}</strong></div>
                <div><span className="text-slate-500 block">نتیجه:</span><strong>{quizResult.certificate.grade}</strong></div>
                <div><span className="text-slate-500 block">تاریخ صدور:</span><strong>{quizResult.certificate.issueDate}</strong></div>
                <div><span className="text-slate-500 block">شناسه یکتا:</span><strong className="font-mono">{quizResult.certificate.code}</strong></div>
              </div>

              <div className="no-print flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--navy)] text-white text-xs font-bold"
                >
                  <Printer className="w-4 h-4" />
                  <span>چاپ / دانلود PDF گواهینامه</span>
                </button>
                <Link
                  to={`/verify?code=${quizResult.certificate.code}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
                >
                  <Award className="w-4 h-4 text-[#F7931E]" />
                  <span>مشاهده در صفحه استعلام</span>
                </Link>
              </div>
            </div>
          )}

          <LabExercisesSection courseId={course.id} />
        </div>
      </div>
    </div>
  );
}

interface LabSubmission {
  id: string;
  status: 'pending' | 'reviewed';
  textAnswer: string;
  hasFile: boolean;
  fileOriginalName: string;
  instructorFeedback?: string;
  skillLevel?: number | null;
  submittedAt: string;
}

interface LabExercise {
  id: string;
  title: string;
  scenario: string;
  skillIds: string[];
  latestSubmission: LabSubmission | null;
}

// Phase 20: Plusma Lab -- real scenario exercises with real human feedback,
// not a code sandbox (most courses here aren't programming) and not
// another auto-graded quiz. The server never fabricates a skill level --
// only a reviewed submission shows feedback/level, so an unreviewed one
// honestly shows "در انتظار بررسی" and nothing more.
function LabExercisesSection({ courseId }: { courseId: string }) {
  const [exercises, setExercises] = useState<LabExercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Record<string, File | undefined>>({});
  const [submittingId, setSubmittingId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const load = () => {
    apiFetch<{ exercises: LabExercise[] }>(`/api/lms/courses/${courseId}/lab-exercises`)
      .then((res) => setExercises(res.exercises || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const handleSubmit = async (exerciseId: string) => {
    const textAnswer = (drafts[exerciseId] || '').trim();
    if (!textAnswer) return;
    setSubmittingId(exerciseId);
    setErrorMsg('');
    try {
      const form = new FormData();
      form.append('textAnswer', textAnswer);
      const file = files[exerciseId];
      if (file) form.append('file', file);
      await apiFetch(`/api/lms/courses/${courseId}/lab-exercises/${exerciseId}/submit`, {
        method: 'POST',
        body: form,
      });
      setDrafts((prev) => ({ ...prev, [exerciseId]: '' }));
      setFiles((prev) => ({ ...prev, [exerciseId]: undefined }));
      load();
    } catch (err) {
      setErrorMsg((err as Error).message || 'ثبت پاسخ ناموفق بود.');
    } finally {
      setSubmittingId('');
    }
  };

  if (loading || exercises.length === 0) return null;

  return (
    <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-5">
      <div className="flex items-center gap-2 text-xs font-bold text-[var(--primary)]">
        <FlaskConical className="w-4 h-4" />
        <span>آزمایشگاه پلاسما — تمرین سناریومحور</span>
      </div>
      <p className="text-xs text-[var(--muted)] leading-relaxed">
        به سناریوی واقعی زیر پاسخ دهید و در صورت نیاز فایل پیوست کنید. مدرس دوره پاسخ شما را بررسی و بازخورد واقعی
        می‌دهد؛ تا پیش از بررسی مدرس، هیچ سطح مهارتی ثبت نمی‌شود.
      </p>
      {errorMsg && <div className="text-xs font-bold text-[var(--error)]">{errorMsg}</div>}

      <div className="space-y-5">
        {exercises.map((ex) => {
          const sub = ex.latestSubmission;
          return (
            <div key={ex.id} className="p-4 rounded-2xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
              <div className="font-extrabold text-sm">{ex.title}</div>
              <p className="text-xs text-[var(--muted)] leading-relaxed whitespace-pre-wrap">{ex.scenario}</p>

              {sub && (
                <div className="p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">آخرین پاسخ شما</span>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                        sub.status === 'reviewed'
                          ? 'bg-[var(--success)]/15 text-[var(--success)]'
                          : 'bg-[var(--warning)]/15 text-[var(--warning)]'
                      }`}
                    >
                      {sub.status === 'reviewed' ? 'بررسی شده' : 'در انتظار بررسی مدرس'}
                    </span>
                  </div>
                  <p className="text-[var(--muted)] whitespace-pre-wrap">{sub.textAnswer}</p>
                  {sub.hasFile && (
                    <div className="flex items-center gap-1.5 text-[var(--primary)]">
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>{sub.fileOriginalName || 'فایل پیوست'}</span>
                    </div>
                  )}
                  {sub.status === 'reviewed' && (
                    <div className="pt-2 border-t border-[var(--border)] space-y-1">
                      <div className="font-bold text-[var(--primary)]">بازخورد مدرس:</div>
                      <p className="whitespace-pre-wrap">{sub.instructorFeedback}</p>
                      {typeof sub.skillLevel === 'number' && (
                        <div className="font-bold">سطح مهارت ثبت‌شده: {sub.skillLevel} از ۱۰</div>
                      )}
                    </div>
                  )}
                </div>
              )}

              <textarea
                value={drafts[ex.id] || ''}
                onChange={(e) => setDrafts((prev) => ({ ...prev, [ex.id]: e.target.value }))}
                placeholder="پاسخ خود به این سناریو را اینجا بنویسید..."
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-xs resize-y"
              />
              <div className="flex flex-wrap items-center gap-3">
                <label className="px-3 py-2 rounded-xl border border-[var(--border)] text-[11px] font-bold cursor-pointer">
                  {files[ex.id]?.name || 'پیوست فایل (اختیاری)'}
                  <input
                    type="file"
                    accept="image/*,.pdf,.docx,.xlsx"
                    className="hidden"
                    onChange={(e) => setFiles((prev) => ({ ...prev, [ex.id]: e.target.files?.[0] }))}
                  />
                </label>
                <button
                  type="button"
                  disabled={submittingId === ex.id || !(drafts[ex.id] || '').trim()}
                  onClick={() => handleSubmit(ex.id)}
                  className="px-5 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold disabled:opacity-60"
                >
                  {submittingId === ex.id ? 'در حال ارسال...' : 'ثبت پاسخ'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
