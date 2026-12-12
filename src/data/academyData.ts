export type DepartmentId = 'all' | 'engineering' | 'finance' | 'general';

export interface Course {
  id: string;
  title: string;
  dept: Exclude<DepartmentId, 'all'>;
  deptLabel: string;
  format: 'حضوری' | 'آنلاین' | 'حضوری / آنلاین' | 'رایگان';
  duration: string;
  price: string;
  oldPrice?: string;
  cert: string;
  desc: string;
  syllabus: string[];
  badge?: string;
}

export interface Instructor {
  id: string;
  name: string;
  role: string;
  deptLabel: string;
  experience: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  format: string;
  startDate: string;
  status: 'در حال ثبت‌نام' | 'ثبت‌نام آزاد' | 'تکمیل ظرفیت';
}

export interface FaqItem {
  q: string;
  a: string;
}

export const GLOBAL_NAV_LINKS = [
  { label: 'محصولات', href: 'https://plusmaco.ir/products/' },
  { label: 'خدمات', href: 'https://plusmaco.ir/services/' },
  { label: 'اکوسیستم', href: 'https://plusmaco.ir/#ecosystem' },
  { label: 'تریبون', href: 'https://plusmaco.ir/tribune/' },
  { label: 'کلینیک', href: 'https://plusmaco.ir/clinic/' },
  { label: 'آکادمی', href: '#top', active: true },
  { label: 'تماس', href: 'https://plusmaco.ir/contact/' },
];

export const LOCAL_NAV_LINKS = [
  { id: 'learning-path', label: 'مسیر یادگیری', href: '#learning-path' },
  { id: 'courses', label: 'دوره‌ها', href: '#courses' },
  { id: 'instructors', label: 'مدرسان', href: '#instructors' },
  { id: 'calendar', label: 'تقویم', href: '#calendar' },
  { id: 'sample-lesson', label: 'نمونه درس', href: '#sample-lesson' },
];

