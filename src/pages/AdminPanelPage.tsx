import {
  Award,
  BookOpen,
  CheckCircle2,
  DollarSign,
  Download,
  FileText,
  Film,
  Headphones,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  Plus,
  ReceiptText,
  Settings,
  Trash2,
  Upload,
} from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { AuthGate } from '../components/AuthGate';
import { useAcademy } from '../context/AcademyContext';
import { type Course, type DepartmentId } from '../data/academyData';
import { apiFetch } from '../lib/api';
import { usePageMeta } from '../lib/seo';

type AdminTab =
  | 'overview'
  | 'courses'
  | 'packages'
  | 'refunds'
  | 'settlements'
  | 'media'
  | 'articles'
  | 'podcasts'
  | 'resources'
  | 'admins'
  | 'settings';

interface InstructorSettlementRow {
  instructorId: string;
  instructorName: string;
  pendingTotal: number;
  settledTotal: number;
  pendingCount: number;
}

interface AdminRefundRequest {
  id: string;
  orderId: string;
  userId: string;
  amountToman: number;
  reason: string;
  status: string;
  adminNote?: string;
  requestedAt: string;
  order: { id: string; invoiceNumber: string | null; items: { title: string }[] } | null;
}

interface AdminPackage {
  id: string;
  title: string;
  type: string;
  description: string;
  courseIds: string[];
  priceNum: number;
  instructorName: string;
  status: 'published' | 'pending';
  salesCount: number;
}

export function AdminPanelPage() {
  usePageMeta({
    title: 'پنل مدیریت | پلاسما آکادمی',
    description: 'پنل مدیریت اختصاصی پلاسما آکادمی.',
    path: '/admin',
    noindex: true,
  });
  return (
    <AuthGate
      requiredRoles={['admin']}
      title="ورود به پنل مدیریت پلاسما آکادمی"
      subtitle="این بخش اختصاصی مدیران سیستم است. برای دسترسی با حساب ادمین وارد شوید."
      allowRegister={false}
    >
      {() => <AdminPanelContent />}
    </AuthGate>
  );
}

