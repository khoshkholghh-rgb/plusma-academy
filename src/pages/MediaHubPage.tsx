import { Download, ExternalLink, Headphones, Pause, Play, PlaySquare, Presentation, Video, Volume2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MotionCard, Reveal } from '../components/MotionPrimitives';
import { useAcademy } from '../context/AcademyContext';
import { INITIAL_PODCASTS, INITIAL_VIDEOS, SLIDE_DECKS, type VideoLesson } from '../data/academyData';

export function MediaHubPage() {
  const { podcasts, videos, siteSettings } = useAcademy();

  const resolvedPodcasts = podcasts.map((p) => {
    const fallback = INITIAL_PODCASTS.find((ip) => ip.id === p.id);
    return p.audioUrl ? p : { ...p, audioUrl: fallback?.audioUrl || '', duration: fallback?.duration || p.duration };
  });

  const resolvedVideos = videos.map((v) => {
    const fallback = INITIAL_VIDEOS.find((iv) => iv.id === v.id);
    return v.videoUrl ? v : { ...v, videoUrl: fallback?.videoUrl || '', duration: fallback?.duration || v.duration };
  });

  const [activePodId, setActivePodId] = useState(resolvedPodcasts[0]?.id ?? '');
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState<1 | 1.25 | 1.5>(1);
  const [activeVideo, setActiveVideo] = useState<VideoLesson | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const activePod = resolvedPodcasts.find((p) => p.id === activePodId) || resolvedPodcasts[0];

  useEffect(() => {
    if (!isPlaying) return;
    if (activePod?.audioUrl && audioRef.current) {
      audioRef.current.playbackRate = speed;
      audioRef.current.play().catch(() => {});
      return;
    }
    const timer = setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 0.5 * speed));
    }, 500);
    return () => clearInterval(timer);
  }, [isPlaying, speed, activePod]);

  const togglePlay = () => {
    if (activePod?.audioUrl && audioRef.current) {
      if (isPlaying) audioRef.current.pause();
      else audioRef.current.play().catch(() => {});
    }
    setIsPlaying((v) => !v);
  };

  const selectEpisode = (id: string) => {
    setActivePodId(id);
    setProgress(0);
    setIsPlaying(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-14">
      {/* Header */}
      <Reveal>
        <div className="p-8 sm:p-10 rounded-3xl bg-[var(--navy)] text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <span className="text-xs font-bold text-[var(--primary)]">رسانه آموزشی پلاسما آکادمی</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">پادکست ها، ویدئوها و اسلایدهای آموزشی تخصصی</h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              گفت وگوهای صوتی، ویدئوهای آموزشی با نریشن فارسی و فایل های پاورپوینت برندشده در حوزه مهندسی، مالیات و ابزارهای دیجیتال.
            </p>
          </div>
          <a
            href={siteSettings.aparatUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#ED145B] hover:opacity-90 text-white text-xs font-bold shadow-lg transition"
          >
            <PlaySquare className="w-4 h-4" />
            <span>مشاهده کانال آپارات آکادمی</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </Reveal>

      {/* Interactive Podcast Studio Player */}
      {activePod && (
        <Reveal delay={0.05}>
          <section className="space-y-6">
            <div className="flex items-center gap-2">
              <Headphones className="w-6 h-6 text-[var(--primary)]" />
              <h2 className="text-2xl font-extrabold">پادکست پلاسما آکادمی</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Active Player */}
              <div className="lg:col-span-5 p-6 rounded-3xl bg-[var(--navy)] text-white space-y-5 shadow-xl">
                <div className="h-44 rounded-2xl overflow-hidden relative">
                  <img src={activePod.coverImg} alt={activePod.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--navy)] via-transparent to-transparent" />
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-[var(--primary)] text-white text-[11px] font-bold">
                    {activePod.category}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs text-slate-300">{activePod.host} • {activePod.date}</div>
                  <h3 className="font-extrabold text-lg leading-snug">{activePod.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{activePod.summary}</p>
                </div>

                {activePod.audioUrl && (
                  <audio
                    ref={audioRef}
                    src={activePod.audioUrl}
                    onTimeUpdate={(e) => {
                      const el = e.currentTarget;
                      if (el.duration) setProgress((el.currentTime / el.duration) * 100);
                    }}
                    onEnded={() => {
                      setIsPlaying(false);
                      setProgress(0);
                    }}
                    className="hidden"
                  />
                )}

                {/* Progress Bar */}
                <div className="space-y-2">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(progress)}
                    onChange={(e) => {
                      const nextPct = Number(e.target.value);
                      setProgress(nextPct);
                      if (audioRef.current && audioRef.current.duration) {
                        audioRef.current.currentTime = (nextPct / 100) * audioRef.current.duration;
                      }
                    }}
                    className="w-full accent-[var(--primary)] cursor-pointer"
                    aria-label="پیشرفت پخش پادکست"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                    <span>{Math.round(progress)}٪</span>
                    <span>{activePod.duration}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold transition"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{isPlaying ? 'توقف پخش' : 'پخش اپیزود'}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <Volume2 className="w-4 h-4 text-slate-300" />
                    {([1, 1.25, 1.5] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSpeed(s)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-mono ${
                          speed === s ? 'bg-[var(--primary)] text-white font-bold' : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Episode List */}
              <div className="lg:col-span-7 space-y-3">
                {resolvedPodcasts.map((ep) => {
                  const isCurrent = ep.id === activePod.id;
                  return (
                    <div
                      key={ep.id}
                      className={`p-4 rounded-2xl border transition flex items-center justify-between gap-4 ${
                        isCurrent
                          ? 'bg-[var(--card)] border-[var(--primary)] shadow-sm'
                          : 'bg-[var(--card)] border-[var(--border)] hover:border-[var(--primary)]/50'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="px-2 py-0.5 rounded bg-[var(--primary)]/15 text-[var(--primary)] font-bold">
                            {ep.category}
                          </span>
                          <span className="text-[var(--muted)]">{ep.duration}</span>
                          <span className="text-[var(--muted)]">• {ep.date}</span>
                        </div>
                        <h4 className="font-bold text-sm">{ep.title}</h4>
                        <p className="text-xs text-[var(--muted)] line-clamp-1">{ep.summary}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => selectEpisode(ep.id)}
                        className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition ${
                          isCurrent && isPlaying
                            ? 'bg-[var(--primary)] text-white'
                            : 'bg-[var(--bg)] text-[var(--fg)] hover:bg-[var(--primary)] hover:text-white'
                        }`}
                        aria-label={`پخش ${ep.title}`}
                      >
                        {isCurrent && isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </Reveal>
      )}

      {/* Educational Videos */}
      <Reveal delay={0.1}>
        <section className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Video className="w-6 h-6 text-[var(--primary)]" />
              <h2 className="text-2xl font-extrabold">ویدئوهای آموزشی و میکروکلاس ها</h2>
            </div>
            <a
              href={siteSettings.aparatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-[var(--primary)] hover:underline"
            >
              آرشیو کامل در آپارات ←
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {resolvedVideos.map((vid) => (
              <MotionCard
                key={vid.id}
                className="rounded-2xl bg-[var(--card)] border border-[var(--border)] overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-lg transition"
              >
                <div>
                  <div className="relative h-44 overflow-hidden group cursor-pointer" onClick={() => setActiveVideo(vid)}>
                    <img src={vid.coverImg} alt={vid.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                    <div className="absolute inset-0 bg-[var(--navy)]/40 flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full bg-[var(--primary)] text-white flex items-center justify-center shadow-lg">
                        <Play className="w-5 h-5" />
                      </span>
                    </div>
                    <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded bg-black/70 text-white text-[11px] font-mono">
                      {vid.duration}
                    </span>
                    <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded bg-[var(--navy)]/90 text-white text-[11px] font-bold">
                      {vid.deptLabel}
                    </span>
                  </div>
                  <div className="p-5 space-y-2">
                    <h3 className="font-extrabold text-base">{vid.title}</h3>
                    <p className="text-xs text-[var(--muted)] leading-relaxed">{vid.desc}</p>
                  </div>
                </div>
                <div className="px-5 pb-5 pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveVideo(vid)}
                    className="font-bold text-[var(--primary)] hover:underline"
                  >
                    تماشای آنلاین
                  </button>
                  <a
                    href={vid.aparatUrl || siteSettings.aparatUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--muted)] hover:text-[var(--fg)] inline-flex items-center gap-1"
                  >
                    <span>آپارات</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </MotionCard>
            ))}
          </div>
        </section>
      </Reveal>

      {/* Branded PowerPoint Slide Decks */}
      <Reveal delay={0.14}>
        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <Presentation className="w-6 h-6 text-[var(--primary)]" />
            <h2 className="text-2xl font-extrabold">اسلایدها و پاورپوینت های آموزشی (PPTX)</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SLIDE_DECKS.map((deck) => (
              <MotionCard
                key={deck.id}
                className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-2.5 py-0.5 rounded-md bg-[var(--navy)] text-white font-semibold">
                      {deck.deptLabel}
                    </span>
                    <span className="text-[var(--muted)]">{deck.slidesCount} اسلاید برندشده</span>
                  </div>
                  <h3 className="font-extrabold text-base leading-snug">{deck.title}</h3>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">{deck.desc}</p>
                </div>

                <a
                  href={deck.fileUrl}
                  download
                  className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold transition"
                >
                  <Download className="w-4 h-4" />
                  <span>دانلود فایل پاورپوینت (PPTX)</span>
                </a>
              </MotionCard>
            ))}
          </div>
        </section>
      </Reveal>

      {/* Video Player Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="w-full max-w-3xl rounded-2xl bg-[var(--card)] border border-[var(--border)] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-[var(--navy)] text-white flex items-center justify-between">
              <span className="font-bold text-sm">{activeVideo.title}</span>
              <button type="button" onClick={() => setActiveVideo(null)} className="p-1 rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {activeVideo.videoUrl ? (
                <video src={activeVideo.videoUrl} controls className="w-full rounded-xl bg-black max-h-[420px]" />
              ) : (
                <div className="relative rounded-xl overflow-hidden bg-[var(--navy)] text-white p-8 text-center space-y-4">
                  <img
                    src={activeVideo.coverImg}
                    alt={activeVideo.title}
                    className="w-full h-56 object-cover rounded-xl opacity-45"
                  />
                  <div className="space-y-2">
                    <p className="text-sm font-bold">پخش مستقیم ویدئو در کانال رسمی آپارات پلاسما آکادمی</p>
                    <p className="text-xs text-slate-300">{activeVideo.desc}</p>
                    <a
                      href={activeVideo.aparatUrl || siteSettings.aparatUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ED145B] text-white text-xs font-bold"
                    >
                      <PlaySquare className="w-4 h-4" />
                      <span>تماشا در آپارات</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
