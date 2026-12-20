import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  COURSES,
  DEFAULT_SITE_SETTINGS,
  INITIAL_ARTICLES,
  INITIAL_JOBS,
  INITIAL_MEDIA_ASSETS,
  INITIAL_PODCASTS,
  INITIAL_VIDEOS,
  type ArticleItem,
  type CertificateRecord,
  type Course,
  type JobPosting,
  type MediaAsset,
  type PodcastEpisode,
  type SiteSettings,
  type VideoLesson,
} from '../data/academyData';
import { apiFetch, getActiveReferralCode, getAuthToken, setAuthToken } from '../lib/api';

export interface ResumeData {
  fullName: string;
  headline: string;
  city: string;
  phone: string;
  email: string;
  summary: string;
  education: string;
  experience: string;
  skills: string[];
  targetRole: string;
  collaborationType: string;
  visibleToEmployers: boolean;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'instructor' | 'student' | 'employer';
}

export interface PaymentInfo {
  provider: string;
  configured: boolean;
}

interface AcademyContextValue {
  isDark: boolean;
  toggleTheme: () => void;
  apiOnline: boolean;
  bootstrapLoading: boolean;
  bootstrapError: string | null;
  retryBootstrap: () => Promise<void>;
  paymentInfo: PaymentInfo;
  // Auth
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (
    name: string,
    email: string,
    password: string,
    role?: 'student' | 'instructor' | 'employer'
  ) => Promise<AuthUser>;
  sendOtp: (phone: string) => Promise<{ ok: boolean; phone: string; expiresInSec: number; devCode?: string }>;
  verifyOtp: (
    phone: string,
    code: string,
    name?: string,
    role?: 'student' | 'instructor' | 'employer'
  ) => Promise<AuthUser>;
  logout: () => void;
  // CMS collections
  courses: Course[];
  publishedCourses: Course[];
  addCourse: (course: Course) => Promise<void>;
  updateCourseStatus: (id: string, status: 'published' | 'pending') => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;
  submitCourseForReview: (id: string) => Promise<void>;
  reviewCourse: (id: string, decision: 'approve' | 'reject', reason?: string) => Promise<void>;
  podcasts: PodcastEpisode[];
  addPodcast: (ep: PodcastEpisode) => Promise<void>;
  deletePodcast: (id: string) => Promise<void>;
  videos: VideoLesson[];
  addVideo: (vid: VideoLesson) => Promise<void>;
  deleteVideo: (id: string) => Promise<void>;
  articles: ArticleItem[];
  publishedArticles: ArticleItem[];
  addArticle: (art: ArticleItem) => Promise<void>;
  toggleArticlePublish: (id: string) => Promise<void>;
  deleteArticle: (id: string) => Promise<void>;
  mediaAssets: MediaAsset[];
  uploadMediaFile: (file: File) => Promise<MediaAsset>;
  deleteMediaAsset: (id: string) => Promise<void>;
  certificates: CertificateRecord[];
  addCertificate: (cert: CertificateRecord) => Promise<void>;
  verifyCertificateCode: (code: string) => Promise<CertificateRecord | null>;
  siteSettings: SiteSettings;
  updateSiteSettings: (next: SiteSettings) => Promise<void>;
  coupons: Record<string, number>;
  addCoupon: (code: string, pct: number) => Promise<void>;
  loadAdminOverview: () => Promise<void>;
  // V2 Career & Resume
  jobs: JobPosting[];
  resumeData: ResumeData;
  updateResumeData: (next: ResumeData) => void;
  myApplications: Array<{ trackingCode: string; jobTitle: string; status: string; date: string }>;
  addMyApplication: (app: { trackingCode: string; jobTitle: string; status: string; date: string }) => void;
  // Cart & Compare & Student
  cartIds: string[];
  cartCourses: Course[];
  addToCart: (id: string) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  couponCode: string;
  discountPercent: number;
  applyCoupon: (code: string) => Promise<{ ok: boolean; message: string }>;
  checkoutOrder: (payload: { fullName: string; phone: string; mode: string }) => Promise<{
    paymentUrl: string | null;
    isSandbox: boolean;
    refId?: string;
  }>;
  verifyGatewayCallback: (
    orderId: string,
    authority: string,
    status?: string | null
  ) => Promise<{ ok: boolean; refId?: string; message: string }>;
  compareIds: string[];
  compareCourses: Course[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  enrolledIds: string[];
  markCoursesEnrolled: (courseIds: string[]) => void;
  lessonProgress: Record<string, number>;
  updateCourseProgress: (id: string, percent: number) => Promise<void>;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  compareOpen: boolean;
  setCompareOpen: (v: boolean) => void;
}

const AcademyContext = createContext<AcademyContextValue | null>(null);

export function AcademyProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('plusma_academy_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [apiOnline, setApiOnline] = useState(false);
  const [bootstrapLoading, setBootstrapLoading] = useState(true);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo>({ provider: 'mock', configured: false });
  const [user, setUser] = useState<AuthUser | null>(null);

  const [courses, setCourses] = useState<Course[]>(COURSES);
  const [podcasts, setPodcasts] = useState<PodcastEpisode[]>(INITIAL_PODCASTS);
  const [videos, setVideos] = useState<VideoLesson[]>(INITIAL_VIDEOS);
  const [articles, setArticles] = useState<ArticleItem[]>(INITIAL_ARTICLES);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>(INITIAL_MEDIA_ASSETS);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [coupons, setCoupons] = useState<Record<string, number>>({});

  const [cartIds, setCartIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('plusma_academy_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [lessonProgress, setLessonProgress] = useState<Record<string, number>>({});

  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);

  const [jobs, setJobs] = useState<JobPosting[]>(INITIAL_JOBS);
  const [resumeData, setResumeData] = useState<ResumeData>(() => {
    try {
      const saved = localStorage.getItem('pa_v2_resume');
      return saved
        ? JSON.parse(saved)
        : {
            fullName: '',
            headline: 'کارشناس مهندسی و مالی ساخت',
            city: 'اصفهان',
            phone: '',
            email: '',
            summary: '',
            education: '',
            experience: '',
            skills: ['Excel پیشرفته', 'کنترل هزینه', 'WBS'],
            targetRole: 'کارشناس کنترل پروژه',
            collaborationType: 'تمام وقت',
            visibleToEmployers: false,
          };
    } catch {
      return {
        fullName: '',
        headline: '',
        city: 'اصفهان',
        phone: '',
        email: '',
        summary: '',
        education: '',
        experience: '',
        skills: ['Excel پیشرفته'],
        targetRole: '',
        collaborationType: 'تمام وقت',
        visibleToEmployers: false,
      };
    }
  });
  const [myApplications, setMyApplications] = useState<Array<{ trackingCode: string; jobTitle: string; status: string; date: string }>>(() => {
    try {
      const saved = localStorage.getItem('pa_v2_apps');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const updateResumeData = (next: ResumeData) => {
    setResumeData(next);
    try {
      localStorage.setItem('pa_v2_resume', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const addMyApplication = (app: { trackingCode: string; jobTitle: string; status: string; date: string }) => {
    setMyApplications((prev) => {
      const next = [app, ...prev];
      try {
        localStorage.setItem('pa_v2_apps', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Bootstrap from backend API
  const bootstrap = useCallback(async () => {
    setBootstrapLoading(true);
    setBootstrapError(null);
    try {
      const data = await apiFetch<{
        courses: Course[];
        podcasts: PodcastEpisode[];
        videos: VideoLesson[];
        articles: ArticleItem[];
        jobs?: JobPosting[];
        siteSettings: SiteSettings;
        payment: PaymentInfo;
        user: AuthUser | null;
        enrolledIds: string[];
        lessonProgress: Record<string, number>;
      }>('/api/bootstrap');

      setApiOnline(true);
      setCourses(data.courses);
      setPodcasts(data.podcasts);
      setVideos(data.videos);
      setArticles(data.articles);
      if (data.jobs) setJobs(data.jobs);
      setSiteSettings(data.siteSettings);
      setPaymentInfo(data.payment);
      if (data.user) {
        setUser(data.user);
        setEnrolledIds(data.enrolledIds || []);
        setLessonProgress(data.lessonProgress || {});
      }
    } catch (err) {
      setApiOnline(false);
      setBootstrapError(err instanceof Error ? err.message : 'خطا در برقراری ارتباط با سرور');
    } finally {
      setBootstrapLoading(false);
    }
  }, []);

  const retryBootstrap = useCallback(async () => {
    await bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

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
      localStorage.setItem('plusma_academy_cart', JSON.stringify(cartIds));
    } catch {
      // ignore
    }
  }, [cartIds]);

  const toggleTheme = () => setIsDark((v) => !v);

  // Auth
  const login = async (email: string, password: string) => {
    const res = await apiFetch<{
      token: string;
      user: AuthUser;
      enrolledIds: string[];
      lessonProgress: Record<string, number>;
    }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(res.token);
    setUser(res.user);
    if (res.enrolledIds) setEnrolledIds(res.enrolledIds);
    if (res.lessonProgress) setLessonProgress(res.lessonProgress);
    return res.user;
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role: 'student' | 'instructor' | 'employer' = 'student'
  ) => {
    const res = await apiFetch<{
      token: string;
      user: AuthUser;
    }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role }),
    });
    setAuthToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const sendOtp = async (phone: string) => {
    return apiFetch<{ ok: boolean; phone: string; expiresInSec: number; devCode?: string }>('/api/auth/otp/send', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    });
  };

  const verifyOtp = async (
    phone: string,
    code: string,
    name?: string,
    role: 'student' | 'instructor' | 'employer' = 'student'
  ) => {
    const res = await apiFetch<{
      token: string;
      user: AuthUser;
      enrolledIds: string[];
      lessonProgress: Record<string, number>;
    }>('/api/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ phone, code, name, role }),
    });
    setAuthToken(res.token);
    setUser(res.user);
    if (res.enrolledIds) setEnrolledIds(res.enrolledIds);
    if (res.lessonProgress) setLessonProgress(res.lessonProgress);
    return res.user;
  };

  const logout = () => {
    // Phase 23: actually revoke this session server-side (fire-and-forget --
    // the user is logged out locally regardless of whether this reaches the
    // server), so a token that leaks later can't still be used.
    apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setAuthToken(null);
    setUser(null);
  };

  // Admin Overview loader
  const loadAdminOverview = useCallback(async () => {
    if (!getAuthToken()) return;
    const data = await apiFetch<{
      courses: Course[];
      articles: ArticleItem[];
      podcasts: PodcastEpisode[];
      videos: VideoLesson[];
      mediaAssets: MediaAsset[];
      certificates: CertificateRecord[];
      coupons: Record<string, number>;
      siteSettings: SiteSettings;
      payment: PaymentInfo;
    }>('/api/admin/overview');
    setCourses(data.courses);
    setArticles(data.articles);
    setPodcasts(data.podcasts);
    setVideos(data.videos);
    setMediaAssets(data.mediaAssets);
    setCertificates(data.certificates);
    setCoupons(data.coupons);
    setSiteSettings(data.siteSettings);
    setPaymentInfo(data.payment);
  }, []);

  // CMS Mutations
  const addCourse = async (course: Course) => {
    const res = await apiFetch<{ course: Course }>('/api/courses', {
      method: 'POST',
      body: JSON.stringify(course),
    });
    setCourses((prev) => [res.course, ...prev]);
  };

  const updateCourseStatus = async (id: string, status: 'published' | 'pending') => {
    const res = await apiFetch<{ course: Course }>(`/api/courses/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setCourses((prev) => prev.map((c) => (c.id === id ? res.course : c)));
  };

  const deleteCourse = async (id: string) => {
    await apiFetch(`/api/courses/${id}`, { method: 'DELETE' });
    setCourses((prev) => prev.filter((c) => c.id !== id));
  };

  const submitCourseForReview = async (id: string) => {
    const res = await apiFetch<{ course: Course }>(`/api/instructor/courses/${id}/submit-for-review`, {
      method: 'POST',
    });
    setCourses((prev) => prev.map((c) => (c.id === id ? res.course : c)));
  };

  const reviewCourse = async (id: string, decision: 'approve' | 'reject', reason?: string) => {
    const res = await apiFetch<{ course: Course }>(`/api/admin/courses/${id}/review`, {
      method: 'PATCH',
      body: JSON.stringify({ decision, reason }),
    });
    setCourses((prev) => prev.map((c) => (c.id === id ? res.course : c)));
  };

  const addPodcast = async (ep: PodcastEpisode) => {
    const res = await apiFetch<{ podcast: PodcastEpisode }>('/api/podcasts', {
      method: 'POST',
      body: JSON.stringify(ep),
    });
    setPodcasts((prev) => [res.podcast, ...prev]);
  };

  const deletePodcast = async (id: string) => {
    await apiFetch(`/api/podcasts/${id}`, { method: 'DELETE' });
    setPodcasts((prev) => prev.filter((p) => p.id !== id));
  };

  const addVideo = async (vid: VideoLesson) => {
    const res = await apiFetch<{ video: VideoLesson }>('/api/videos', {
      method: 'POST',
      body: JSON.stringify(vid),
    });
    setVideos((prev) => [res.video, ...prev]);
  };

  const deleteVideo = async (id: string) => {
    await apiFetch(`/api/videos/${id}`, { method: 'DELETE' });
    setVideos((prev) => prev.filter((v) => v.id !== id));
  };

  const addArticle = async (art: ArticleItem) => {
    const res = await apiFetch<{ article: ArticleItem }>('/api/articles', {
      method: 'POST',
      body: JSON.stringify(art),
    });
    setArticles((prev) => [res.article, ...prev]);
  };

  const toggleArticlePublish = async (id: string) => {
    const target = articles.find((a) => a.id === id);
    if (!target) return;
    const res = await apiFetch<{ article: ArticleItem }>(`/api/articles/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ published: !target.published }),
    });
    setArticles((prev) => prev.map((a) => (a.id === id ? res.article : a)));
  };

  const deleteArticle = async (id: string) => {
    await apiFetch(`/api/articles/${id}`, { method: 'DELETE' });
    setArticles((prev) => prev.filter((a) => a.id !== id));
  };

  const uploadMediaFile = async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    const res = await apiFetch<{ asset: MediaAsset }>('/api/media/upload', {
      method: 'POST',
      body: form,
    });
    setMediaAssets((prev) => [res.asset, ...prev]);
    return res.asset;
  };

  const deleteMediaAsset = async (id: string) => {
    await apiFetch(`/api/media/${id}`, { method: 'DELETE' });
    setMediaAssets((prev) => prev.filter((m) => m.id !== id));
  };

  const addCertificate = async (cert: CertificateRecord) => {
    const res = await apiFetch<{ certificate: CertificateRecord }>('/api/certificates', {
      method: 'POST',
      body: JSON.stringify(cert),
    });
    setCertificates((prev) => [res.certificate, ...prev]);
  };

  const verifyCertificateCode = async (code: string): Promise<CertificateRecord | null> => {
    try {
      const res = await apiFetch<{ certificate: CertificateRecord }>(
        `/api/certificates/verify/${encodeURIComponent(code.trim().toUpperCase())}`
      );
      return res.certificate;
    } catch {
      return certificates.find((c) => c.code.toUpperCase() === code.trim().toUpperCase()) || null;
    }
  };

  const updateSiteSettings = async (next: SiteSettings) => {
    const res = await apiFetch<{ siteSettings: SiteSettings }>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(next),
    });
    setSiteSettings(res.siteSettings);
  };

  const addCoupon = async (code: string, pct: number) => {
    const res = await apiFetch<{ coupons: Record<string, number> }>('/api/coupons', {
      method: 'POST',
      body: JSON.stringify({ code, percent: pct }),
    });
    setCoupons(res.coupons);
  };

  // Cart & Payment Checkout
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

  const applyCoupon = async (raw: string) => {
    const code = raw.trim().toUpperCase();
    if (!code) {
      setCouponCode('');
      setDiscountPercent(0);
      return { ok: false, message: 'کد تخفیف را وارد کنید.' };
    }
    try {
      const res = await apiFetch<{ ok: boolean; code: string; discountPercent: number; message: string }>(
        '/api/coupons/validate',
        {
          method: 'POST',
          body: JSON.stringify({ code }),
        }
      );
      setCouponCode(res.code);
      setDiscountPercent(res.discountPercent);
      return { ok: true, message: res.message };
    } catch (err) {
      return { ok: false, message: err instanceof Error ? err.message : 'کد تخفیف معتبر نیست.' };
    }
  };

  // Phase 16: lets a page outside this context (e.g. the package purchase
  // flow, which calls /api/payments/checkout + verify directly rather than
  // through checkoutOrder's cart-coupled flow) reflect newly-granted course
  // access immediately, without a full reload.
  const markCoursesEnrolled = (courseIds: string[]) => {
    setEnrolledIds((prev) => Array.from(new Set([...prev, ...courseIds])));
  };

  const checkoutOrder = async (payload: { fullName: string; phone: string; mode: string }) => {
    const res = await apiFetch<{
      order: { id: string; authority: string; orderToken?: string };
      paymentUrl: string | null;
      isSandbox: boolean;
    }>('/api/payments/checkout', {
      method: 'POST',
      body: JSON.stringify({
        courseIds: cartIds,
        couponCode,
        referralCode: getActiveReferralCode(),
        ...payload,
      }),
    });

    if (res.paymentUrl) {
      try {
        localStorage.setItem(
          'plusma_pending_order',
          JSON.stringify({
            orderId: res.order.id,
            orderToken: res.order.orderToken,
            courseIds: cartIds,
          })
        );
      } catch {
        // ignore storage errors
      }
      return { paymentUrl: res.paymentUrl, isSandbox: false };
    }

    // Sandbox verification
    const verify = await apiFetch<{ verified: boolean; refId: string }>('/api/payments/verify', {
      method: 'POST',
      body: JSON.stringify({
        orderId: res.order.id,
        authority: res.order.authority,
        orderToken: res.order.orderToken,
      }),
    });

    if (verify.verified) {
      setEnrolledIds((prev) => Array.from(new Set([...prev, ...cartIds])));
      setLessonProgress((prev) => {
        const next = { ...prev };
        cartIds.forEach((id) => {
          if (next[id] === undefined) next[id] = 10;
        });
        return next;
      });
      clearCart();
    }

    return { paymentUrl: null, isSandbox: true, refId: verify.refId };
  };

  const verifyGatewayCallback = async (orderId: string, authority: string, status?: string | null) => {
    let pending: { orderId?: string; orderToken?: string; courseIds?: string[] } = {};
    try {
      pending = JSON.parse(localStorage.getItem('plusma_pending_order') || '{}');
    } catch {
      pending = {};
    }

    if (status && status !== 'OK') {
      localStorage.removeItem('plusma_pending_order');
      return { ok: false, message: 'پرداخت توسط کاربر لغو شد یا درگاه تایید نکرد.' };
    }

    try {
      const verify = await apiFetch<{ verified: boolean; refId: string }>('/api/payments/verify', {
        method: 'POST',
        body: JSON.stringify({
          orderId,
          authority,
          orderToken: pending.orderId === orderId ? pending.orderToken : undefined,
        }),
      });
      if (verify.verified) {
        const boughtIds = Array.isArray(pending.courseIds) && pending.courseIds.length > 0 ? pending.courseIds : cartIds;
        if (boughtIds.length > 0) {
          setEnrolledIds((prev) => Array.from(new Set([...prev, ...boughtIds])));
        }
        clearCart();
        localStorage.removeItem('plusma_pending_order');
        return { ok: true, refId: verify.refId, message: `پرداخت با موفقیت تایید شد. کد رهگیری: ${verify.refId}` };
      }
      return { ok: false, message: 'تایید تراکنش از سمت درگاه انجام نشد.' };
    } catch (err) {
      return { ok: false, message: err instanceof Error ? err.message : 'خطا در تایید پرداخت درگاه' };
    }
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };
  const clearCompare = () => setCompareIds([]);

  const updateCourseProgress = async (id: string, percent: number) => {
    const clamped = Math.min(100, Math.max(0, percent));
    setLessonProgress((prev) => ({ ...prev, [id]: clamped }));
    if (getAuthToken()) {
      await apiFetch('/api/student/progress', {
        method: 'POST',
        body: JSON.stringify({ courseId: id, percent: clamped }),
      }).catch(() => {});
    }
  };

  const publishedCourses = useMemo(() => courses.filter((c) => c.status !== 'pending'), [courses]);
  const publishedArticles = useMemo(() => articles.filter((a) => a.published), [articles]);
  const cartCourses = useMemo(() => courses.filter((c) => cartIds.includes(c.id)), [courses, cartIds]);
  const compareCourses = useMemo(() => courses.filter((c) => compareIds.includes(c.id)), [courses, compareIds]);

  return (
    <AcademyContext.Provider
      value={{
        isDark,
        toggleTheme,
        apiOnline,
        bootstrapLoading,
        bootstrapError,
        retryBootstrap,
        paymentInfo,
        user,
        login,
        register,
        sendOtp,
        verifyOtp,
        logout,
        courses,
        publishedCourses,
        addCourse,
        updateCourseStatus,
        deleteCourse,
        submitCourseForReview,
        reviewCourse,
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
        uploadMediaFile,
        deleteMediaAsset,
        certificates,
        addCertificate,
        verifyCertificateCode,
        siteSettings,
        updateSiteSettings,
        coupons,
        addCoupon,
        loadAdminOverview,
        jobs,
        resumeData,
        updateResumeData,
        myApplications,
        addMyApplication,
        cartIds,
        cartCourses,
        addToCart,
        removeFromCart,
        clearCart,
        couponCode,
        discountPercent,
        applyCoupon,
        checkoutOrder,
        verifyGatewayCallback,
        compareIds,
        compareCourses,
        toggleCompare,
        clearCompare,
        enrolledIds,
        markCoursesEnrolled,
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
