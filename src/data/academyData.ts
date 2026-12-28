export type DepartmentId = 'all' | 'engineering' | 'finance' | 'general';

export interface CourseLessonExercise {
  title: string;
  summary: string;
  duration: string;
  question: string;
  options: { label: string; correct: boolean; feedback: string }[];
}

export interface Course {
  id: string;
  title: string;
  dept: Exclude<DepartmentId, 'all'>;
  deptLabel: string;
  bannerImg: string;
  format: 'حضوری' | 'آنلاین' | 'دوره ضبط‌شده' | 'آفلاین ویدئویی' | 'حضوری / آنلاین' | 'رایگان';
  deliveryType: 'برخط' | 'دوره ضبط‌شده' | 'آفلاین ویدئویی' | 'حضوری' | 'ترکیبی';
  duration: string;
  sessions: string;
  level: 'مقدماتی' | 'میانی' | 'پیشرفته' | 'جامع';
  price: string;
  priceNum: number;
  oldPrice?: string;
  cert: string;
  instructorId: string;
  instructorName?: string;
  desc: string;
  audience: string[];
  syllabus: { title: string; topics: string[] }[];
  sampleLesson: CourseLessonExercise;
  previewVideoUrl?: string;
  // Phase 19: real per-lesson video, keyed by "<chapterIndex>-<topicIndex>"
  // -- the exact same lessonKey scheme already used for completedLessons
  // and progress tracking. A missing key means no video has been uploaded
  // for that lesson yet; the player never shows a fake/placeholder video.
  lessonVideos?: Record<string, { fileId: string; originalName?: string; uploadedAt: string }>;
  ownerId?: string;
  badge?: string;
  status?: 'published' | 'pending';
  salesCount?: number;
  // Phase 22: Content Approval Workflow -- tracked independently of
  // `status` above, which stays exactly what every existing page already
  // reads for public visibility (pending = not public, published =
  // public). 'draft' = not yet submitted; 'submitted' = awaiting admin
  // review; 'approved'/'rejected' = the admin's real decision.
  reviewStatus?: 'draft' | 'submitted' | 'approved' | 'rejected';
  submittedAt?: string;
  rejectionReason?: string;
  reviewHistory?: { decision: 'approve' | 'reject'; reason: string; reviewedBy: string; reviewedAt: string }[];
  isPresale?: boolean;
  version?: string;
  updatePolicy?: string;
  policies?: {
    access: string;
    support: string;
    updates: string;
  };
  readiness?: {
    ready: boolean;
    checkoutAllowed: boolean;
    isPresale: boolean;
    partialUpload?: boolean;
    readinessStatus: 'ready' | 'presale' | 'not_ready';
    totalTopics: number;
    uploadedVideosCount: number;
    missingVideosCount?: number;
    videoCoveragePct?: number;
    expectedReadyAt?: string | null;
    reasons: string[];
    policies: {
      access: string;
      support: string;
      updates: string;
    };
  };
}

export interface DepartmentInfo {
  id: Exclude<DepartmentId, 'all'>;
  title: string;
  subtitle: string;
  bannerImg: string;
  desc: string;
  outcomes: string[];
}

export interface Instructor {
  id: string;
  name: string;
  role: string;
  dept: Exclude<DepartmentId, 'all'>;
  deptLabel: string;
  experience: string;
  bio: string;
  specialties: string[];
}

export interface CalendarEvent {
  id: string;
  courseId?: string;
  title: string;
  deptLabel: string;
  format: string;
  startDate: string;
  schedule: string;
  status: 'در حال ثبت نام' | 'ثبت نام آزاد' | 'تکمیل ظرفیت' | 'برگزار شده';
}

export interface CertificateRecord {
  code: string;
  type?: 'completion' | 'achievement' | 'competency_badge';
  studentName: string;
  courseTitle: string;
  hours: string;
  issueDate: string;
  grade: string;
  status: 'معتبر' | 'منقضی';
  verificationUrl?: string;
  evidence?: Record<string, unknown>;
}

export interface PodcastEpisode {
  id: string;
  title: string;
  host: string;
  duration: string;
  durationSec: number;
  date: string;
  category: string;
  coverImg: string;
  audioUrl: string;
  summary: string;
}

export interface VideoLesson {
  id: string;
  title: string;
  deptLabel: string;
  duration: string;
  coverImg: string;
  videoUrl: string;
  aparatUrl: string;
  desc: string;
  isFree: boolean;
}

export interface ArticleItem {
  id: string;
  title: string;
  category: string;
  author: string;
  readTime: string;
  date: string;
  coverImg: string;
  excerpt: string;
  content: string[];
  published: boolean;
}

export interface MediaAsset {
  id: string;
  name: string;
  type: 'image' | 'audio' | 'video';
  url: string;
  sizeLabel: string;
  uploadedAt: string;
}

export interface SiteSettings {
  phone: string;
  email: string;
  address: string;
  aparatUrl: string;
  instagramUrl: string;
  telegramUrl: string;
  linkedinUrl: string;
  youtubeUrl: string;
  // Phase 18: Instructor Revenue Network -- global rates, admin-editable.
  defaultInstructorSharePercent: number;
  referralCommissionPercent: number;
}

