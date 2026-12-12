import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  COURSES,
  DEFAULT_SITE_SETTINGS,
  INITIAL_ARTICLES,
  INITIAL_MEDIA_ASSETS,
  INITIAL_PODCASTS,
  INITIAL_VIDEOS,
  SAMPLE_CERTIFICATES,
  type ArticleItem,
  type CertificateRecord,
  type Course,
  type MediaAsset,
  type PodcastEpisode,
  type SiteSettings,
  type VideoLesson,
} from '../data/academyData';

interface AcademyContextValue {
  isDark: boolean;
  toggleTheme: () => void;
  // CMS collections
  courses: Course[];
  publishedCourses: Course[];
  addCourse: (course: Course) => void;
  updateCourseStatus: (id: string, status: 'published' | 'pending') => void;
  deleteCourse: (id: string) => void;
  podcasts: PodcastEpisode[];
  addPodcast: (ep: PodcastEpisode) => void;
  deletePodcast: (id: string) => void;
  videos: VideoLesson[];
  addVideo: (vid: VideoLesson) => void;
  deleteVideo: (id: string) => void;
  articles: ArticleItem[];
  publishedArticles: ArticleItem[];
  addArticle: (art: ArticleItem) => void;
  toggleArticlePublish: (id: string) => void;
  deleteArticle: (id: string) => void;
  mediaAssets: MediaAsset[];
  addMediaAsset: (asset: MediaAsset) => void;
  deleteMediaAsset: (id: string) => void;
  certificates: CertificateRecord[];
  addCertificate: (cert: CertificateRecord) => void;
  siteSettings: SiteSettings;
  updateSiteSettings: (next: SiteSettings) => void;
  coupons: Record<string, number>;
  addCoupon: (code: string, pct: number) => void;
  resetAllCmsData: () => void;
  // Cart & Compare & Student
  cartIds: string[];
  cartCourses: Course[];
  addToCart: (id: string) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  couponCode: string;
  discountPercent: number;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  compareIds: string[];
  compareCourses: Course[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  enrolledIds: string[];
  enrollInCourses: (ids: string[]) => void;
  lessonProgress: Record<string, number>;
  updateCourseProgress: (id: string, percent: number) => void;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  compareOpen: boolean;
  setCompareOpen: (v: boolean) => void;
}

const AcademyContext = createContext<AcademyContextValue | null>(null);

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AcademyProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('plusma_academy_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [courses, setCourses] = useState<Course[]>(() => loadStorage('pa_cms_courses_v2', COURSES));
  const [podcasts, setPodcasts] = useState<PodcastEpisode[]>(() => loadStorage('pa_cms_podcasts_v2', INITIAL_PODCASTS));
  const [videos, setVideos] = useState<VideoLesson[]>(() => loadStorage('pa_cms_videos_v2', INITIAL_VIDEOS));
  const [articles, setArticles] = useState<ArticleItem[]>(() => loadStorage('pa_cms_articles_v2', INITIAL_ARTICLES));
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>(() => loadStorage('pa_cms_media_v2', INITIAL_MEDIA_ASSETS));
  const [certificates, setCertificates] = useState<CertificateRecord[]>(() =>
    loadStorage('pa_cms_certs_v2', SAMPLE_CERTIFICATES)
  );
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() =>
    loadStorage('pa_cms_settings_v2', DEFAULT_SITE_SETTINGS)
  );
  const [coupons, setCoupons] = useState<Record<string, number>>(() =>
    loadStorage('pa_cms_coupons_v2', { PLUSMA15: 15, ACADEMY10: 10, TEAM20: 20 })
  );

