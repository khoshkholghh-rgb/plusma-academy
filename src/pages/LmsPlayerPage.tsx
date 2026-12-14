import { Award, Clock, Lock, PlayCircle, Printer, ShieldCheck } from 'lucide-react';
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
    }>(`/api/lms/courses/${course.id}`)
      .then((res) => {
        setCompletedLessons(res.completedLessons || []);
        setQuestions(res.questions || []);
        setLessonsWithVideo(new Set(res.lessonVideoLessons || []));
        if (res.quizResult) setQuizResult(res.quizResult);
      })
      .catch((err: Error & { status?: number }) => {
        if (err.status === 401 || err.status === 403) {
          setAccessError(err.message || 'برای دسترسی به این دوره باید ابتدا ثبت نام یا خرید را تکمیل کنید.');
        }
      });
  }, [course]);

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

  const handleCompleteLesson = async (key: string) => {
    try {
      const res = await apiFetch<{ completedLessons: string[] }>(`/api/lms/courses/${course.id}/complete-lesson`, {
        method: 'POST',
        body: JSON.stringify({ lessonKey: key }),
      });
      setCompletedLessons(res.completedLessons);
    } catch (err) {
      // Access lost mid-session (e.g. a refund) -- surface the real gate
      // instead of optimistically pretending the lesson was marked complete.
      const status = (err as Error & { status?: number }).status;
      if (status === 401 || status === 403) {
        setAccessError((err as Error).message || 'دسترسی شما به این دوره لغو شده است.');
        return;
      }
      setCompletedLessons((prev) => Array.from(new Set([...prev, key])));
    }
  };

  const handleSubmitQuiz = async () => {
    setSubmitting(true);
    try {
      const res = await apiFetch<{
        score: number;
        passed: boolean;
        certificate: CertificateRecord | null;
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
          <h1 className="text-2xl sm:text-3xl font-extrabold">{course.title}</h1>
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
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--primary)]">
              <PlayCircle className="w-4 h-4" />
              <span>درس فعال</span>
            </div>
            <h2 className="text-xl font-extrabold">{activeLesson || course.title}</h2>
            <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">{course.desc}</p>

            {videoLoading && (
              <div className="rounded-2xl bg-[var(--navy)] text-white p-10 text-center text-xs text-slate-300">
                در حال آماده سازی ویدیو...
              </div>
            )}

            {!videoLoading && videoSrc && (
              <video
                key={videoSrc}
                src={videoSrc}
                controls
                controlsList="nodownload"
                disablePictureInPicture
                onContextMenu={(e) => e.preventDefault()}
                className="w-full rounded-2xl bg-black max-h-[480px]"
              />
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
        </div>
      </div>
    </div>
  );
}