export const COURSES: Course[] = [
  {
    id: 'tax-0-100',
    title: 'دوره جامع ۰ تا ۱۰۰ مالیات',
    dept: 'finance',
    deptLabel: 'مالی و حسابداری',
    format: 'حضوری / آنلاین',
    duration: '۴۰ ساعت + کارگاه لایحه',
    price: '۱۸,۹۰۰,۰۰۰ تومان',
    oldPrice: '۲۱,۰۰۰,۰۰۰',
    cert: 'گواهی سنجش مهارت آکادمی',
    badge: 'پرمخاطب',
    desc: 'از یادگیری قوانین مالیاتی، ارزش افزوده و سامانه مودیان تا لایحه‌نویسی و دفاع حرفه‌ای در هیئت‌ها.',
    syllabus: [
      'قانون مالیات‌های مستقیم و ارزش افزوده در عمل',
      'کار با سامانه مودیان و ارسال اظهارنامه',
      'اصول لایحه‌نویسی و دفاع مالیاتی روی پرونده واقعی',
    ],
  },
  {
    id: 'project-finance-expert',
    title: 'کارشناس مالی پروژه',
    dept: 'finance',
    deptLabel: 'مالی و حسابداری',
    format: 'حضوری',
    duration: '۳۶ ساعت + تمرین صورت‌وضعیت',
    price: '۱۴,۵۰۰,۰۰۰ تومان',
    cert: 'گواهی مهارت + معرفی به کار',
    desc: 'حسابداری پیمانکاری، کنترل صورت‌وضعیت، سپرده بیمه ماده ۳۸، تنخواه کارگاهی و گزارش‌دهی به مدیر پروژه.',
    syllabus: [
      'ساختار حسابداری پیمانکاری و کدینگ پروژه',
      'کنترل مالی صورت‌وضعیت‌ها و تعدیل',
      'مفاصاحساب بیمه و مالیات تکلیفی پیمانکاران',
    ],
  },
  {
    id: 'excel-index-match',
    title: 'دوره جامع اکسل و INDEX MATCH',
    dept: 'general',
    deptLabel: 'عمومی و دیجیتال',
    format: 'حضوری / آنلاین',
    duration: '۲۴ ساعت پروژه‌محور',
    price: '۶,۸۰۰,۰۰۰ تومان',
    cert: 'گواهی عملی پلاسما آکادمی',
    desc: 'تسلط بر داده، توابع پیشرفته جست‌وجو، داشبوردسازی مدیریتی و اتوماسیون گزارش‌های مالی و مهندسی.',
    syllabus: [
      'توابع جست‌وجو و ترکیب INDEX / MATCH / XLOOKUP',
      'پاک‌سازی داده و Pivot Table پیشرفته',
      'ساخت داشبورد گزارش‌دهی پروژه و واحد مالی',
    ],
  },
  {
    id: 'icdl-practical',
    title: 'دوره ICDL کاربردی',
    dept: 'general',
    deptLabel: 'عمومی و دیجیتال',
    format: 'حضوری',
    duration: '۳۰ ساعت کارگاهی',
    price: '۴,۲۰۰,۰۰۰ تومان',
    cert: 'گواهی مهارت پایه دیجیتال',
    desc: 'آغاز مسیر حرفه‌ای در دنیای دیجیتال: Word، Excel، PowerPoint و ابزارهای اداری و مستندسازی روزمره.',
    syllabus: [
      'نامه‌نگاری اداری و گزارش‌نویسی استاندارد در Word',
      'کاربرگ‌های کاربردی و فرمول‌نویسی پایه در Excel',
      'ارائه حرفه‌ای گزارش در PowerPoint',
    ],
  },
  {
    id: 'metre-estimator',
    title: 'متره، برآورد و صورت‌وضعیت‌نویسی',
    dept: 'engineering',
    deptLabel: 'فنی و مهندسی',
    format: 'حضوری / آنلاین',
    duration: '۳۲ ساعت روی نقشه واقعی',
    price: '۱۲,۰۰۰,۰۰۰ تومان',
    cert: 'گواهی دفتر فنی پلاسما',
    badge: 'پروژه‌محور',
    desc: 'آموزش عملی فهرست‌بها، متره‌برداری از نقشه‌های اجرایی واقعی، تنظیم صورت‌وضعیت و محاسبه تعدیل.',
    syllabus: [
      'نقشه‌خوانی اجرایی و استخراج مقادیر ابنیه',
      'کار با فهرست‌بهای ابنیه و آیتم‌های ستاره‌دار',
      'تنظیم صورت‌وضعیت موقت، قطعی و لایحه تأخیرات',
    ],
  },
  {
    id: 'qc-site-inspection',
    title: 'کنترل کیفیت و نظارت کارگاهی',
    dept: 'engineering',
    deptLabel: 'فنی و مهندسی',
    format: 'حضوری',
    duration: '۲۴ ساعت + بازدید کارگاه',
    price: '۹,۵۰۰,۰۰۰ تومان',
    cert: 'گواهی بازرسی کیفیت پلاسما',
    desc: 'تمرین عملی با چک‌لیست‌ها و فرم‌های واقعی کنترل کیفیت پلاسما در کارگاه ساختمانی و ثبت ایراد تا اصلاح.',
    syllabus: [
      'آشنایی با فرم‌های بازرسی پارامتریک و آیتم‌های کیفیت',
      'کنترل کیفیت بتن، آرماتور، تأسیسات و نازک‌کاری',
      'گزارش‌نویسی ایراد، پیگیری اصلاح و تحویل موقت',
    ],
  },
];

export const LEARNING_STEPS = [
  { step: '۱', title: 'ارزیابی نیاز', desc: 'از کجا شروع می‌کنید و قرار است به چه مهارتی برسید.' },
  { step: '۲', title: 'دوره', desc: 'آموزش حضوری یا آنلاین، بر پایه نیاز واقعی بازار کار.' },
  { step: '۳', title: 'تمرین واقعی', desc: 'کارورزی و تمرین روی مسئله و پرونده واقعی پروژه.' },
  { step: '۴', title: 'سنجش و گواهی', desc: 'سنجش یادگیری واقعی، نه صرفاً حضور در کلاس.' },
  { step: '۵', title: 'اتصال به کار', desc: 'پیوند با پروژه‌ها و شرکت‌های اکوسیستم پلاسما.' },
];