export interface JobPosting {
  id: string;
  title: string;
  company: string;
  industry: string;
  city: string;
  collaborationType: string;
  level: string;
  experienceRequired: string;
  salary?: string;
  requiredSkills: string[];
  preferredSkills: string[];
  relatedCourseId?: string;
  postedAt: string;
  validThrough: string;
  status: 'active' | 'expired';
  desc: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export const INITIAL_JOBS: JobPosting[] = [
  {
    id: 'job-project-control',
    title: 'کارشناس کنترل پروژه ساختمانی',
    company: 'گروه مهندسی و ساخت پلاسما',
    industry: 'ساختمان و عمرانی',
    city: 'اصفهان',
    collaborationType: 'تمام وقت',
    level: 'میانی',
    experienceRequired: 'حداقل ۲ سال سابقه مرتبط',
    salary: 'توافقی + بیمه و پاداش پروژه',
    requiredSkills: ['WBS', 'کنترل هزینه', 'Excel پیشرفته', 'گزارش دهی'],
    preferredSkills: ['Primavera P6', 'متره و برآورد'],
    relatedCourseId: 'metre-estimator',
    postedAt: '۱۴۰۵/۰۹/۱۰',
    validThrough: '۱۴۰۵/۱۱/۳۰',
    status: 'active',
    desc: 'برنامه ریزی زمان بندی پروژه، تهیه گزارش های پیشرفت فیزیکی و مالی، تحلیل انحرافات و هماهنگی با دفتر فنی کارگاه.',
  },
  {
    id: 'job-contractor-accountant',
    title: 'کارشناس مالی و حسابداری پیمانکاری',
    company: 'کارفرمای احرازشده حوزه ساخت (محرمانه)',
    industry: 'پیمانکاری و مالی',
    city: 'تهران',
    collaborationType: 'تمام وقت / ترکیبی',
    level: 'میانی',
    experienceRequired: '۳ سال سابقه پیمانکاری',
    salary: '۲۸ تا ۳۸ میلیون تومان',
    requiredSkills: ['حسابداری پیمانکاری', 'سامانه مودیان', 'بیمه ماده ۳۸', 'صورت وضعیت'],
    preferredSkills: ['لایحه نویسی مالیاتی', 'Excel'],
    relatedCourseId: 'project-finance-expert',
    postedAt: '۱۴۰۵/۰۹/۰۸',
    validThrough: '۱۴۰۵/۱۱/۲۰',
    status: 'active',
    desc: 'کنترل مالی صورت وضعیت پیمانکاران، پیگیری مفاصاحساب بیمه ماده ۳۸، ارسال صورتحساب سامانه مودیان و گزارش نقدینگی.',
  },
  {
    id: 'job-qc-engineer',
    title: 'مهندس کنترل کیفیت (QC) کارگاه ساختمانی',
    company: 'پلاسما مهندسی (Plusma Engineering)',
    industry: 'ساختمان و کنترل کیفیت',
    city: 'اصفهان',
    collaborationType: 'تمام وقت',
    level: 'کارشناس ارشد',
    experienceRequired: 'حداقل ۳ سال نظارت یا QC',
    salary: 'توافقی بر اساس ارزیابی شایستگی',
    requiredSkills: ['کنترل کیفیت بتن', 'برنامه بازرسی ITP', 'مدیریت NCR', 'مقررات ملی ساختمان'],
    preferredSkills: ['مستندسازی ادعا', 'گزارش نویسی'],
    relatedCourseId: 'qc-building-pro',
    postedAt: '۱۴۰۵/۰۹/۱۲',
    validThrough: '۱۴۰۵/۱۲/۱۵',
    status: 'active',
    desc: 'اجرای چک لیست های بازرسی کیفیت پیش از بتن ریزی، سفت کاری و نازک کاری و ثبت گزارش های عدم انطباق تا رفع ایراد.',
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  phone: '0913-600-5330',
  email: 'info@plusmaacademy.ir',
  address: 'اصفهان، خیابان شریف واقفی، کوی شهید شایسته، پلاک ۲۹ — کد پستی ۸۱۵۴۷۱۷۵۶۱',
  aparatUrl: 'https://www.aparat.com/plusmaacademy',
  instagramUrl: 'https://www.instagram.com/plusmaacademy',
  telegramUrl: 'https://t.me/plusmaacademy',
  linkedinUrl: 'https://www.linkedin.com/company/plusmaco',
  youtubeUrl: 'https://www.youtube.com/@plusmaacademy',
  defaultInstructorSharePercent: 70,
  referralCommissionPercent: 5,
};

export const GLOBAL_NAV_LINKS = [
  { label: 'محصولات', href: 'https://plusmaco.ir/products/' },
  { label: 'خدمات', href: 'https://plusmaco.ir/services/' },
  { label: 'اکوسیستم', href: 'https://plusmaco.ir/#ecosystem' },
  { label: 'تریبون', href: 'https://plusmaco.ir/tribune/' },
  { label: 'کلینیک', href: 'https://clinic.plusmaco.ir/' },
  { label: 'آکادمی', href: '/', active: true },
  { label: 'تماس', href: 'https://plusmaco.ir/contact/' },
];

export const LOCAL_NAV_LINKS = [
  { id: 'home', label: 'خانه', to: '/' },
  { id: 'courses', label: 'دوره ها', to: '/courses' },
  { id: 'copilot', label: 'دستیار مسیر شغلی', to: '/copilot' },
  { id: 'resume', label: 'رزومه‌ساز', to: '/career/resume' },
  { id: 'portfolio', label: 'پورتفولیو‌ساز', to: '/career/portfolio' },
  { id: 'jobs', label: 'فرصت های شغلی', to: '/jobs' },
  { id: 'mentors', label: 'بازار منتورها', to: '/mentors' },
  { id: 'packages', label: 'بسته‌های آموزشی', to: '/packages' },
  { id: 'employers', label: 'کارفرمایان', to: '/employers' },
  { id: 'paths', label: 'مسیر یادگیری', to: '/paths' },
  { id: 'media', label: 'پادکست و ویدئو', to: '/media' },
  { id: 'assessments', label: 'مرکز ارزیابی مهارت', to: '/assessments' },
  { id: 'articles', label: 'مقالات', to: '/articles' },
  { id: 'resources', label: 'کتابخانه منابع', to: '/resources' },
  { id: 'instructor-portal', label: 'اساتید', to: '/instructor-portal' },
  { id: 'corporate', label: 'سازمانی', to: '/corporate' },
];

export const DEPARTMENTS: DepartmentInfo[] = [
  {
    id: 'engineering',
    title: 'دپارتمان فنی و مهندسی',
    subtitle: 'کنترل کیفیت، دفتر فنی، متره و اجرای ساختمان',
    bannerImg: '/img/dept-engineering.jpg',
    desc: 'آموزش های مهارتی و کارگاهی بر پایه نقشه های واقعی، فهرست بها، چک لیست های بازرسی کیفیت و مدیریت تاخیرات و ادعا.',
    outcomes: ['آمادگی ورود به دفتر فنی و کارگاه', 'تسلط بر صورت وضعیت و تعدیل', 'بازرسی کیفیت با فرم های واقعی پلاسما'],
  },
  {
    id: 'finance',
    title: 'دپارتمان مالی و حسابداری',
    subtitle: 'مالیات، سامانه مودیان، حسابداری پیمانکاری و مالی پروژه',
    bannerImg: '/img/dept-finance.jpg',
    desc: 'از قانون مالیات های مستقیم و ارزش افزوده تا لایحه نویسی، حسابداری پیمانکاری، بیمه ماده ۳۸ و گزارش دهی مدیران پروژه.',
    outcomes: ['دفاع مالیاتی و کار با سامانه مودیان', 'کنترل مالی صورت وضعیت پیمانکاران', 'مدیریت تنخواه، بیمه و مالیات تکلیفی'],
  },
  {
    id: 'general',
    title: 'دپارتمان عمومی و دیجیتال',
    subtitle: 'اکسل پیشرفته، داشبورد مدیریتی و مهارت های پایه کار',
    bannerImg: '/img/dept-general.jpg',
    desc: 'مهارت های ضروری هر کارشناس و مدیر امروزی برای تحلیل داده، اتوماسیون گزارش ها، کار با مجموعه آفیس و مستندسازی استاندارد.',
    outcomes: ['ساخت داشبوردهای مدیریتی در اکسل', 'تسلط بر INDEX MATCH و XLOOKUP', 'مستندسازی و ارائه حرفه ای گزارش ها'],
  },
];

export const COURSES: Course[] = [
  {
    id: 'qc-building-pro',
    title: 'دوره جامع کنترل کیفیت ساختمان',
    dept: 'engineering',
    deptLabel: 'فنی و مهندسی',
    bannerImg: '/img/covers/qc-building-pro.svg',
    format: 'حضوری / آنلاین',
    deliveryType: 'ترکیبی',
    duration: '۴۲ ساعت (۱۴ جلسه ۳ ساعته)',
    sessions: '۱۴ جلسه ۳ ساعته + بازدید کارگاهی',
    level: 'جامع',
    price: '۲۴,۰۰۰,۰۰۰ تومان',
    priceNum: 24000000,
    cert: 'گواهی بازرسی کیفیت پلاسما',
    instructorId: 'inst-2',
    badge: 'ویژه مهندسان',
    status: 'published',
    salesCount: 48,
    desc: 'آموزش عملی کنترل کیفیت اجرای ساختمان، بازرسی مراحل اسکلت، بتن، تاسیسات و نازک کاری همراه با مدیریت تاخیرات و ادعا.',
    audience: ['مهندسان ناظر و مجری ساختمان', 'کارشناسان کنترل کیفیت پروژه ها', 'فارغ التحصیلان عمران و معماری'],
    syllabus: [
      { title: 'فصل اول: چارچوب کنترل کیفیت و فرم های بازرسی', topics: ['آشنایی با فرم های بازرسی پارامتریک', 'تدوین برنامه بازرسی و آزمون (ITP)', 'ثبت عدم انطباق (NCR) تا اصلاح'] },
      { title: 'فصل دوم: کنترل کیفیت مراحل اجرایی', topics: ['کنترل آرماتوربندی، قالب بندی و بتن ریزی', 'بازرسی سفت کاری، تاسیسات و نازک کاری', 'تحویل موقت و مستندسازی کارگاهی'] },
      { title: 'فصل سوم: تاخیرات، ادعا و ساخت و ساز حرفه ای', topics: ['تحلیل تاخیرات مجاز و غیرمجاز', 'مستندسازی ادعا (Claim) در پروژه ها', 'ساختار ساخت و ساز حرفه ای سازمان'] },
    ],
    sampleLesson: {
      title: 'چک لیست کنترل کیفیت پیش از بتن ریزی',
      summary: 'در این تمرین کوتاه، مهم ترین کنترل های الزامی پیش از صدور مجوز بتن ریزی را بررسی می کنید.',
      duration: '۱۰ دقیقه تمرین',
      question: 'اگر در بازرسی پیش از بتن ریزی، کاور میلگرد در تیرها کمتر از حداقل ضابطه باشد، اقدام صحیح مهندس QC چیست؟',
      options: [
        { label: 'صدور مجوز بتن ریزی و تذکر شفاهی به پیمانکار', correct: false, feedback: 'نادرست است. تذکر شفاهی بدون اصلاح فیزیکی منجر به خوردگی آرماتور و ضعف سازه می شود.' },
        { label: 'توقف بتن ریزی، ثبت عدم انطباق (NCR) و الزام به اصلاح اسپیسرها', correct: true, feedback: 'صحیح! پیش از بتن ریزی باید کاور با اسپیسر استاندارد اصلاح و تاییدیه مجدد ثبت شود.' },
        { label: 'کاهش عیار بتن برای جبران ضخامت', correct: false, feedback: 'نادرست است. تغییر طرح اختلاط ربطی به کاور آرماتور ندارد و کیفیت را کاهش می دهد.' },
      ],
    },
  },
  {
    id: 'tax-0-100',
    title: 'دوره جامع ۰ تا ۱۰۰ مالیات (برخط + ویدئویی)',
    dept: 'finance',
    deptLabel: 'مالی و حسابداری',
    bannerImg: '/img/covers/tax-0-100.svg',
    format: 'حضوری / آنلاین',
    deliveryType: 'برخط',
    duration: '۴۰ ساعت + کارگاه لایحه',
    sessions: '۱۰ جلسه ۴ ساعته',
    level: 'جامع',
    price: '۱۸,۹۰۰,۰۰۰ تومان',
    priceNum: 18900000,
    oldPrice: '۲۱,۰۰۰,۰۰۰ تومان',
    cert: 'گواهی سنجش مهارت آکادمی',
    instructorId: 'inst-1',
    badge: 'پرمخاطب',
    status: 'published',
    salesCount: 92,
    desc: 'از یادگیری قوانین مالیاتی، ارزش افزوده و سامانه مودیان تا لایحه نویسی و دفاع حرفه ای در هیئت های حل اختلاف.',
    audience: ['حسابداران و مدیران مالی', 'مشاوران مالیاتی و پیمانکاران', 'علاقه مندان به ورود تخصصی به حوزه مالیات'],
    syllabus: [
      { title: 'فصل اول: قوانین مالیاتی و ارزش افزوده', topics: ['مالیات های مستقیم و معافیت ها', 'مالیات بر ارزش افزوده در عمل', 'مالیات تکلیفی و پیمانکاری'] },
      { title: 'فصل دوم: سامانه مودیان و اظهارنامه', topics: ['کار با کارپوشه سامانه مودیان', 'ارسال صورتحساب الکترونیکی', 'تهیه و ارسال اظهارنامه عملکرد'] },
      { title: 'فصل سوم: لایحه نویسی و دفاع مالیاتی', topics: ['تحلیل برگ تشخیص و مستندات', 'نگارش لایحه دفاعیه مستند', 'شبیه سازی دفاع در هیئت حل اختلاف'] },
    ],
    sampleLesson: {
      title: 'تشخیص شمول یا معافیت در صورتحساب پیمانکاری',
      summary: 'بررسی نحوه برخورد با مالیات تکلیفی و ارزش افزوده در قراردادهای اجرایی.',
      duration: '۸ دقیقه تمرین',
      question: 'در قراردادهای پیمانکاری مشمول ارزش افزوده، مبنای محاسبه مالیات بر ارزش افزوده در هر صورت وضعیت چیست؟',
      options: [
        { label: 'فقط مبلغ سود پیمانکار', correct: false, feedback: 'نادرست است. مبنای ارزش افزوده کل مبلغ کارکرد تاییدشده مشمول است.' },
        { label: 'مبلغ ناخالص کارکرد تاییدشده پیش از کسور قانونی', correct: true, feedback: 'صحیح! مالیات ارزش افزوده روی کارکرد ناخالص تاییدشده محاسبه و با پیمانکار تسویه می شود.' },
        { label: 'مبلغ خالص پرداختی پس از کسر سپرده بیمه', correct: false, feedback: 'نادرست است. کسور بیمه و حسن انجام کار از مبلغ مشمول ارزش افزوده کم نمی شوند.' },
      ],
    },
  },
  {
    id: 'project-finance-expert',
    title: 'کارشناس مالی پروژه (بسته آفلاین ویدئویی)',
    dept: 'finance',
    deptLabel: 'مالی و حسابداری',
    bannerImg: '/img/covers/project-finance-expert.svg',
    format: 'آفلاین ویدئویی',
    deliveryType: 'آفلاین ویدئویی',
    duration: '۳۶ ساعت ویدئو HD + فایل اکسل',
    sessions: '۳۲ ویدئو آموزشی + تمرین صورت وضعیت',
    level: 'میانی',
    price: '۱۴,۵۰۰,۰۰۰ تومان',
    priceNum: 14500000,
    cert: 'گواهی مهارت + معرفی به کار',
    instructorId: 'inst-1',
    badge: 'آفلاین ویدئویی',
    status: 'published',
    salesCount: 64,
    desc: 'دسترسی همیشگی به ویدئوهای ضبط شده حسابداری پیمانکاری، کنترل صورت وضعیت، سپرده بیمه ماده ۳۸ و تنخواه کارگاهی.',
    audience: ['حسابداران شرکت های ساختمانی', 'کارشناسان مالی پروژه و کارگاه', 'مدیران مالی متقاضی کنترل پروژه'],
    syllabus: [
      { title: 'فصل اول: ساختار حسابداری پیمانکاری', topics: ['کدینگ مالی پروژه و مراکز هزینه', 'ثبت تنخواه کارگاهی و خرید مصالح', 'کنترل حساب پیمانکاران جزء'] },
      { title: 'فصل دوم: کنترل مالی صورت وضعیت', topics: ['بررسی کسور قانونی (بیمه، مالیات، حسن انجام کار)', 'کنترل استهلاک پیش پرداخت در صورت وضعیت تجمعی', 'محاسبه تعدیل و مابه التفاوت'] },
      { title: 'فصل سوم: بیمه تامین اجتماعی و گزارش دهی', topics: ['ضوابط ماده ۳۸ تامین اجتماعی و مفاصاحساب', 'گزارش جریان نقدی (Cash Flow) پروژه', 'داشبورد بهای تمام شده کار (Job Costing)'] },
    ],
    sampleLesson: {
      title: 'کنترل استهلاک پیش پرداخت در صورت وضعیت تجمعی',
      summary: 'چگونه از کسر مضاعف پیش پرداخت در صورت وضعیت های دوره ای جلوگیری کنیم؟',
      duration: '۱۰ دقیقه تمرین',
      question: 'اگر پیش پرداخت ۱۵ درصد باشد و کارکرد تجمعی تا دوره دوم به ۱۰ میلیارد تومان برسد، پیش پرداخت مستهلک شده تجمعی چقدر است؟',
      options: [
        { label: '۱.۵ میلیارد تومان تجمعی (و ما به التفاوت دوره اول کسر می شود)', correct: true, feedback: 'صحیح! استهلاک روی کارکرد تجمعی محاسبه و مبلغ مستهلک شده قبلی از آن کسر می شود.' },
        { label: '۱.۵ میلیارد تومان فقط در دوره دوم مجدد کسر شود', correct: false, feedback: 'نادرست است. کسر مجدد بدون کسر دوره اول باعث کسر مضاعف می شود.' },
        { label: 'کل پیش پرداخت در همان دوره اول کسر شود', correct: false, feedback: 'نادرست است. طبق ضوابط پیمان، استهلاک به صورت تناسبی با پیشرفت کارکرد انجام می شود.' },
      ],
    },
  },
  {
    id: 'metre-estimator',
    title: 'متره، برآورد و صورت وضعیت نویسی',
    dept: 'engineering',
    deptLabel: 'فنی و مهندسی',
    bannerImg: '/img/covers/metre-estimator.svg',
    format: 'آفلاین ویدئویی',
    deliveryType: 'آفلاین ویدئویی',
    duration: '۳۲ ساعت ویدئو + نقشه واقعی',
    sessions: '۲۴ جلسه ویدئویی کامل',
    level: 'میانی',
    price: '۱۲,۰۰۰,۰۰۰ تومان',
    priceNum: 12000000,
    cert: 'گواهی دفتر فنی پلاسما',
    instructorId: 'inst-2',
    badge: 'پروژه محور',
    status: 'published',
    salesCount: 75,
    desc: 'آموزش عملی ویدئویی فهرست بها، متره برداری از نقشه های اجرایی واقعی، تنظیم صورت وضعیت موقت و قطعی و محاسبه تعدیل.',
    audience: ['مهندسان دفتر فنی', 'پیمانکاران و برآوردکاران پروژه', 'کارشناسان کنترل پروژه'],
    syllabus: [
      { title: 'فصل اول: نقشه خوانی و متره برداری', topics: ['تفسیر نقشه های معماری و سازه', 'تنظیم ریز متره ابنیه در اکسل', 'استخراج مصالح و احجام کار'] },
      { title: 'فصل دوم: فهرست بها و آیتم های ستاره دار', topics: ['ساختار فهرست بهای ابنیه', 'آنالیز بها و قیمت جدید (ستاره دار)', 'ضرایب منطقه ای، ارتفاع و بالاسری'] },
      { title: 'فصل سوم: صورت وضعیت و تعدیل', topics: ['تنظیم صورت وضعیت موقت و قطعی', 'شاخص های تعدیل و محاسبه مابه التفاوت', 'لایحه تاخیرات پیمان'] },
    ],
    sampleLesson: {
      title: 'استخراج دقیق احجام بتن و آرماتور از نقشه',
      summary: 'مرور نکات کلیدی کسر تداخل ها و همپوشانی در ریز متره سازه.',
      duration: '۱۲ دقیقه تمرین',
      question: 'در متره برداری اسکلت بتنی، محل اتصال تیر و ستون به چه صورت محاسبه می شود؟',
      options: [
        { label: 'حجم اتصال برای هر دو عضو حساب شود', correct: false, feedback: 'نادرست است. محاسبه مضاعف باعث خطای برآورد می شود.' },
        { label: 'حجم اتصال فقط یک بار (معمولا در ستون یا تیر طبق دستورالعمل فهرست بها) لحاظ شود', correct: true, feedback: 'صحیح! تداخل تیر و ستون نباید دو بار متره شود و طبق ضابطه فصل مربوطه عمل می شود.' },
        { label: 'تیر و ستون بدون تداخل جمع شوند و ۱۰ درصد اضافه شود', correct: false, feedback: 'نادرست است. متره باید دقیق و بر اساس ابعاد نقشه باشد.' },
      ],
    },
  },
  {
    id: 'excel-index-match',
    title: 'دوره جامع اکسل و INDEX MATCH',
    dept: 'general',
    deptLabel: 'عمومی و دیجیتال',
    bannerImg: '/img/covers/excel-index-match.svg',
    format: 'آفلاین ویدئویی',
    deliveryType: 'آفلاین ویدئویی',
    duration: '۲۴ ساعت ویدئو پروژه محور',
    sessions: '۱۸ ویدئو + فایل تمرین',
    level: 'میانی',
    price: '۶,۸۰۰,۰۰۰ تومان',
    priceNum: 6800000,
    cert: 'گواهی عملی پلاسما آکادمی',
    instructorId: 'inst-3',
    badge: 'پرکاربرد',
    status: 'published',
    salesCount: 118,
    desc: 'تسلط بر داده، توابع پیشرفته جست وجو، داشبوردسازی مدیریتی و اتوماسیون گزارش های مالی و مهندسی.',
    audience: ['کارشناسان مالی، اداری و دفتر فنی', 'مدیران پروژه و تحلیلگران داده', 'تمام شاغلان نیازمند سرعت و دقت در اکسل'],
    syllabus: [
      { title: 'فصل اول: توابع جست وجو و منطقی', topics: ['ترکیب حرفه ای INDEX و MATCH', 'تابع XLOOKUP و جست وجوی دوطرفه', 'توابع شرطی تو در تو و مدیریت خطا'] },
      { title: 'فصل دوم: پاک سازی و تحلیل داده', topics: ['استانداردسازی داده های خام', 'Pivot Table و Slicer های تعاملی', 'قالب بندی شرطی (Conditional Formatting)'] },
      { title: 'فصل سوم: ساخت داشبورد مدیریتی', topics: ['طراحی داشبورد کنترل هزینه و پیشرفت', 'نمودارهای پویا و شاخص های KPI', 'اتوماسیون گزارش ماهانه'] },
    ],
    sampleLesson: {
      title: 'جست وجوی دوطرفه با INDEX و MATCH',
      summary: 'پیدا کردن نرخ مصالح بر اساس کد کالا و تاریخ بدون محدودیت VLOOKUP.',
      duration: '۷ دقیقه تمرین',
      question: 'چرا ترکیب INDEX و MATCH در جدول های بزرگ مهندسی و مالی بر VLOOKUP برتری دارد؟',
      options: [
        { label: 'امکان جست وجو به چپ و راست، عدم شکستن فرمول با جابه جایی ستون و سرعت بالاتر', correct: true, feedback: 'صحیح! با تغییر ترتیب ستون ها فرمول خراب نمی شود و ستون کلید می تواند هر جایی باشد.' },
        { label: 'فقط برای اعداد صحیح کار می کند', correct: false, feedback: 'نادرست است. INDEX و MATCH برای متن، تاریخ و عدد کار می کند.' },
        { label: 'نیازی به محدوده جست وجو ندارد', correct: false, feedback: 'نادرست است. محدوده هدف و ستون تطبیق مشخص می شوند.' },
      ],
    },
  },
  {
    id: 'icdl-practical',
    title: 'دوره ICDL کاربردی',
    dept: 'general',
    deptLabel: 'عمومی و دیجیتال',
    bannerImg: '/img/covers/icdl-practical.svg',
    format: 'حضوری',
    deliveryType: 'حضوری',
    duration: '۳۰ ساعت کارگاهی',
    sessions: '۱۰ جلسه ۳ ساعته',
    level: 'مقدماتی',
    price: '۴,۲۰۰,۰۰۰ تومان',
    priceNum: 4200000,
    cert: 'گواهی مهارت پایه دیجیتال',
    instructorId: 'inst-3',
    status: 'published',
    salesCount: 41,
    desc: 'آغاز مسیر حرفه ای در محیط کار: Word، Excel، PowerPoint و ابزارهای اداری و مستندسازی روزمره.',
    audience: ['تازه واردان به بازار کار', 'کارمندان اداری و پشتیبانی پروژه', 'دانشجویان رشته های فنی و علوم انسانی'],
    syllabus: [
      { title: 'فصل اول: مستندسازی در Word', topics: ['تنظیم نامه های اداری و قراردادها', 'فهرست مطالب خودکار و شماره گذاری', 'خروجی PDF استاندارد و چاپ'] },
      { title: 'فصل دوم: کار با جدول و فرمول در Excel', topics: ['مدیریت لیست ها و فیلترها', 'فرمول های جمع، میانگین و شرط پایه', 'نمودارهای سریع گزارش کار'] },
      { title: 'فصل سوم: ارائه و مکاتبات', topics: ['ساخت اسلاید حرفه ای در PowerPoint', 'مدیریت ایمیل و فایل های ابری', 'امنیت پایه اطلاعات در محیط کار'] },
    ],
    sampleLesson: {
      title: 'استانداردسازی یک نامه رسمی در Word',
      summary: 'تنظیم سرصفحه، ترازبندی RTL و فونت استاندارد در اسناد اداری.',
      duration: '۸ دقیقه تمرین',
      question: 'برای جلوگیری از به هم ریختگی اعداد و عبارات انگلیسی درون متن فارسی Word بهترین کار چیست؟',
      options: [
        { label: 'تنظیم جهت پاراگراف روی Right-to-Left (RTL) پیش از تایپ', correct: true, feedback: 'صحیح! جهت پاراگراف RTL چیدمان علائم نگارشی و کلمات لاتین را استاندارد نگه می دارد.' },
        { label: 'استفاده از کلید Space متعدد بین کلمات', correct: false, feedback: 'نادرست است. فاصله اضافی در سایزهای مختلف صفحه به هم می ریزد.' },
        { label: 'تبدیل کل متن به تصویر', correct: false, feedback: 'نادرست است. متن قابل ویرایش و جست وجو باقی نمی ماند.' },
      ],
    },
  },
];

export const INITIAL_PODCASTS: PodcastEpisode[] = [
  {
    id: 'pod-1',
    title: 'اپیزود ۱: چرا کنترل کیفیت در کارگاه از طراحی مهم تر است؟',
    host: 'تیم مهندسی پلاسما آکادمی',
    duration: '۱۸:۴۰',
    durationSec: 1120,
    date: '۱۴۰۵/۰۹/۱۲',
    category: 'فنی و مهندسی',
    coverImg: '/img/dept-engineering.jpg',
    audioUrl: '',
    summary: 'گفت وگو درباره هزینه های پنهان دوباره کاری در پروژه های ساختمانی و نقش چک لیست های پارامتریک در پیشگیری از خطا.',
  },
  {
    id: 'pod-2',
    title: 'اپیزود ۲: خطاهای رایج پیمانکاران در سامانه مودیان و ماده ۳۸',
    host: 'تیم مالی و مالیاتی پلاسما',
    duration: '۲۲:۱۵',
    durationSec: 1335,
    date: '۱۴۰۵/۰۹/۰۸',
    category: 'مالی و مالیاتی',
    coverImg: '/img/dept-finance.jpg',
    audioUrl: '',
    summary: 'بررسی پرونده های واقعی جرایم مالیاتی و نحوه مستندسازی صحیح صورت وضعیت ها برای اخذ مفاصاحساب بیمه.',
  },
  {
    id: 'pod-3',
    title: 'اپیزود ۳: از فایل اکسل پراکنده تا داشبورد تصمیم گیری مدیر پروژه',
    host: 'واحد تحلیل داده آکادمی',
    duration: '۱۵:۲۰',
    durationSec: 920,
    date: '۱۴۰۵/۰۹/۰۲',
    category: 'دیجیتال و داده',
    coverImg: '/img/dept-general.jpg',
    audioUrl: '',
    summary: 'چگونه گزارش های روزانه کارگاه و مالی را با INDEX MATCH و Pivot Table به یک داشبورد زنده تبدیل کنیم.',
  },
];

export const INITIAL_VIDEOS: VideoLesson[] = [
  {
    id: 'vid-1',
    title: 'تحلیل عملی صورت وضعیت موقت و کسور قانونی',
    deptLabel: 'فنی و مهندسی',
    duration: '۱۴:۳۰',
    coverImg: '/img/dept-engineering.jpg',
    videoUrl: '',
    aparatUrl: 'https://www.aparat.com/plusmaacademy',
    desc: 'گام به گام بررسی ستون های صورت وضعیت، تعدیل و جلوگیری از کسر مضاعف پیش پرداخت.',
    isFree: true,
  },
  {
    id: 'vid-2',
    title: 'نکات طلایی لایحه نویسی مالیاتی برای پیمانکاران',
    deptLabel: 'مالی و حسابداری',
    duration: '۱۹:۱۰',
    coverImg: '/img/dept-finance.jpg',
    videoUrl: '',
    aparatUrl: 'https://www.aparat.com/plusmaacademy',
    desc: 'ساختار یک لایحه دفاعیه مستند بر اساس اسناد حسابداری و قراردادهای پیمانکاری.',
    isFree: true,
  },
  {
    id: 'vid-3',
    title: 'ترفندهای INDEX MATCH و XLOOKUP در جداول قیمت مصالح',
    deptLabel: 'عمومی و دیجیتال',
    duration: '۱۲:۴۵',
    coverImg: '/img/dept-general.jpg',
    videoUrl: '',
    aparatUrl: 'https://www.aparat.com/plusmaacademy',
    desc: 'جست وجوی سریع چندشرطی و خودکارسازی برآورد هزینه ها در اکسل.',
    isFree: true,
  },
];

export const INITIAL_ARTICLES: ArticleItem[] = [
  {
    id: 'art-qc-checklist',
    title: 'راهنمای جامع تدوین برنامه بازرسی و آزمون (ITP) در پروژه های ساختمانی',
    category: 'کنترل کیفیت',
    author: 'تحریریه فنی پلاسما آکادمی',
    readTime: '۶ دقیقه مطالعه',
    date: '۱۴۰۵/۰۹/۱۰',
    coverImg: '/img/dept-engineering.jpg',
    excerpt: 'چگونه نقاط توقف (Hold Point) و بازرسی پیش از بتن ریزی را طوری تعریف کنیم که دوباره کاری به صفر نزدیک شود؟',
    content: [
      'برنامه بازرسی و آزمون یا ITP ستون فقرات کنترل کیفیت در کارگاه ساختمانی است. بدون تعیین نقاط توقف روشن، بسیاری از خطاهای اجرایی پس از بتن ریزی یا پوشاندن سطوح آشکار می شوند که هزینه اصلاح آن ها چندین برابر است.',
      'در چارچوب پلاسما آکادمی، هر فعالیت اجرایی به ۳ سطح کنترل تقسیم می شود: بازرسی پیش از شروع (مواد و نقشه)، بازرسی حین اجرا و تایید نهایی. ثبت مستند عدم انطباق (NCR) تنها زمانی موثر است که ریشه خطا و اقدام اصلاحی نیز ثبت شود.',
    ],
    published: true,
  },
  {
    id: 'art-tax-moadian',
    title: 'چهار خطای پرهزینه پیمانکاران در ارسال صورتحساب سامانه مودیان',
    category: 'مالی و مالیاتی',
    author: 'گروه مالی و مالیاتی آکادمی',
    readTime: '۵ دقیقه مطالعه',
    date: '۱۴۰۵/۰۹/۰۴',
    coverImg: '/img/dept-finance.jpg',
    excerpt: 'تفاوت ثبت کارکرد تجمعی با صورتحساب دوره ای و تاثیر آن بر جرایم ماده ۱۶۹ و ارزش افزوده.',
    content: [
      'بسیاری از شرکت های پیمانکاری به دلیل ناهماهنگی بین واحد دفتر فنی و حسابداری، تاریخ تایید کارفرما را با تاریخ صدور صورتحساب الکترونیکی تطبیق نمی دهند و همین موضوع باعث رد اعتبار مالیاتی می شود.',
      'در دوره جامع مالیات پلاسما آکادمی، جریان کامل صدور، اصلاح، ابطال و تطبیق صورتحساب پیمانکاری روی پرونده های واقعی تمرین می شود.',
    ],
    published: true,
  },
  {
    id: 'art-excel-dashboard',
    title: 'چرا گزارش های مالی پروژه در اکسل به داشبورد مدیریتی نیاز دارند؟',
    category: 'دیجیتال و داده',
    author: 'دپارتمان عمومی و دیجیتال',
    readTime: '۴ دقیقه مطالعه',
    date: '۱۴۰۵/۰۸/۲۸',
    coverImg: '/img/dept-general.jpg',
    excerpt: 'تبدیل جدول های طولانی بهای تمام شده به شاخص های بصری انحراف هزینه و جریان نقدی.',
    content: [
      'مدیر پروژه فرصت بررسی صدها ردیف تنخواه و صورت وضعیت را ندارد. یک داشبورد استاندارد باید در ۱۰ ثانیه وضعیت انحراف بودجه، مطالبات و جریان نقدی پیش رو را نشان دهد.',
      'با ترکیب توابع جست وجوی پویا، جداول محوری و نمودارهای مقایسه‌ای، تمام داده های کارگاه به تصمیم های دقیق مدیریتی تبدیل می شوند.',
    ],
    published: true,
  },
];

export const INITIAL_MEDIA_ASSETS: MediaAsset[] = [
  { id: 'm-1', name: 'hero-academy.jpg', type: 'image', url: '/img/hero-academy.jpg', sizeLabel: '573 KB', uploadedAt: '۱۴۰۵/۰۹/۱۲' },
  { id: 'm-2', name: 'dept-engineering.jpg', type: 'image', url: '/img/dept-engineering.jpg', sizeLabel: '642 KB', uploadedAt: '۱۴۰۵/۰۹/۱۲' },
  { id: 'm-3', name: 'dept-finance.jpg', type: 'image', url: '/img/dept-finance.jpg', sizeLabel: '535 KB', uploadedAt: '۱۴۰۵/۰۹/۱۲' },
  { id: 'm-4', name: 'dept-general.jpg', type: 'image', url: '/img/dept-general.jpg', sizeLabel: '570 KB', uploadedAt: '۱۴۰۵/۰۹/۱۲' },
];

export const LEARNING_STEPS = [
  { step: '۱', title: 'ارزیابی نیاز', desc: 'از کجا شروع می کنید و با آزمون مسیر به چه مهارتی می رسید.' },
  { step: '۲', title: 'دوره تخصصی', desc: 'آموزش برخط، آفلاین ویدئویی یا حضوری بر پایه نیاز واقعی صنعت.' },
  { step: '۳', title: 'تمرین واقعی', desc: 'کارورزی و تمرین روی نقشه، پرونده مالیاتی و چک لیست واقعی.' },
  { step: '۴', title: 'سنجش و گواهی', desc: 'سنجش عملی یادگیری و صدور گواهی قابل استعلام.' },
  { step: '۵', title: 'اتصال به کار', desc: 'معرفی افراد آماده به کار به پروژه ها و شرکت های اکوسیستم پلاسما.' },
];

export const INSTRUCTORS: Instructor[] = [
  {
    id: 'inst-1',
    name: 'تیم مدرسان مالی و مالیاتی',
    role: 'مشاوران رسمی مالیاتی و مدیران مالی پروژه',
    dept: 'finance',
    deptLabel: 'مالی و حسابداری',
    experience: 'بیش از ۱۲ سال تجربه پرونده های پیمانکاری و مالیاتی',
    bio: 'متشکل از مدیران مالی شرکت های پیمانکاری و مشاوران دفاع مالیاتی با سابقه حل پرونده های واقعی در هیئت های حل اختلاف و تنظیم ساختار حسابداری پروژه.',
    specialties: ['مالیات بر ارزش افزوده و سامانه مودیان', 'حسابداری پیمانکاری و ماده ۳۸', 'لایحه نویسی و دفاع مالیاتی'],
  },
  {
    id: 'inst-2',
    name: 'تیم مدرسان دفتر فنی و کنترل کیفیت',
    role: 'مهندسان ارشد کنترل پروژه، متره و بازرسی کیفیت',
    dept: 'engineering',
    deptLabel: 'فنی و مهندسی',
    experience: 'تجربه مستقیم در کارگاه های ساختمانی و پروژه های کلان',
    bio: 'مهندسان با سابقه اجرا، نظارت، متره و کنترل کیفیت که فرم های واقعی بازرسی پلاسما و صورت وضعیت نویسی را روی پروژه های جاری پیاده سازی می کنند.',
    specialties: ['کنترل کیفیت و بازرسی کارگاه', 'متره، فهرست بها و تعدیل', 'مدیریت تاخیرات و ادعا'],
  },
  {
    id: 'inst-3',
    name: 'تیم مدرسان مهارت های دیجیتال',
    role: 'متخصصان تحلیل داده، اکسل پیشرفته و اتوماسیون',
    dept: 'general',
    deptLabel: 'عمومی و دیجیتال',
    experience: 'طراحی داشبوردهای مدیریتی برای شرکت های ساختمانی',
    bio: 'مدرسان عملی ابزارهای داده و داشبوردسازی با تمرکز بر تبدیل گزارش های پراکنده کارگاهی و مالی به داشبوردهای تصمیم گیری سریع.',
    specialties: ['توابع پیشرفته اکسل و INDEX MATCH', 'داشبوردهای KPI پروژه', 'استانداردسازی اسناد اداری'],
  },
];

export const CALENDAR_EVENTS: (CalendarEvent & { isoDate?: string })[] = [
  {
    id: 'ev-1',
    courseId: 'qc-building-pro',
    title: 'دوره جامع کنترل کیفیت ساختمان (۴۲ ساعت)',
    deptLabel: 'فنی و مهندسی',
    format: 'حضوری (اصفهان)',
    startDate: 'دی ۱۴۰۵',
    isoDate: '2027-01-10',
    schedule: 'پنجشنبه ها ۹ تا ۱۲ (۱۴ جلسه)',
    status: 'در حال ثبت نام',
  },
  {
    id: 'ev-2',
    courseId: 'tax-0-100',
    title: 'دوره جامع ۰ تا ۱۰۰ مالیات',
    deptLabel: 'مالی و حسابداری',
    format: 'حضوری + آنلاین',
    startDate: 'دی ۱۴۰۵',
    isoDate: '2027-01-15',
    schedule: 'شنبه و سه شنبه ۱۷ تا ۲۱',
    status: 'در حال ثبت نام',
  },
  {
    id: 'ev-3',
    courseId: 'metre-estimator',
    title: 'کارگاه رایگان تحلیل صورت وضعیت و تعدیل',
    deptLabel: 'فنی و مهندسی',
    format: 'آنلاین (وبینار)',
    startDate: '۲۸ آذر ۱۴۰۵',
    isoDate: '2026-12-18',
    schedule: 'جمعه ۱۸ تا ۲۰',
    status: 'برگزار شده',
  },
  {
    id: 'ev-4',
    courseId: 'excel-index-match',
    title: 'دوره جامع اکسل و INDEX MATCH',
    deptLabel: 'عمومی و دیجیتال',
    format: 'دوره ضبط‌شده (پنل آنلاین) + رفع اشکال',
    startDate: 'بهمن ۱۴۰۵',
    isoDate: '2027-01-25',
    schedule: 'دسترسی فوری به پنل آنلاین',
    status: 'در حال ثبت نام',
  },
  {
    id: 'ev-5',
    courseId: 'project-finance-expert',
    title: 'کارشناس مالی پروژه و بیمه ماده ۳۸',
    deptLabel: 'مالی و حسابداری',
    format: 'دوره ضبط‌شده (پنل آنلاین)',
    startDate: 'اسفند ۱۴۰۵',
    isoDate: '2027-02-20',
    schedule: 'دسترسی در پنل آنلاین',
    status: 'در حال ثبت نام',
  },
];

export const SAMPLE_CERTIFICATES: CertificateRecord[] = [
  {
    code: 'PA-1405-1042',
    studentName: 'امیرحسین رضایی',
    courseTitle: 'دوره جامع کنترل کیفیت ساختمان (۴۲ ساعت)',
    hours: '۴۲ ساعت حضوری + ارزیابی کارگاهی',
    issueDate: '۱۴۰۵/۰۸/۲۰',
    grade: 'عالی (۹۴ از ۱۰۰)',
    status: 'معتبر',
  },
  {
    code: 'PA-1405-1088',
    studentName: 'سارا محمدی',
    courseTitle: 'دوره جامع ۰ تا ۱۰۰ مالیات',
    hours: '۴۰ ساعت + کارگاه لایحه نویسی',
    issueDate: '۱۴۰۵/۰۹/۰۵',
    grade: 'ممتاز (۹۶ از ۱۰۰)',
    status: 'معتبر',
  },
  {
    code: 'PA-1405-1104',
    studentName: 'علیرضا کریمی',
    courseTitle: 'دوره جامع اکسل و INDEX MATCH',
    hours: '۲۴ ساعت پروژه محور',
    issueDate: '۱۴۰۵/۰۹/۱۰',
    grade: 'قبول (۸۸ از ۱۰۰)',
    status: 'معتبر',
  },
];

export const ECOSYSTEM_LINKS = [
  {
    title: 'پلاسما کلینیک',
    desc: 'عارضه یابی سازمان؛ نیاز آموزشی شرکت از دل مسئله واقعی آن بیرون می آید.',
    href: 'https://clinic.plusmaco.ir/',
  },
  {
    title: 'پلاسما کنترل کیفیت',
    desc: 'چک لیست و فرایند واقعی کنترل کیفیت؛ زمینه تمرین برای مهارت های اجرایی.',
    href: 'https://qc.plusmaco.ir/',
  },
  {
    title: 'پلاسما تریبون',
    desc: 'راهنماها و مقاله های تخصصی ساختمان؛ مطالعه آزاد پیش و پس از هر دوره.',
    href: 'https://plusmaco.ir/tribune/',
  },
  {
    title: 'ابزارهای پلاسما',
    desc: 'تصمیم یار، قانون یار و قرارداد یار؛ ابزارهایی که آموخته ها را در کار روزانه به کار می گیرند.',
    href: 'https://plusmaco.ir/products/',
  },
];

export const FAQS: FaqItem[] = [
  {
    q: 'تفاوت سایت جدید academy.plusmaco.ir با نسخه قبلی چیست؟',
    a: 'تمام دوره های حضوری، برخط و آفلاین ویدئویی، پادکست ها، مقالات، پنل اساتید، پنل مدیریت سایت، استعلام گواهینامه و پنل کارآموز در یک ساختار یکپارچه در academy.plusmaco.ir قرار گرفته اند.',
  },
  {
    q: 'دوره ها حضوری است یا آنلاین و ویدئویی؟',
    a: 'هر سه حالت. دوره های حضوری در شعبه اصفهان، دوره های برخط به صورت آنلاین زنده و دوره های آفلاین ویدئویی با دسترسی همیشگی و فایل های تمرین ارائه می شوند.',
  },
  {
    q: 'آیا اساتید می توانند دوره های خود را در سایت منتشر کنند و بفروشند؟',
    a: 'بله. از بخش پنل اساتید می توانید دوره برخط یا آفلاین ویدئویی خود را همراه با سرفصل و فایل معرفی ثبت کنید تا پس از تایید مدیر آکادمی در کاتالوگ فروش قرار گیرد.',
  },
  {
    q: 'آیا گواهی پایان دوره قابل استعلام است؟',
    a: 'بله. پس از قبولی در سنجش عملی، گواهی با کد یکتا صادر می شود که از صفحه استعلام گواهینامه قابل بررسی است.',
  },
];