function AdminPanelContent() {
  const {
    courses,
    addCourse,
    updateCourseStatus,
    deleteCourse,
    reviewCourse,
    podcasts,
    addPodcast,
    deletePodcast,
    videos,
    addVideo,
    deleteVideo,
    articles,
    addArticle,
    toggleArticlePublish,
    deleteArticle,
    mediaAssets,
    uploadMediaFile,
    deleteMediaAsset,
    certificates,
    addCertificate,
    siteSettings,
    updateSiteSettings,
    coupons,
    addCoupon,
    loadAdminOverview,
    paymentInfo,
  } = useAcademy();

  useEffect(() => {
    loadAdminOverview().catch(() => {});
  }, [loadAdminOverview]);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState('');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  // Phase 16: packages aren't part of the shared AcademyContext bootstrap --
  // loaded directly here, the same self-contained pattern used for the
  // mentor marketplace in the instructor portal.
  const [packages, setPackages] = useState<AdminPackage[]>([]);
  const loadPackages = () => {
    apiFetch<{ packages: AdminPackage[] }>('/api/instructor/packages').then((res) => {
      setPackages(res.packages || []);
    });
  };
  useEffect(loadPackages, []);

  const packagePendingCount = packages.filter((p) => p.status === 'pending').length;

  // Phase 17: refund requests. No payment gateway here exposes a real
  // refund API, so "approve" only records the decision and "mark refunded"
  // revokes access -- the money itself moves outside this system, which
  // the UI states plainly rather than implying an automatic bank transfer.
  const [refundRequests, setRefundRequests] = useState<AdminRefundRequest[]>([]);
  const loadRefundRequests = () => {
    apiFetch<{ refundRequests: AdminRefundRequest[] }>('/api/admin/refund-requests').then((res) => {
      setRefundRequests(res.refundRequests || []);
    });
  };
  useEffect(loadRefundRequests, []);
  const refundPendingCount = refundRequests.filter((r) => r.status === 'در انتظار بررسی').length;

  const handleRefundDecision = async (id: string, status: string) => {
    await apiFetch(`/api/admin/refund-requests/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
    notify(status === 'بازگشت داده شده' ? 'بازگشت وجه ثبت و دسترسی کاربر لغو شد.' : `وضعیت درخواست به «${status}» تغییر کرد.`);
    loadRefundRequests();
  };

  // Phase 18: instructor revenue-share settlements. No payout API exists --
  // "ثبت تسویه" only records that the admin paid the instructor manually
  // (bank transfer) outside this system.
  const [settlements, setSettlements] = useState<InstructorSettlementRow[]>([]);
  const loadSettlements = () => {
    apiFetch<{ settlements: InstructorSettlementRow[] }>('/api/admin/instructor-settlements').then((res) => {
      setSettlements(res.settlements || []);
    });
  };
  useEffect(loadSettlements, []);

  const handleSettle = async (instructorId: string, instructorName: string) => {
    await apiFetch(`/api/admin/instructor-settlements/${instructorId}/settle`, { method: 'PATCH' });
    notify(`تسویه با «${instructorName}» ثبت شد (پرداخت دستی خارج از سیستم).`);
    loadSettlements();
  };

  // Phase 24: Knowledge Hub / Resource Library -- admin-only standalone
  // (no-course) resources, e.g. a general career guide visible to every
  // logged-in user. Course-tied resources are managed by instructors on
  // their own courses (see ResourceManager in InstructorPortalPage).
  const [resources, setResources] = useState<
    { id: string; title: string; description: string; category: string; courseId: string | null; courseTitle: string; fileOriginalName: string; createdAt: string }[]
  >([]);
  const loadResources = () => {
    apiFetch<{ resources: typeof resources }>('/api/instructor/resources').then((res) => {
      setResources(res.resources || []);
    });
  };
  useEffect(loadResources, []);
  const [resTitle, setResTitle] = useState('');
  const [resDescription, setResDescription] = useState('');
  const [resCategory, setResCategory] = useState('راهنما');
  const [resFile, setResFile] = useState<File | null>(null);
  const [resBusy, setResBusy] = useState(false);
  const [resMsg, setResMsg] = useState('');

  const handleUploadResource = async (e: FormEvent) => {
    e.preventDefault();
    if (!resFile || !resTitle.trim()) return;
    setResBusy(true);
    setResMsg('');
    try {
      const form = new FormData();
      form.append('file', resFile);
      form.append('title', resTitle.trim());
      form.append('description', resDescription.trim());
      form.append('category', resCategory.trim() || 'عمومی');
      await apiFetch('/api/instructor/resources', { method: 'POST', body: form });
      setResTitle('');
      setResDescription('');
      setResFile(null);
      loadResources();
      notify('منبع عمومی با موفقیت منتشر شد.');
    } catch (err) {
      setResMsg((err as Error).message || 'خطا در بارگذاری منبع.');
    } finally {
      setResBusy(false);
    }
  };

  const handleDeleteResource = async (id: string) => {
    await apiFetch(`/api/instructor/resources/${id}`, { method: 'DELETE' });
    loadResources();
  };

  const handlePublishPackage = async (pkg: AdminPackage) => {
    await apiFetch(`/api/packages/${pkg.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'published' }) });
    notify(`بسته «${pkg.title}» تایید و منتشر شد.`);
    loadPackages();
  };

  const handleRejectPackage = async (pkg: AdminPackage) => {
    await apiFetch(`/api/packages/${pkg.id}`, { method: 'DELETE' });
    notify(`بسته «${pkg.title}» رد و حذف شد.`);
    loadPackages();
  };

  // Course form state
  const [cTitle, setCTitle] = useState('');
  const [cDept, setCDept] = useState<Exclude<DepartmentId, 'all'>>('engineering');
  const [cDelivery, setCDelivery] = useState<'برخط' | 'دوره ضبط‌شده' | 'حضوری'>('دوره ضبط‌شده');
  const [cPrice, setCPrice] = useState('12000000');
  const [cDuration, setCDuration] = useState('۲۴ ساعت ویدئو + تمرین');
  const [cDesc, setCDesc] = useState('');

  // Article form state
  const [aTitle, setATitle] = useState('');
  const [aCat, setACat] = useState('فنی و مهندسی');
  const [aExcerpt, setAExcerpt] = useState('');
  const [aBody, setABody] = useState('');

  // Podcast & Video form state
  const [pTitle, setPTitle] = useState('');
  const [pHost, setPHost] = useState('تیم پلاسما آکادمی');
  const [pDuration, setPDuration] = useState('۱۵:۰۰');
  const [pAudioUrl, setPAudioUrl] = useState('');
  const [pSummary, setPSummary] = useState('');

  const [vTitle, setVTitle] = useState('');
  const [vDept, setVDept] = useState('فنی و مهندسی');
  const [vDuration, setVDuration] = useState('۱۰:۰۰');
  const [vAparat, setVAparat] = useState(siteSettings.aparatUrl);
  const [vDesc, setVDesc] = useState('');

  // Cert & Coupon & Settings state
  const [certCode, setCertCode] = useState(`PA-1405-${Math.floor(1200 + Math.random() * 800)}`);
  const [certStudent, setCertStudent] = useState('');
  const [certCourse, setCertCourse] = useState(courses[0]?.title || '');
  const [couponName, setCouponName] = useState('');
  const [couponPct, setCouponPct] = useState('15');
  const [settingsForm, setSettingsForm] = useState(siteSettings);
  const [adminUsers, setAdminUsers] = useState<{ id: string; name: string; email: string; role: string }[]>([]);
  const [newAdmUser, setNewAdmUser] = useState('');
  const [newAdmName, setNewAdmName] = useState('');
  const [newAdmPass, setNewAdmPass] = useState('');
  const [admMsg, setAdmMsg] = useState('');

  const loadAdminUsers = () => {
    apiFetch<{ admins: { id: string; name: string; email: string; role: string }[] }>('/api/admin/users')
      .then((d) => setAdminUsers(d.admins || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadAdminUsers();
  }, []);

  const deptLabelMap: Record<Exclude<DepartmentId, 'all'>, string> = {
    engineering: 'فنی و مهندسی',
    finance: 'مالی و حسابداری',
    general: 'عمومی و دیجیتال',
  };

  const handleAddCourse = (e: FormEvent) => {
    e.preventDefault();
    if (!cTitle.trim() || !cDesc.trim()) return;
    const priceNum = Math.max(0, Number(cPrice) || 0);
    const course: Course = {
      id: `admin-c-${Date.now()}`,
      title: cTitle.trim(),
      dept: cDept,
      deptLabel: deptLabelMap[cDept],
      bannerImg:
        cDept === 'engineering'
          ? '/img/dept-engineering.jpg'
          : cDept === 'finance'
          ? '/img/dept-finance.jpg'
          : '/img/dept-general.jpg',
      format: cDelivery === 'برخط' ? 'آنلاین' : cDelivery === 'حضوری' ? 'حضوری' : 'دوره ضبط‌شده',
      deliveryType: cDelivery,
      duration: cDuration.trim(),
      sessions: 'مطابق سرفصل دوره',
      level: 'میانی',
      price: priceNum === 0 ? 'رایگان' : `${priceNum.toLocaleString('fa-IR')} تومان`,
      priceNum,
      cert: 'گواهی مهارت پلاسما آکادمی',
      instructorId: 'inst-1',
      desc: cDesc.trim(),
      audience: ['متخصصان و دانش پژوهان حوزه'],
      syllabus: [{ title: 'فصل اول: آموزش جامع', topics: ['مبانی، تمرین عملی و ارزیابی'] }],
      sampleLesson: {
        title: `نمونه درس: ${cTitle.trim()}`,
        summary: cDesc.trim(),
        duration: '۵ دقیقه',
        question: 'آماده شروع این دوره هستید؟',
        options: [{ label: 'بله، شروع می کنم', correct: true, feedback: 'عالی!' }],
      },
      status: 'published',
      salesCount: 0,
    };
    addCourse(course);
    setCTitle('');
    setCDesc('');
    notify(`دوره «${course.title}» با موفقیت منتشر شد.`);
  };

  const handleMediaUpload = async (e: ChangeEvent<HTMLInputElement>, _mediaType: 'image' | 'audio' | 'video') => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const asset = await uploadMediaFile(file);
      notify(`فایل «${asset.name}» روی سرور آپلود و در کتابخانه رسانه ذخیره شد.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'خطا در آپلود فایل');
    }
  };

  const handleAddArticle = (e: FormEvent) => {
    e.preventDefault();
    if (!aTitle.trim() || !aExcerpt.trim()) return;
    addArticle({
      id: `art-${Date.now()}`,
      title: aTitle.trim(),
      category: aCat,
      author: 'مدیر محتوای پلاسما آکادمی',
      readTime: '۵ دقیقه مطالعه',
      date: '۱۴۰۵/۰۹/۱۲',
      coverImg: '/img/dept-engineering.jpg',
      excerpt: aExcerpt.trim(),
      content: aBody
        .split('\n')
        .map((p) => p.trim())
        .filter(Boolean),
      published: true,
    });
    setATitle('');
    setAExcerpt('');
    setABody('');
    notify('مقاله جدید در بخش مقالات منتشر شد.');
  };

  const handleAddPodcast = (e: FormEvent) => {
    e.preventDefault();
    if (!pTitle.trim()) return;
    addPodcast({
      id: `pod-${Date.now()}`,
      title: pTitle.trim(),
      host: pHost.trim(),
      duration: pDuration.trim(),
      durationSec: 900,
      date: '۱۴۰۵/۰۹/۱۲',
      category: 'تخصصی',
      coverImg: '/img/dept-general.jpg',
      audioUrl: pAudioUrl.trim(),
      summary: pSummary.trim() || 'اپیزود تخصصی پلاسما آکادمی',
    });
    setPTitle('');
    setPAudioUrl('');
    setPSummary('');
    notify('اپیزود پادکست جدید اضافه شد.');
  };

  const handleAddVideo = (e: FormEvent) => {
    e.preventDefault();
    if (!vTitle.trim()) return;
    addVideo({
      id: `vid-${Date.now()}`,
      title: vTitle.trim(),
      deptLabel: vDept,
      duration: vDuration.trim(),
      coverImg: '/img/dept-engineering.jpg',
      videoUrl: '',
      aparatUrl: vAparat.trim() || siteSettings.aparatUrl,
      desc: vDesc.trim() || 'ویدئوی آموزشی پلاسما آکادمی',
      isFree: true,
    });
    setVTitle('');
    setVDesc('');
    notify('ویدئوی آموزشی جدید به گالری رسانه اضافه شد.');
  };

  const handleExportJson = () => {
    const payload = { courses, podcasts, videos, articles, certificates, coupons, siteSettings };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'plusma-academy-cms-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('فایل پشتیبان JSON دانلود شد.');
  };

  const pendingCount = courses.filter((c) => c.reviewStatus === 'submitted').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--navy)] text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="text-xs font-bold text-[var(--primary)]">پنل جامع مدیریت پلاسما آکادمی (CMS)</span>
          <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">مدیریت دوره ها، رسانه، مقالات و تنظیمات سایت</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold"
          >
            <Download className="w-4 h-4" />
            <span>خروجی پشتیبان JSON</span>
          </button>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/20 text-xs font-semibold">
            {paymentInfo.configured ? `درگاه فعال: ${paymentInfo.provider}` : 'درگاه پرداخت: آماده اتصال (Sandbox)'}
          </span>
        </div>
      </div>

      {toast && (
        <div className="p-4 rounded-xl bg-[var(--success)]/15 border border-[var(--success)]/40 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[var(--success)]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-3">
        {(
          [
            { id: 'overview', label: 'نمای کلی', icon: LayoutDashboard },
            { id: 'courses', label: `دوره ها (${courses.length})`, icon: BookOpen },
            { id: 'packages', label: `بسته ها (${packages.length})`, icon: Layers },
            { id: 'refunds', label: `بازگشت وجه (${refundPendingCount})`, icon: ReceiptText },
            {
              id: 'settlements',
              label: `تسویه با مدرسان (${settlements.filter((s) => s.pendingTotal > 0).length})`,
              icon: DollarSign,
            },
            { id: 'media', label: `کتابخانه رسانه (${mediaAssets.length})`, icon: ImageIcon },
            { id: 'articles', label: `مقالات (${articles.length})`, icon: FileText },
            { id: 'podcasts', label: `پادکست و ویدئو (${podcasts.length + videos.length})`, icon: Headphones },
            { id: 'resources', label: `کتابخانه منابع (${resources.length})`, icon: BookOpen },
            { id: 'admins', label: `مدیریت ادمین ها (${adminUsers.length})`, icon: Award },
            { id: 'settings', label: 'گواهی، تخفیف و تنظیمات', icon: Settings },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                active
                  ? 'bg-[var(--primary)] text-white shadow-sm'
                  : 'bg-[var(--card)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--fg)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB: OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)]">
              <div className="text-xs text-[var(--muted)]">کل دوره ها</div>
              <div className="text-2xl font-extrabold mt-1">{courses.length}</div>
              <div className="text-[11px] text-[var(--primary)] mt-1">{pendingCount} دوره در انتظار تایید</div>
            </div>
            <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)]">
              <div className="text-xs text-[var(--muted)]">مقالات منتشرشده</div>
              <div className="text-2xl font-extrabold mt-1">{articles.filter((a) => a.published).length}</div>
            </div>
            <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)]">
              <div className="text-xs text-[var(--muted)]">اپیزود پادکست و ویدئو</div>
              <div className="text-2xl font-extrabold mt-1">{podcasts.length + videos.length}</div>
            </div>
            <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)]">
              <div className="text-xs text-[var(--muted)]">گواهینامه های معتبر</div>
              <div className="text-2xl font-extrabold mt-1">{certificates.length}</div>
            </div>
          </div>

          {pendingCount > 0 && (
            <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--primary)]/40 space-y-4">
              <h2 className="font-extrabold text-base">دوره های ارسالی اساتید در انتظار بررسی</h2>
              {courses
                .filter((c) => c.reviewStatus === 'submitted')
                .map((c) => (
                  <div key={c.id} className="p-4 rounded-xl bg-[var(--bg)] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-sm">{c.title}</div>
                      <div className="text-xs text-[var(--muted)]">
                        استاد: {c.instructorName || 'نامشخص'} • {c.deliveryType} • {c.price}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await reviewCourse(c.id, 'approve');
                          notify(`دوره «${c.title}» تایید و منتشر شد.`);
                        }}
                        className="px-4 py-2 rounded-xl bg-[var(--success)] text-white text-xs font-bold"
                      >
                        تایید و انتشار
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const reason = window.prompt(`دلیل رد دوره «${c.title}» برای استاد چیست؟`);
                          if (!reason || !reason.trim()) return;
                          await reviewCourse(c.id, 'reject', reason.trim());
                          notify(`دوره «${c.title}» رد شد و دلیل آن برای استاد ارسال شد.`);
                        }}
                        className="px-3 py-2 rounded-xl border border-[var(--error)]/40 text-[var(--error)] text-xs font-bold"
                      >
                        رد (نیاز به اصلاح)
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {packagePendingCount > 0 && (
            <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--primary)]/40 space-y-4">
              <h2 className="font-extrabold text-base">بسته های ارسالی اساتید در انتظار تایید</h2>
              {packages
                .filter((p) => p.status === 'pending')
                .map((p) => (
                  <div key={p.id} className="p-4 rounded-xl bg-[var(--bg)] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-sm">{p.title}</div>
                      <div className="text-xs text-[var(--muted)]">
                        استاد: {p.instructorName || 'نامشخص'} • {p.courseIds.length} دوره • {p.priceNum.toLocaleString('fa-IR')} تومان
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handlePublishPackage(p)}
                        className="px-4 py-2 rounded-xl bg-[var(--success)] text-white text-xs font-bold"
                      >
                        تایید و انتشار
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRejectPackage(p)}
                        className="px-3 py-2 rounded-xl border border-[var(--error)]/40 text-[var(--error)] text-xs font-bold"
                      >
                        رد و حذف
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: PACKAGES */}
      {tab === 'packages' && (
        <div className="space-y-3">
          {packages.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">هنوز هیچ بسته‌ای ثبت نشده است.</p>
          ) : (
            packages.map((p) => (
              <div key={p.id} className="p-4 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="font-bold text-[var(--primary)]">{p.type}</span>
                    <span>• {p.courseIds.length} دوره</span>
                    <span className={p.status === 'pending' ? 'text-[var(--warning)] font-bold' : 'text-[var(--success)] font-bold'}>
                      • {p.status === 'pending' ? 'در انتظار تایید' : 'منتشرشده'}
                    </span>
                  </div>
                  <div className="font-bold text-sm mt-0.5">{p.title}</div>
                  <div className="text-xs text-[var(--muted)]">
                    {p.instructorName} • {p.priceNum.toLocaleString('fa-IR')} تومان • {p.salesCount || 0} فروش
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {p.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => handlePublishPackage(p)}
                      className="px-3 py-2 rounded-xl bg-[var(--success)] text-white text-xs font-bold"
                    >
                      تایید
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRejectPackage(p)}
                    className="p-2 rounded-xl border border-[var(--error)]/40 text-[var(--error)]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB: REFUNDS */}
      {tab === 'refunds' && (
        <div className="space-y-3">
          <div className="p-4 rounded-xl bg-[var(--warning)]/10 border border-[var(--warning)]/30 text-xs text-[var(--muted)]">
            درگاه پرداخت فعلی API بازگشت وجه خودکار ندارد؛ «بازگشت داده شده» فقط به این معناست که مبلغ به صورت دستی
            (مثلا انتقال بانکی) خارج از این سیستم به کاربر برگردانده شده و دسترسی او همزمان لغو می‌شود.
          </div>
          {refundRequests.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">هنوز هیچ درخواست بازگشت وجهی ثبت نشده است.</p>
          ) : (
            refundRequests.map((r) => (
              <div key={r.id} className="p-4 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm">
                      فاکتور {r.order?.invoiceNumber || r.orderId} •{' '}
                      {(r.order?.items || []).map((i) => i.title).join('، ') || 'سفارش'}
                    </div>
                    <div className="text-xs text-[var(--muted)] mt-0.5">
                      مبلغ: {r.amountToman.toLocaleString('fa-IR')} تومان • ثبت شده در{' '}
                      {new Date(r.requestedAt).toLocaleDateString('fa-IR')}
                    </div>
                    <div className="text-xs mt-1">دلیل کاربر: {r.reason}</div>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-lg shrink-0 ${
                      r.status === 'در انتظار بررسی'
                        ? 'bg-[var(--warning)]/15 text-[var(--warning)]'
                        : r.status === 'رد شده'
                        ? 'bg-[var(--error)]/15 text-[var(--error)]'
                        : 'bg-[var(--success)]/15 text-[var(--success)]'
                    }`}
                  >
                    {r.status}
                  </span>
                </div>
                {r.status === 'در انتظار بررسی' && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleRefundDecision(r.id, 'بازگشت داده شده')}
                      className="px-3 py-2 rounded-xl bg-[var(--success)] text-white text-xs font-bold"
                    >
                      تایید و ثبت بازگشت وجه (لغو دسترسی)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRefundDecision(r.id, 'رد شده')}
                      className="px-3 py-2 rounded-xl border border-[var(--error)]/40 text-[var(--error)] text-xs font-bold"
                    >
                      رد درخواست
                    </button>
                  </div>
                )}
                {r.adminNote && <div className="text-xs text-[var(--muted)]">یادداشت مدیر: {r.adminNote}</div>}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB: INSTRUCTOR SETTLEMENTS */}
      {tab === 'settlements' && (
        <div className="space-y-3">
          <div className="p-4 rounded-xl bg-[var(--warning)]/10 border border-[var(--warning)]/30 text-xs text-[var(--muted)]">
            هیچ API پرداختی برای واریز خودکار به حساب مدرسان وجود ندارد؛ «ثبت تسویه» فقط به این معناست که مبلغ به صورت
            دستی (مثلا انتقال بانکی) خارج از این سیستم به مدرس پرداخت شده است.
          </div>
          {settlements.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">هنوز هیچ مدرسی از فروش یا معرفی درآمدی کسب نکرده است.</p>
          ) : (
            settlements.map((s) => (
              <div
                key={s.instructorId}
                className="p-4 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-between gap-4 flex-wrap"
              >
                <div>
                  <div className="font-bold text-sm">{s.instructorName}</div>
                  <div className="text-xs text-[var(--muted)]">
                    {s.pendingCount} مورد در انتظار تسویه • تسویه‌شده: {s.settledTotal.toLocaleString('fa-IR')} تومان
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-extrabold text-[var(--warning)]">
                    {s.pendingTotal.toLocaleString('fa-IR')} تومان
                  </span>
                  {s.pendingTotal > 0 && (
                    <button
                      type="button"
                      onClick={() => handleSettle(s.instructorId, s.instructorName)}
                      className="px-3 py-2 rounded-xl bg-[var(--success)] text-white text-xs font-bold"
                    >
                      ثبت تسویه
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB: COURSES */}
      {tab === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={handleAddCourse} className="lg:col-span-5 p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
            <h2 className="font-extrabold text-base flex items-center gap-2">
              <Plus className="w-4 h-4 text-[var(--primary)]" />
              <span>افزودن دوره جدید</span>
            </h2>
            <input
              type="text"
              value={cTitle}
              onChange={(e) => setCTitle(e.target.value)}
              placeholder="عنوان دوره"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={cDept}
                onChange={(e) => setCDept(e.target.value as Exclude<DepartmentId, 'all'>)}
                className="px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-semibold"
              >
                <option value="engineering">فنی و مهندسی</option>
                <option value="finance">مالی و حسابداری</option>
                <option value="general">عمومی و دیجیتال</option>
              </select>
              <select
                value={cDelivery}
                onChange={(e) => setCDelivery(e.target.value as 'برخط' | 'دوره ضبط‌شده' | 'حضوری')}
                className="px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-semibold"
              >
                <option value="دوره ضبط‌شده">دوره ضبط‌شده</option>
                <option value="برخط">برخط (آنلاین)</option>
                <option value="حضوری">حضوری</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                value={cPrice}
                onChange={(e) => setCPrice(e.target.value)}
                placeholder="قیمت (تومان)"
                dir="ltr"
                className="px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-mono"
              />
              <input
                type="text"
                value={cDuration}
                onChange={(e) => setCDuration(e.target.value)}
                placeholder="مدت دوره"
                className="px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
              />
            </div>
            <textarea
              rows={3}
              value={cDesc}
              onChange={(e) => setCDesc(e.target.value)}
              placeholder="توضیحات دوره..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
              required
            />
            <button type="submit" className="w-full py-3 rounded-xl bg-[var(--primary)] text-white text-xs font-bold">
              انتشار دوره در کاتالوگ
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {courses.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="font-bold text-[var(--primary)]">{c.deptLabel}</span>
                    <span>• {c.deliveryType}</span>
                    <span
                      className={
                        c.status === 'published'
                          ? 'text-[var(--success)] font-bold'
                          : c.reviewStatus === 'submitted'
                            ? 'text-[var(--warning)] font-bold'
                            : c.reviewStatus === 'rejected'
                              ? 'text-[var(--error)] font-bold'
                              : 'text-[var(--muted)] font-bold'
                      }
                    >
                      •{' '}
                      {c.status === 'published'
                        ? 'منتشرشده'
                        : c.reviewStatus === 'submitted'
                          ? 'در انتظار بررسی'
                          : c.reviewStatus === 'rejected'
                            ? 'رد شده'
                            : 'پیش‌نویس'}
                    </span>
                  </div>
                  <div className="font-bold text-sm mt-0.5">{c.title}</div>
                  <div className="text-xs text-[var(--muted)]">{c.price}</div>
                  {c.reviewStatus === 'rejected' && c.rejectionReason && (
                    <div className="text-[11px] text-[var(--error)] mt-1">دلیل رد: {c.rejectionReason}</div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {c.reviewStatus === 'submitted' && (
                    <>
                      <button
                        type="button"
                        onClick={() => reviewCourse(c.id, 'approve')}
                        className="px-3 py-1.5 rounded-lg bg-[var(--success)] text-white text-xs font-bold"
                      >
                        تایید
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const reason = window.prompt(`دلیل رد دوره «${c.title}» برای استاد چیست؟`);
                          if (!reason || !reason.trim()) return;
                          reviewCourse(c.id, 'reject', reason.trim());
                        }}
                        className="px-3 py-1.5 rounded-lg border border-[var(--error)]/40 text-[var(--error)] text-xs font-bold"
                      >
                        رد
                      </button>
                    </>
                  )}
                  {c.status === 'pending' && c.reviewStatus !== 'submitted' && (
                    <button
                      type="button"
                      onClick={() => updateCourseStatus(c.id, 'published')}
                      className="px-3 py-1.5 rounded-lg bg-[var(--success)] text-white text-xs font-bold"
                      title="انتشار مستقیم بدون گردش بررسی (برای دوره‌های ساخته‌شده توسط خود مدیر)"
                    >
                      انتشار مستقیم
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteCourse(c.id)}
                    className="p-2 rounded-lg text-[var(--muted)] hover:text-[var(--error)]"
                    aria-label="حذف دوره"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: MEDIA LIBRARY */}
      {tab === 'media' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="p-5 rounded-2xl bg-[var(--card)] border-2 border-dashed border-[var(--border)] hover:border-[var(--primary)] cursor-pointer flex items-center gap-3">
              <ImageIcon className="w-7 h-7 text-[var(--primary)]" />
              <div>
                <div className="font-bold text-sm">آپلود تصویر</div>
                <div className="text-xs text-[var(--muted)]">JPG, PNG, WebP</div>
              </div>
              <input type="file" accept="image/*" onChange={(e) => handleMediaUpload(e, 'image')} className="hidden" />
            </label>

            <label className="p-5 rounded-2xl bg-[var(--card)] border-2 border-dashed border-[var(--border)] hover:border-[var(--primary)] cursor-pointer flex items-center gap-3">
              <Headphones className="w-7 h-7 text-[var(--primary)]" />
              <div>
                <div className="font-bold text-sm">آپلود فایل صوتی (پادکست)</div>
                <div className="text-xs text-[var(--muted)]">MP3, WAV, OGG</div>
              </div>
              <input type="file" accept="audio/*" onChange={(e) => handleMediaUpload(e, 'audio')} className="hidden" />
            </label>

            <label className="p-5 rounded-2xl bg-[var(--card)] border-2 border-dashed border-[var(--border)] hover:border-[var(--primary)] cursor-pointer flex items-center gap-3">
              <Film className="w-7 h-7 text-[var(--primary)]" />
              <div>
                <div className="font-bold text-sm">آپلود فایل ویدئو</div>
                <div className="text-xs text-[var(--muted)]">MP4, WebM</div>
              </div>
              <input type="file" accept="video/*" onChange={(e) => handleMediaUpload(e, 'video')} className="hidden" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {mediaAssets.map((m) => (
              <div key={m.id} className="rounded-2xl bg-[var(--card)] border border-[var(--border)] overflow-hidden flex flex-col justify-between">
                <div className="h-36 bg-[var(--bg)] flex items-center justify-center overflow-hidden">
                  {m.type === 'image' && <img src={m.url} alt={m.name} className="w-full h-full object-cover" />}
                  {m.type === 'audio' && <audio src={m.url} controls className="w-11/12" />}
                  {m.type === 'video' && <video src={m.url} controls className="w-full h-full object-cover" />}
                </div>
                <div className="p-3.5 flex items-center justify-between gap-2 text-xs">
                  <div className="truncate">
                    <div className="font-bold truncate">{m.name}</div>
                    <div className="text-[11px] text-[var(--muted)]">{m.sizeLabel} • {m.uploadedAt}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteMediaAsset(m.id)}
                    className="p-1.5 text-[var(--muted)] hover:text-[var(--error)]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: ARTICLES */}
      {tab === 'articles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={handleAddArticle} className="lg:col-span-5 p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
            <h2 className="font-extrabold text-base flex items-center gap-2">
              <Upload className="w-4 h-4 text-[var(--primary)]" />
              <span>انتشار مقاله جدید</span>
            </h2>
            <input
              type="text"
              value={aTitle}
              onChange={(e) => setATitle(e.target.value)}
              placeholder="عنوان مقاله"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
              required
            />
            <input
              type="text"
              value={aCat}
              onChange={(e) => setACat(e.target.value)}
              placeholder="دسته بندی (مثلا کنترل کیفیت)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
            />
            <textarea
              rows={2}
              value={aExcerpt}
              onChange={(e) => setAExcerpt(e.target.value)}
              placeholder="خلاصه مقاله..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
              required
            />
            <textarea
              rows={4}
              value={aBody}
              onChange={(e) => setABody(e.target.value)}
              placeholder="متن کامل مقاله (پاراگراف ها را با Enter جدا کنید)..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
            />
            <button type="submit" className="w-full py-3 rounded-xl bg-[var(--primary)] text-white text-xs font-bold">
              انتشار در صفحه مقالات
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {articles.map((art) => (
              <div key={art.id} className="p-4 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] text-[var(--primary)] font-bold">
                    {art.category} • {art.published ? 'منتشرشده' : 'پیش نویس'}
                  </div>
                  <div className="font-bold text-sm mt-0.5">{art.title}</div>
                  <div className="text-xs text-[var(--muted)]">{art.date}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleArticlePublish(art.id)}
                    className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs font-semibold"
                  >
                    {art.published ? 'پیش نویس' : 'انتشار'}
                  </button>
                  <button type="button" onClick={() => deleteArticle(art.id)} className="p-2 text-[var(--muted)] hover:text-[var(--error)]">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: PODCASTS & VIDEOS */}
      {tab === 'podcasts' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <form onSubmit={handleAddPodcast} className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3">
              <h2 className="font-extrabold text-base">افزودن اپیزود پادکست</h2>
              <input
                type="text"
                value={pTitle}
                onChange={(e) => setPTitle(e.target.value)}
                placeholder="عنوان اپیزود"
                className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={pHost}
                  onChange={(e) => setPHost(e.target.value)}
                  placeholder="مجری / تیم"
                  className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
                />
                <input
                  type="text"
                  value={pDuration}
                  onChange={(e) => setPDuration(e.target.value)}
                  placeholder="مدت (مثلا ۲۰:۰۰)"
                  className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
                />
              </div>
              <input
                type="url"
                value={pAudioUrl}
                onChange={(e) => setPAudioUrl(e.target.value)}
                placeholder="لینک فایل صوتی MP3 (اختیاری)"
                dir="ltr"
                className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-mono"
              />
              <textarea
                rows={2}
                value={pSummary}
                onChange={(e) => setPSummary(e.target.value)}
                placeholder="خلاصه اپیزود..."
                className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
              />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold">
                افزودن پادکست
              </button>
            </form>

            <div className="space-y-2">
              {podcasts.map((p) => (
                <div key={p.id} className="p-3.5 rounded-xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold">{p.title}</div>
                    <div className="text-[var(--muted)]">{p.duration} • {p.host}</div>
                  </div>
                  <button type="button" onClick={() => deletePodcast(p.id)} className="text-[var(--muted)] hover:text-[var(--error)]">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <form onSubmit={handleAddVideo} className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3">
              <h2 className="font-extrabold text-base">افزودن ویدئوی آموزشی (آپارات / مستقیم)</h2>
              <input
                type="text"
                value={vTitle}
                onChange={(e) => setVTitle(e.target.value)}
                placeholder="عنوان ویدئو"
                className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={vDept}
                  onChange={(e) => setVDept(e.target.value)}
                  placeholder="دپارتمان"
                  className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
                />
                <input
                  type="text"
                  value={vDuration}
                  onChange={(e) => setVDuration(e.target.value)}
                  placeholder="مدت (مثلا ۱۴:۰۰)"
                  className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
                />
              </div>
              <input
                type="url"
                value={vAparat}
                onChange={(e) => setVAparat(e.target.value)}
                placeholder="لینک آپارات ویدئو"
                dir="ltr"
                className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-mono"
              />
              <textarea
                rows={2}
                value={vDesc}
                onChange={(e) => setVDesc(e.target.value)}
                placeholder="توضیح ویدئو..."
                className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
              />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[var(--navy)] text-white text-xs font-bold">
                افزودن ویدئو
              </button>
            </form>

            <div className="space-y-2">
              {videos.map((v) => (
                <div key={v.id} className="p-3.5 rounded-xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold">{v.title}</div>
                    <div className="text-[var(--muted)]">{v.deptLabel} • {v.duration}</div>
                  </div>
                  <button type="button" onClick={() => deleteVideo(v.id)} className="text-[var(--muted)] hover:text-[var(--error)]">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: KNOWLEDGE HUB / RESOURCE LIBRARY -- standalone (no-course) resources only.
          Course-tied resources are managed by instructors on their own courses. */}
      {tab === 'resources' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <form
            onSubmit={handleUploadResource}
            className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3 h-fit"
          >
            <h2 className="font-extrabold text-base">انتشار منبع عمومی</h2>
            <p className="text-xs text-[var(--muted)]">
              این منابع برای همه کاربران لاگین‌شده قابل دانلود است (بدون نیاز به ثبت‌نام در دوره خاصی).
            </p>
            {resMsg && <div className="text-xs font-bold text-[var(--error)]">{resMsg}</div>}
            <input
              type="text"
              value={resTitle}
              onChange={(e) => setResTitle(e.target.value)}
              placeholder="عنوان منبع"
              required
              className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
            <input
              type="text"
              value={resCategory}
              onChange={(e) => setResCategory(e.target.value)}
              placeholder="دسته‌بندی (مثلا: راهنمای عمومی)"
              className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
            />
            <textarea
              rows={2}
              value={resDescription}
              onChange={(e) => setResDescription(e.target.value)}
              placeholder="توضیح کوتاه (اختیاری)"
              className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
            />
            <input
              type="file"
              accept=".pdf,.docx,.xlsx,.pptx,.jpg,.jpeg,.png,.webp"
              onChange={(e: ChangeEvent<HTMLInputElement>) => setResFile(e.target.files?.[0] || null)}
              className="text-xs"
            />
            <button
              type="submit"
              disabled={resBusy || !resFile || !resTitle.trim()}
              className="inline-flex items-center justify-center gap-1.5 w-full px-4 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5" />
              {resBusy ? 'در حال انتشار...' : 'انتشار'}
            </button>
          </form>

          <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-2">
            <h2 className="font-extrabold text-base mb-2">همه منابع ({resources.length})</h2>
            {resources.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">هنوز منبعی منتشر نشده است.</p>
            ) : (
              resources.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold">{r.title}</div>
                    <div className="text-[10px] text-[var(--muted)]">
                      {r.courseTitle || 'عمومی'} • {r.category} • {r.fileOriginalName}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteResource(r.id)}
                    className="p-1.5 rounded-lg text-[var(--error)] hover:bg-[var(--error)]/10 shrink-0"
                    title="حذف منبع"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB: SETTINGS, CERTS & COUPONS */}
      {tab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            {/* Issue Certificate */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!certStudent.trim() || !certCode.trim()) return;
                addCertificate({
                  code: certCode.trim().toUpperCase(),
                  studentName: certStudent.trim(),
                  courseTitle: certCourse,
                  hours: 'تاییدشده آکادمی',
                  issueDate: '۱۴۰۵/۰۹/۱۲',
                  grade: 'عالی (۹۵ از ۱۰۰)',
                  status: 'معتبر',
                });
                setCertStudent('');
                setCertCode(`PA-1405-${Math.floor(1200 + Math.random() * 800)}`);
                notify('گواهینامه جدید صادر شد و در صفحه استعلام فعال است.');
              }}
              className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3"
            >
              <h2 className="font-extrabold text-base flex items-center gap-2">
                <Award className="w-4 h-4 text-[var(--primary)]" />
                <span>صدور گواهینامه جدید</span>
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={certCode}
                  onChange={(e) => setCertCode(e.target.value)}
                  dir="ltr"
                  className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-mono"
                  required
                />
                <input
                  type="text"
                  value={certStudent}
                  onChange={(e) => setCertStudent(e.target.value)}
                  placeholder="نام دانش پژوه"
                  className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
                  required
                />
              </div>
              <select
                value={certCourse}
                onChange={(e) => setCertCourse(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.title}>{c.title}</option>
                ))}
              </select>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold">
                صدور گواهی قابل استعلام
              </button>
            </form>

            {/* Coupons */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!couponName.trim()) return;
                addCoupon(couponName, Math.min(90, Math.max(5, Number(couponPct) || 10)));
                setCouponName('');
                notify('کد تخفیف جدید فعال شد.');
              }}
              className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3"
            >
              <h2 className="font-extrabold text-base">مدیریت کدهای تخفیف</h2>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponName}
                  onChange={(e) => setCouponName(e.target.value)}
                  placeholder="کد (مثلا NORUZ25)"
                  dir="ltr"
                  className="flex-1 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-mono"
                />
                <input
                  type="number"
                  value={couponPct}
                  onChange={(e) => setCouponPct(e.target.value)}
                  dir="ltr"
                  className="w-20 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-mono"
                />
                <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--navy)] text-white text-xs font-bold">
                  افزودن
                </button>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                {Object.entries(coupons).map(([code, pct]) => (
                  <span key={code} className="px-2.5 py-1 rounded-lg bg-[var(--bg)] border border-[var(--border)] font-mono">
                    {code} ({pct}٪)
                  </span>
                ))}
              </div>
            </form>
          </div>

          {/* Site Contact & Social Settings */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateSiteSettings(settingsForm);
              notify('تنظیمات تماس، آپارات و شبکه های اجتماعی ذخیره شد.');
            }}
            className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3"
          >
            <h2 className="font-extrabold text-base">تنظیمات تماس، آپارات و سوشال مدیا</h2>
            <div>
              <label className="block text-[11px] font-bold mb-1">لینک کانال آپارات</label>
              <input
                type="url"
                value={settingsForm.aparatUrl}
                onChange={(e) => setSettingsForm({ ...settingsForm, aparatUrl: e.target.value })}
                dir="ltr"
                className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold mb-1">اینستاگرام</label>
                <input
                  type="url"
                  value={settingsForm.instagramUrl}
                  onChange={(e) => setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })}
                  dir="ltr"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">تلگرام</label>
                <input
                  type="url"
                  value={settingsForm.telegramUrl}
                  onChange={(e) => setSettingsForm({ ...settingsForm, telegramUrl: e.target.value })}
                  dir="ltr"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">لینکدین</label>
                <input
                  type="url"
                  value={settingsForm.linkedinUrl}
                  onChange={(e) => setSettingsForm({ ...settingsForm, linkedinUrl: e.target.value })}
                  dir="ltr"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">یوتیوب</label>
                <input
                  type="url"
                  value={settingsForm.youtubeUrl}
                  onChange={(e) => setSettingsForm({ ...settingsForm, youtubeUrl: e.target.value })}
                  dir="ltr"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-mono"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold mb-1">تلفن پشتیبانی</label>
                <input
                  type="text"
                  value={settingsForm.phone}
                  onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                  dir="ltr"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">ایمیل</label>
                <input
                  type="email"
                  value={settingsForm.email}
                  onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                  dir="ltr"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">نشانی</label>
              <input
                type="text"
                value={settingsForm.address}
                onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
              />
            </div>

            {/* Phase 18: Instructor Revenue Network -- global rates */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--border)]">
              <div>
                <label className="block text-[11px] font-bold mb-1">سهم پیش‌فرض مدرس از فروش (٪)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={settingsForm.defaultInstructorSharePercent}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, defaultInstructorSharePercent: Number(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">پورسانت معرفی (٪)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={settingsForm.referralCommissionPercent}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, referralCommissionPercent: Number(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-mono"
                />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold">
              ذخیره تنظیمات سایت
            </button>
          </form>
        </div>
      )}
      {tab === 'admins' && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4">
            <h2 className="font-bold text-base">افزودن مدیر جدید</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              <input
                type="text"
                dir="ltr"
                value={newAdmUser}
                onChange={(e) => setNewAdmUser(e.target.value)}
                placeholder="نام کاربری (مثلا: sara)"
                className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-mono"
              />
              <input
                type="text"
                value={newAdmName}
                onChange={(e) => setNewAdmName(e.target.value)}
                placeholder="نام نمایشی"
                className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
              />
              <input
                type="password"
                dir="ltr"
                value={newAdmPass}
                onChange={(e) => setNewAdmPass(e.target.value)}
                placeholder="رمز عبور (حداقل ۶ نویسه)"
                className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-mono"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={async () => {
                  setAdmMsg('');
                  try {
                    await apiFetch('/api/admin/users', {
                      method: 'POST',
                      body: JSON.stringify({ name: newAdmName, email: newAdmUser, password: newAdmPass }),
                    });
                    setNewAdmUser(''); setNewAdmName(''); setNewAdmPass('');
                    setAdmMsg('مدیر جدید اضافه شد .');
                    loadAdminUsers();
                  } catch (err) {
                    setAdmMsg(err instanceof Error ? err.message : 'خطا در افزودن مدیر');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-bold"
              >
                + افزودن مدیر
              </button>
              {admMsg && <span className="text-xs font-bold text-[var(--primary)]">{admMsg}</span>}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3">
            <h2 className="font-bold text-base">فهرست مدیران فعال</h2>
            {adminUsers.map((adm) => (
              <div key={adm.id} className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-[var(--border)] bg-[var(--bg)]">
                <div>
                  <div className="font-bold text-sm">{adm.name} (<span className="font-mono" dir="ltr">{adm.email}</span>)</div>
                  <div className="text-[11px] text-[var(--muted)]">نقش: {adm.role}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const nextPass = window.prompt(`رمز عبور جدید برای ${adm.email} (حداقل ۶ نویسه):`);
                      if (!nextPass || nextPass.length < 6) return;
                      await apiFetch(`/api/admin/users/${adm.id}/password`, {
                        method: 'PATCH',
                        body: JSON.stringify({ password: nextPass }),
                      });
                      setAdmMsg(`رمز عبور ${adm.email} تغییر یافت .`);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs font-bold"
                  >
                    تغییر رمز
                  </button>
                  {adm.email.toLowerCase() !== 'amir' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(`/api/admin/users/${adm.id}`, { method: 'DELETE' });
                        loadAdminUsers();
                      }}
                      className="px-3 py-1.5 rounded-lg border border-red-300 text-red-600 text-xs font-bold"
                    >
                      حذف
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