export const INSTRUCTORS: Instructor[] = [
  {
    id: 'inst-1',
    name: 'تیم مدرسان مالی و مالیاتی',
    role: 'مشاوران رسمی مالیاتی و مدیران مالی پروژه',
    deptLabel: 'مالی و حسابداری',
    experience: 'بیش از ۱۲ سال تجربه پرونده‌های پیمانکاری و مالیاتی',
  },
  {
    id: 'inst-2',
    name: 'تیم مدرسان دفتر فنی و کنترل کیفیت',
    role: 'مهندسان ارشد کنترل پروژه، متره و بازرسی کیفیت',
    deptLabel: 'فنی و مهندسی',
    experience: 'تجربه مستقیم در کارگاه‌های ساختمانی و پروژه‌های کلان',
  },
  {
    id: 'inst-3',
    name: 'تیم مدرسان مهارت‌های دیجیتال',
    role: 'متخصصان تحلیل داده، اکسل پیشرفته و اتوماسیون',
    deptLabel: 'عمومی و دیجیتال',
    experience: 'طراحی داشبوردهای مدیریتی برای شرکت‌های ساختمانی',
  },
];

export const CALENDAR_EVENTS: CalendarEvent[] = [
  { id: 'ev-1', title: 'دوره جامع ۰ تا ۱۰۰ مالیات', format: 'حضوری + آنلاین', startDate: 'دی ۱۴۰۵', status: 'در حال ثبت‌نام' },
  { id: 'ev-2', title: 'کارگاه رایگان تحلیل صورت‌وضعیت', format: 'آنلاین (وبینار)', startDate: '۲۸ آذر ۱۴۰۵', status: 'ثبت‌نام آزاد' },
  { id: 'ev-3', title: 'دوره جامع اکسل و INDEX MATCH', format: 'حضوری (اصفهان)', startDate: 'بهمن ۱۴۰۵', status: 'در حال ثبت‌نام' },
  { id: 'ev-4', title: 'بوت‌کمپ کنترل کیفیت کارگاهی', format: 'حضوری + بازدید', startDate: 'اسفند ۱۴۰۵', status: 'در حال ثبت‌نام' },
];

export const ECOSYSTEM_LINKS = [
  {
    title: 'پلاسما کلینیک',
    desc: 'عارضه‌یابی سازمان؛ نیاز آموزشی شرکت از دل مسئله واقعی آن بیرون می‌آید.',
    href: 'https://plusmaco.ir/clinic/',
  },
  {
    title: 'پلاسما کنترل کیفیت',
    desc: 'چک‌لیست و فرایند واقعی کنترل کیفیت؛ زمینه تمرین برای مهارت‌های اجرایی.',
    href: 'https://plusmaco.ir/qc/',
  },
  {
    title: 'پلاسما تریبون',
    desc: 'راهنماها و مقاله‌های تخصصی ساختمان؛ مطالعه آزاد پیش و پس از هر دوره.',
    href: 'https://plusmaco.ir/tribune/',
  },
  {
    title: 'ابزارهای پلاسما',
    desc: 'تصمیم‌یار، قانون‌یار و قراردادیار؛ ابزارهایی که آموخته‌ها را در کار روزانه به کار می‌گیرند.',
    href: 'https://plusmaco.ir/products/',
  },
];

export const FAQS: FaqItem[] = [
  {
    q: 'تفاوت سایت جدید academy.plusmaco.ir با plusmaacademy.ir چیست؟',
    a: 'تمام دوره‌ها، تقویم، ثبت‌نام و دپارتمان‌های سایت قبلی با ساختار یکپارچه اکوسیستم پلاسما در academy.plusmaco.ir تجمیع شده‌اند تا دسترسی به دوره‌ها، نمونه درس‌ها و خدمات کلینیک و ابزارهای پلاسما یکدست شود.',
  },
  {
    q: 'دوره‌ها حضوری است یا آنلاین؟',
    a: 'هر دو. دوره‌های حضوری در شعبه اصفهان (خیابان شریف واقفی) و دوره‌های آنلاین به‌صورت سراسری با دسترسی به تمرین‌های واقعی برگزار می‌شوند.',
  },
  {
    q: 'آیا گواهی پایان دوره داده می‌شود؟',
    a: 'بله. سنجش یادگیری بخشی از مسیر ۵ مرحله‌ای آکادمی است و نوع گواهی هر دوره پیش از ثبت‌نام به‌صورت شفاف اعلام می‌شود.',
  },
  {
    q: 'آکادمی برای شرکت‌ها هم آموزش اختصاصی دارد؟',
    a: 'بله. آموزش سازمانی با نیازسنجی شروع می‌شود و در صورت نیاز، پیش از طراحی دوره می‌توانیم از عارضه‌یابی پلاسما کلینیک شروع کنیم.',
  },
];