  const [cartIds, setCartIds] = useState<string[]>(() => loadStorage('plusma_academy_cart', []));
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<string[]>(() =>
    loadStorage('plusma_academy_enrolled', ['qc-building-pro'])
  );
  const [lessonProgress, setLessonProgress] = useState<Record<string, number>>(() =>
    loadStorage('plusma_academy_progress', { 'qc-building-pro': 35 })
  );

  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('plusma_academy_theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem('pa_cms_courses_v2', JSON.stringify(courses));
      localStorage.setItem('pa_cms_podcasts_v2', JSON.stringify(podcasts));
      localStorage.setItem('pa_cms_videos_v2', JSON.stringify(videos));
      localStorage.setItem('pa_cms_articles_v2', JSON.stringify(articles));
      localStorage.setItem('pa_cms_media_v2', JSON.stringify(mediaAssets));
      localStorage.setItem('pa_cms_certs_v2', JSON.stringify(certificates));
      localStorage.setItem('pa_cms_settings_v2', JSON.stringify(siteSettings));
      localStorage.setItem('pa_cms_coupons_v2', JSON.stringify(coupons));
      localStorage.setItem('plusma_academy_cart', JSON.stringify(cartIds));
      localStorage.setItem('plusma_academy_enrolled', JSON.stringify(enrolledIds));
      localStorage.setItem('plusma_academy_progress', JSON.stringify(lessonProgress));
    } catch {
      // ignore quota errors
    }
  }, [
    courses,
    podcasts,
    videos,
    articles,
    mediaAssets,
    certificates,
    siteSettings,
    coupons,
    cartIds,
    enrolledIds,
    lessonProgress,
  ]);

  const toggleTheme = () => setIsDark((v) => !v);

  // CMS Actions
  const addCourse = (course: Course) => setCourses((prev) => [course, ...prev]);
  const updateCourseStatus = (id: string, status: 'published' | 'pending') =>
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
  const deleteCourse = (id: string) => setCourses((prev) => prev.filter((c) => c.id !== id));

  const addPodcast = (ep: PodcastEpisode) => setPodcasts((prev) => [ep, ...prev]);
  const deletePodcast = (id: string) => setPodcasts((prev) => prev.filter((p) => p.id !== id));

  const addVideo = (vid: VideoLesson) => setVideos((prev) => [vid, ...prev]);
  const deleteVideo = (id: string) => setVideos((prev) => prev.filter((v) => v.id !== id));

  const addArticle = (art: ArticleItem) => setArticles((prev) => [art, ...prev]);
  const toggleArticlePublish = (id: string) =>
    setArticles((prev) => prev.map((a) => (a.id === id ? { ...a, published: !a.published } : a)));
  const deleteArticle = (id: string) => setArticles((prev) => prev.filter((a) => a.id !== id));

  const addMediaAsset = (asset: MediaAsset) => setMediaAssets((prev) => [asset, ...prev]);
  const deleteMediaAsset = (id: string) => setMediaAssets((prev) => prev.filter((m) => m.id !== id));

  const addCertificate = (cert: CertificateRecord) => setCertificates((prev) => [cert, ...prev]);
  const updateSiteSettings = (next: SiteSettings) => setSiteSettings(next);
  const addCoupon = (code: string, pct: number) =>
    setCoupons((prev) => ({ ...prev, [code.trim().toUpperCase()]: pct }));

  const resetAllCmsData = () => {
    setCourses(COURSES);
    setPodcasts(INITIAL_PODCASTS);
    setVideos(INITIAL_VIDEOS);
    setArticles(INITIAL_ARTICLES);
    setMediaAssets(INITIAL_MEDIA_ASSETS);
    setCertificates(SAMPLE_CERTIFICATES);
    setSiteSettings(DEFAULT_SITE_SETTINGS);
    setCoupons({ PLUSMA15: 15, ACADEMY10: 10, TEAM20: 20 });
  };

  // Cart & Student Actions
  const addToCart = (id: string) => {
    setCartIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setCartOpen(true);
  };
  const removeFromCart = (id: string) => setCartIds((prev) => prev.filter((item) => item !== id));
  const clearCart = () => {
    setCartIds([]);
    setCouponCode('');
    setDiscountPercent(0);
  };

  const applyCoupon = (raw: string) => {
    const code = raw.trim().toUpperCase();
    if (!code) {
      setCouponCode('');
      setDiscountPercent(0);
      return { ok: false, message: 'کد تخفیف را وارد کنید.' };
    }
    const pct = coupons[code];
    if (!pct) {
      return { ok: false, message: 'کد تخفیف معتبر نیست. (نمونه فعال: PLUSMA15)' };
    }
    setCouponCode(code);
    setDiscountPercent(pct);
    return { ok: true, message: `تخفیف ${pct} درصدی با موفقیت اعمال شد.` };
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };
  const clearCompare = () => setCompareIds([]);

  const enrollInCourses = (ids: string[]) => {
    setEnrolledIds((prev) => Array.from(new Set([...prev, ...ids])));
    setLessonProgress((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        if (next[id] === undefined) next[id] = 10;
      });
      return next;
    });
  };

  const updateCourseProgress = (id: string, percent: number) => {
    setLessonProgress((prev) => ({ ...prev, [id]: Math.min(100, Math.max(0, percent)) }));
  };

  const publishedCourses = useMemo(
    () => courses.filter((c) => c.status !== 'pending'),
    [courses]
  );

  const publishedArticles = useMemo(
    () => articles.filter((a) => a.published),
    [articles]
  );

  const cartCourses = useMemo(
    () => courses.filter((c) => cartIds.includes(c.id)),
    [courses, cartIds]
  );

  const compareCourses = useMemo(
    () => courses.filter((c) => compareIds.includes(c.id)),
    [courses, compareIds]
  );

  return (
    <AcademyContext.Provider
      value={{
        isDark,
        toggleTheme,
        courses,
        publishedCourses,
        addCourse,
        updateCourseStatus,
        deleteCourse,
        podcasts,
        addPodcast,
        deletePodcast,
        videos,
        addVideo,
        deleteVideo,
        articles,
        publishedArticles,
        addArticle,
        toggleArticlePublish,
        deleteArticle,
        mediaAssets,
        addMediaAsset,
        deleteMediaAsset,
        certificates,
        addCertificate,
        siteSettings,
        updateSiteSettings,
        coupons,
        addCoupon,
        resetAllCmsData,
        cartIds,
        cartCourses,
        addToCart,
        removeFromCart,
        clearCart,
        couponCode,
        discountPercent,
        applyCoupon,
        compareIds,
        compareCourses,
        toggleCompare,
        clearCompare,
        enrolledIds,
        enrollInCourses,
        lessonProgress,
        updateCourseProgress,
        cartOpen,
        setCartOpen,
        compareOpen,
        setCompareOpen,
      }}
    >
      {children}
    </AcademyContext.Provider>
  );
}

export function useAcademy() {
  const ctx = useContext(AcademyContext);
  if (!ctx) throw new Error('useAcademy must be used inside AcademyProvider');
  return ctx;
}
