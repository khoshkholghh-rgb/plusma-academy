import crypto from 'node:crypto';
import { hashPassword } from './auth.mjs';

export function createInitialDb() {
  const isProd = process.env.NODE_ENV === 'production';
  const allowDemoSeed = !isProd && (process.env.ACADEMY_ALLOW_DEMO_SEED === '1' || process.env.NODE_ENV === 'test');
  const envAdminPass = process.env.ACADEMY_ADMIN_PASSWORD || '';
  const envInstPass = process.env.ACADEMY_INSTRUCTOR_PASSWORD || '';
  const envStdPass = process.env.ACADEMY_STUDENT_PASSWORD || '';

  const users = [];
  if (envAdminPass) {
    users.push({
      id: 'u-admin',
      name: 'مدیر پلاسما آکادمی',
      email: 'admin@plusmaacademy.ir',
      role: 'admin',
      passwordHash: hashPassword(envAdminPass),
    });
  } else if (allowDemoSeed) {
    users.push({
      id: 'u-admin',
      name: 'مدیر آزمایشی آکادمی',
      email: 'admin@plusmaacademy.ir',
      role: 'admin',
      passwordHash: hashPassword(crypto.randomBytes(16).toString('hex')),
    });
  }

  if (allowDemoSeed) {
    users.push(
      {
        id: 'u-inst',
        name: 'استاد نمونه آکادمی',
        email: 'instructor@plusmaacademy.ir',
        role: 'instructor',
        passwordHash: hashPassword(envInstPass || crypto.randomBytes(16).toString('hex')),
      },
      {
        id: 'u-std',
        name: 'کارآموز نمونه آکادمی',
        email: 'student@plusmaacademy.ir',
        role: 'student',
        passwordHash: hashPassword(envStdPass || crypto.randomBytes(16).toString('hex')),
      }
    );
  }

  const db = {
    users,
    courses: [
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
        title: 'کارشناس مالی پروژه (بسته دوره ضبط‌شده)',
        dept: 'finance',
        deptLabel: 'مالی و حسابداری',
        bannerImg: '/img/covers/project-finance-expert.svg',
        format: 'دوره ضبط‌شده',
        deliveryType: 'دوره ضبط‌شده',
        duration: '۳۶ ساعت ویدئو HD + فایل اکسل',
        sessions: '۳۲ ویدئو آموزشی + تمرین صورت وضعیت',
        level: 'میانی',
        price: '۱۴,۵۰۰,۰۰۰ تومان',
        priceNum: 14500000,
        cert: 'گواهی مهارت + معرفی به کار',
        instructorId: 'inst-1',
        badge: 'دوره ضبط‌شده',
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
        format: 'دوره ضبط‌شده',
        deliveryType: 'دوره ضبط‌شده',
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
        format: 'دوره ضبط‌شده',
        deliveryType: 'دوره ضبط‌شده',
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
    ],
    podcasts: [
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
    ],
    videos: [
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
    ],
    articles: [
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
          'با ترکیب توابع جست وجوی پویا، جداول محوری و نمودارهای مقایسه ای، تمام داده های کارگاه به تصمیم های دقیق مدیریتی تبدیل می شوند.',
        ],
        published: true,
      },
    ],
    mediaAssets: [
      { id: 'm-1', name: 'hero-academy.jpg', type: 'image', url: '/img/hero-academy.jpg', sizeLabel: '573 KB', uploadedAt: '۱۴۰۵/۰۹/۱۲' },
      { id: 'm-2', name: 'dept-engineering.jpg', type: 'image', url: '/img/dept-engineering.jpg', sizeLabel: '642 KB', uploadedAt: '۱۴۰۵/۰۹/۱۲' },
      { id: 'm-3', name: 'dept-finance.jpg', type: 'image', url: '/img/dept-finance.jpg', sizeLabel: '535 KB', uploadedAt: '۱۴۰۵/۰۹/۱۲' },
      { id: 'm-4', name: 'dept-general.jpg', type: 'image', url: '/img/dept-general.jpg', sizeLabel: '570 KB', uploadedAt: '۱۴۰۵/۰۹/۱۲' },
    ],
    certificates: [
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
    ],
    coupons: {
      PLUSMA15: 15,
      ACADEMY10: 10,
      TEAM20: 20,
    },
    siteSettings: {
      phone: '0913-600-5330',
      email: 'info@plusmaacademy.ir',
      address: 'اصفهان، خیابان شریف واقفی، کوی شهید شایسته، پلاک ۲۹ — کد پستی ۸۱۵۴۷۱۷۵۶۱',
      aparatUrl: 'https://www.aparat.com/plusmaacademy',
      instagramUrl: 'https://www.instagram.com/plusmaacademy',
      telegramUrl: 'https://t.me/plusmaacademy',
      linkedinUrl: 'https://www.linkedin.com/company/plusmaco',
      youtubeUrl: 'https://www.youtube.com/@plusmaacademy',
      // Phase 18: Instructor Revenue Network. A single global rate for now
      // (per-instructor custom rates are a future refinement) -- real,
      // admin-set and auditable, not a placeholder.
      defaultInstructorSharePercent: 70,
      referralCommissionPercent: 5,
    },
    orders: [],
    enrollments: {
      'u-std': ['qc-building-pro'],
    },
    progress: {
      'u-std': { 'qc-building-pro': 35 },
    },
    corporateInquiries: [],
    jobs: [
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
    ],
    jobApplications: [],
    talentRequests: [],
    generalRequests: [],

    // ==================== Phase 1: Plusma Skill Graph ====================
    // Real, minimal graph tied to the courses and job postings that already
    // exist above. No placeholder/fake entries.
    skills: [
      { id: 's-itp', name: 'برنامه بازرسی و آزمون (ITP)', category: 'engineering' },
      { id: 's-ncr', name: 'مدیریت عدم انطباق (NCR)', category: 'engineering' },
      { id: 's-metre', name: 'متره و برآورد', category: 'engineering' },
      { id: 's-boq', name: 'صورت وضعیت (BOQ)', category: 'engineering' },
      { id: 's-wbs', name: 'ساختار شکست کار (WBS)', category: 'engineering' },
      { id: 's-vat-tax', name: 'مالیات بر ارزش افزوده', category: 'finance' },
      { id: 's-moadian', name: 'سامانه مودیان', category: 'finance' },
      { id: 's-project-finance', name: 'مالی پروژه', category: 'finance' },
      { id: 's-excel-advanced', name: 'اکسل پیشرفته (Index/Match)', category: 'general' },
      { id: 's-icdl', name: 'مهارت های رایانه کار (ICDL)', category: 'general' },
    ],

    competencies: [
      { id: 'c-quality-control', name: 'کنترل کیفیت ساختمان', dept: 'engineering', description: 'بازرسی مراحل اجرا و مدیریت عدم انطباق.', skillIds: ['s-itp', 's-ncr'] },
      { id: 'c-cost-estimation', name: 'برآورد و متره', dept: 'engineering', description: 'متره، برآورد و تنظیم صورت وضعیت پروژه.', skillIds: ['s-metre', 's-boq'] },
      { id: 'c-project-control', name: 'کنترل پروژه', dept: 'engineering', description: 'ساختار شکست کار و پایش پیشرفت پروژه.', skillIds: ['s-wbs', 's-boq'] },
      { id: 'c-tax-compliance', name: 'انطباق مالیاتی', dept: 'finance', description: 'قوانین مالیاتی، ارزش افزوده و سامانه مودیان.', skillIds: ['s-vat-tax', 's-moadian'] },
      { id: 'c-project-finance', name: 'مالی پروژه', dept: 'finance', description: 'مدیریت مالی قراردادها و صورت وضعیت.', skillIds: ['s-project-finance', 's-boq'] },
      { id: 'c-digital-office', name: 'دفتر کار دیجیتال', dept: 'general', description: 'مهارت های رایانه ای و تحلیل داده با اکسل.', skillIds: ['s-excel-advanced', 's-icdl'] },
    ],

    // Job -> Competency nodes of the skill graph. Deliberately aligned with
    // the real job postings in `jobs` above (job-qc-engineer, job-project-control,
    // job-contractor-accountant) so Match Score / Skill Gap features in later
    // phases have real data to work from.
    careerRoles: [
      {
        id: 'role-qc-engineer',
        slug: 'qc-engineer',
        title: 'کارشناس کنترل کیفیت ساختمان',
        dept: 'engineering',
        summary: 'بازرسی اجرای پروژه و تضمین کیفیت ساخت.',
        competencyIds: ['c-quality-control'],
        relatedJobIds: ['job-qc-engineer'],
        requiredLevels: { 's-itp': 8, 's-ncr': 8 },
      },
      {
        id: 'role-project-control',
        slug: 'project-control',
        title: 'کارشناس کنترل پروژه',
        dept: 'engineering',
        summary: 'برنامه ریزی، برآورد و پایش پیشرفت پروژه.',
        competencyIds: ['c-project-control', 'c-cost-estimation'],
        relatedJobIds: ['job-project-control'],
        requiredLevels: { 's-wbs': 8, 's-boq': 7, 's-metre': 7 },
      },
      {
        id: 'role-contractor-accountant',
        slug: 'contractor-accountant',
        title: 'حسابدار پیمانکاری',
        dept: 'finance',
        summary: 'امور مالیاتی و مالی پیمانکاران و پروژه ها.',
        competencyIds: ['c-tax-compliance', 'c-project-finance'],
        relatedJobIds: ['job-contractor-accountant'],
        requiredLevels: { 's-vat-tax': 8, 's-moadian': 7, 's-project-finance': 8, 's-boq': 6 },
      },
    ],

    // courseId -> skillIds the course actually builds.
    courseSkills: {
      'qc-building-pro': ['s-itp', 's-ncr'],
      'metre-estimator': ['s-metre', 's-boq'],
      'tax-0-100': ['s-vat-tax', 's-moadian'],
      'project-finance-expert': ['s-project-finance', 's-boq'],
      'excel-index-match': ['s-excel-advanced'],
      'icdl-practical': ['s-icdl'],
    },

    // userId -> professional profile (created lazily on first /api/profile/me call;
    // empty by default, no fake accounts/sample profiles here).
    professionalProfiles: {},

    // Phase 8: Assessment Center. Real standalone skill assessments
    // (independent of any course) that feed the same evidence-based Skill
    // Graph as course completion (getDerivedSkills in server.mjs) -- a
    // passed assessment is real evidence, never a fabricated level.
    assessments: [
      {
        id: 'a-metre-estimator-basics',
        title: 'ارزیابی مهارت متره، برآورد و صورت وضعیت (سطح پایه)',
        type: 'مهارتی',
        dept: 'engineering',
        durationMin: 10,
        skillIds: ['s-metre', 's-boq'],
        questions: [
          {
            id: 'q1',
            text: 'آیتم ستاره‌دار (⋆) در فهرست بها به چه معناست؟',
            options: ['آیتمی با تخفیف ویژه', 'آیتم رایگان', 'قیمتی که در فهرست بها موجود نیست و باید آنالیز قیمت جدید تهیه و به کارفرما ارائه شود', 'آیتم منسوخ‌شده'],
            correctIndex: 2,
          },
          {
            id: 'q2',
            text: 'واحد اندازه‌گیری متداول آرماتور در متره ساختمان چیست؟',
            options: ['متر طول', 'کیلوگرم', 'مترمربع', 'تن'],
            correctIndex: 1,
          },
          {
            id: 'q3',
            text: 'صورت وضعیت موقت چه چیزی را نشان می‌دهد؟',
            options: ['گزارش کیفیت اجرای کار', 'پیشرفت فیزیکی و مالی پیمانکار تا یک تاریخ مشخص برای دریافت مطالبات دوره‌ای', 'لیست تجهیزات کارگاه', 'صورت نهایی تسویه حساب قرارداد'],
            correctIndex: 1,
          },
          {
            id: 'q4',
            text: 'در متره ساختمان، حجم بتن پی معمولاً بر چه اساسی محاسبه می‌شود؟',
            options: ['وزن میلگرد مصرفی', 'تعداد ستون‌ها', 'طول × عرض × ارتفاع پی طبق نقشه اجرایی', 'مساحت کل ساختمان'],
            correctIndex: 2,
          },
          {
            id: 'q5',
            text: 'تفاوت اصلی «فهرست بها» و «برآورد هزینه» چیست؟',
            options: ['هیچ تفاوتی ندارند', 'فهرست بها فقط برای پروژه‌های دولتی است و برآورد فقط برای خصوصی', 'برآورد هزینه قبل از متره تهیه می‌شود و فهرست بها بعد از آن', 'فهرست بها قیمت واحد هر آیتم کار را مشخص می‌کند؛ برآورد هزینه حاصل‌ضرب مقادیر متره‌شده در همان قیمت‌هاست'],
            correctIndex: 3,
          },
        ],
      },
      {
        id: 'a-excel-advanced-basics',
        title: 'ارزیابی مهارت اکسل پیشرفته (Index/Match)',
        type: 'مهارتی',
        dept: 'general',
        durationMin: 10,
        skillIds: ['s-excel-advanced'],
        questions: [
          {
            id: 'q1',
            text: 'فرمول INDEX/MATCH نسبت به VLOOKUP چه مزیتی دارد؟',
            options: ['سریع‌تر از هر فرمول دیگری در اکسل است', 'می‌تواند به چپ جستجو کند و به تغییر ترتیب ستون‌ها حساس نیست', 'فقط در اکسل آنلاین کار می‌کند', 'نیازی به نام‌گذاری محدوده ندارد'],
            correctIndex: 1,
          },
          {
            id: 'q2',
            text: 'در فرمول MATCH(lookup_value, lookup_array, 0)، عدد ۰ چه معنایی دارد؟',
            options: ['جستجوی تقریبی رو به بالا', 'نادیده گرفتن سلول‌های خالی', 'جستجوی دقیق (Exact Match)', 'جستجوی تقریبی رو به پایین'],
            correctIndex: 2,
          },
          {
            id: 'q3',
            text: 'برای قفل کردن یک سلول هنگام کپی فرمول (مرجع مطلق) از چه نمادی استفاده می‌شود؟',
            options: ['# (مثل #A1)', '& (مثل &A1)', '$ (مثل $A$1)', '@ (مثل @A1)'],
            correctIndex: 2,
          },
          {
            id: 'q4',
            text: 'تابع IFERROR در اکسل چه کاربردی دارد؟',
            options: ['فقط خطاهای املایی را تصحیح می‌کند', 'فایل اکسل را رمزگذاری می‌کند', 'ستون‌های خطادار را حذف می‌کند', 'اگر فرمول خطا بدهد، مقدار جایگزین مشخص‌شده را نمایش می‌دهد'],
            correctIndex: 3,
          },
          {
            id: 'q5',
            text: 'جدول Pivot Table در اکسل عمدتاً برای چه کاری استفاده می‌شود؟',
            options: ['طراحی گرافیکی صفحات', 'خلاصه‌سازی و تحلیل سریع حجم زیادی از داده بدون نوشتن فرمول', 'ارسال ایمیل گروهی', 'رمزگذاری فایل'],
            correctIndex: 1,
          },
        ],
      },
    ],
    // userId -> { [assessmentId]: { score, total, passed, submittedAt } }
    assessmentResults: {},

    // Phase 20: Plusma Lab -- real scenario exercises per course, created by
    // that course's own instructor, with a real human-reviewed submission
    // (see getDerivedSkills' 'lab' evidence source above). Empty by default;
    // no seeded/fake exercises or submissions.
    labExercises: [],
    labSubmissions: [],

    // Phase 21: Notifications Engine -- every entry is written only at the
    // moment of a real event (purchase confirmed, refund decided, mentor
    // session confirmed, lab feedback given). Empty by default.
    notifications: [],

    // Phase 23: Account Center + Device Management -- one real record per
    // login (see createSession in server.mjs). Empty by default; never
    // seeded with fake devices.
    sessions: [],

    // Phase 24: Knowledge Hub / Resource Library -- real uploaded files
    // only (standalone or tied to a real course). Empty by default; never
    // seeded with placeholder documents.
    resources: [],

    // Phase 5: per-course community Q&A -- empty by default, no seeded/fake posts.
    courseQuestions: [],

    // Phase 6: Corporate Academy -- userId -> [{courseId, assignedBy, assignedAt}],
    // empty by default; populated only when a real employer assigns a real course.
    courseAssignments: {},

    // Phase 15: Mentor Marketplace -- empty by default. A mentor profile is
    // created only when a real, already-approved instructor opts in; a
    // session only when a real student books and pays for a real slot.
    mentorProfiles: [],
    mentorSessions: [],

    // Phase 16 & Phase B: Package Engine with 4 initial real packages.
    packages: [
      {
        id: 'pkg-technical-office',
        title: 'بسته جامع دفتر فنی و متره',
        type: 'career',
        description: 'ترکیب کاربردی متره و برآورد، اکسل پیشرفته و کنترل کیفیت برای مهندسان دفتر فنی و کارگاه.',
        coverImg: '/img/dept-engineering.jpg',
        courseIds: ['metre-estimator', 'excel-index-match', 'qc-building-pro'],
        priceNum: 34500000,
        ownerId: 'u-admin',
        instructorName: 'پلاسما آکادمی',
        status: 'published',
        salesCount: 0,
        version: '1.0.0',
        policies: {
          access: 'دسترسی همزمان به هر ۳ دوره و به‌روزرسانی‌های آتی',
          support: 'پشتیبانی تخصصی دفتر فنی و پرسش و پاسخ در پنل',
          updates: 'دریافت رایگان ویرایش‌های جدید فهرست بها و اکسل',
          refund: 'مطابق ضوابط بازگشت وجه در صفحه شرایط خرید (/terms)',
        },
        createdAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'pkg-construction-finance',
        title: 'بسته جامع مالی و مالیاتی پیمانکاری',
        type: 'career',
        description: 'مسیر کامل حسابداری پیمانکاری، صورت وضعیت، بیمه تامین اجتماعی، ارزش افزوده و سامانه مودیان.',
        coverImg: '/img/dept-finance.jpg',
        courseIds: ['tax-0-100', 'project-finance-expert'],
        priceNum: 27900000,
        ownerId: 'u-admin',
        instructorName: 'پلاسما آکادمی',
        status: 'published',
        salesCount: 0,
        version: '1.0.0',
        policies: {
          access: 'دسترسی نامحدود به هر ۲ دوره تخصصی مالی و مالیاتی',
          support: 'پشتیبانی آموزشی در پنل پرسش و پاسخ دوره',
          updates: 'بروزرسانی مستمر بخشنامه‌های مالیاتی و سامانه مودیان',
          refund: 'مطابق ضوابط بازگشت وجه در صفحه شرایط خرید (/terms)',
        },
        createdAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'pkg-job-readiness',
        title: 'بسته آمادگی ورود به بازار کار',
        type: 'skill',
        description: 'مهارت‌های پایه و ضروری محیط کار حرفه‌ای شامل ICDL کاربردی و اکسل پیشرفته (INDEX/MATCH).',
        coverImg: '/img/dept-general.jpg',
        courseIds: ['icdl-practical', 'excel-index-match'],
        priceNum: 8900000,
        ownerId: 'u-admin',
        instructorName: 'پلاسما آکادمی',
        status: 'published',
        salesCount: 0,
        version: '1.0.0',
        policies: {
          access: 'دسترسی کامل به هر ۲ دوره مهارت‌های دیجیتال',
          support: 'پشتیبانی فنی و راهنمای تمرین‌های عملی',
          updates: 'دریافت رایگان تمرین‌ها و فایل‌های نمونه جدید',
          refund: 'مطابق ضوابط بازگشت وجه در صفحه شرایط خرید (/terms)',
        },
        createdAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'pkg-project-management',
        title: 'بسته مدیریت و کنترل پروژه اجرایی',
        type: 'bundle',
        description: 'پوشش یکپارچه کنترل کیفیت اجرا، متره و برآورد و مدیریت مالی پروژه برای مدیران و سرپرستان کارگاه.',
        coverImg: '/img/dept-engineering.jpg',
        courseIds: ['qc-building-pro', 'metre-estimator', 'project-finance-expert'],
        priceNum: 41500000,
        ownerId: 'u-admin',
        instructorName: 'پلاسما آکادمی',
        status: 'published',
        salesCount: 0,
        version: '1.0.0',
        policies: {
          access: 'دسترسی نامحدود به هر ۳ دوره تخصصی مدیریت پروژه',
          support: 'پشتیبانی آموزشی و بررسی سوالات اجرایی در پنل',
          updates: 'دریافت رایگان بروزرسانی سرفصل‌ها و چک‌لیست‌ها',
          refund: 'مطابق ضوابط بازگشت وجه در صفحه شرایط خرید (/terms)',
        },
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ],
    // Entitlement Engine: an additive, append-only audit log of every grant
    // of course access and why it happened. This never replaces
    // db.enrollments (still the source of truth every existing page reads)
    // -- it exists so access can always be traced to a real source
    // (direct purchase, package, corporate seat, admin grant), per the
    // "Source همیشه قابل Audit باشد" requirement.
    entitlements: [],

    // Phase A & B: Security/compliance audit logs, video watch progress, and PII-free analytics events.
    auditLogs: [],
    lessonWatchProgress: {},
    analyticsEvents: [],

    // Phase 17: real Order domain. refundRequests is the only new
    // collection -- Order, OrderItem and Invoice are additive fields
    // stamped onto the existing db.orders record at checkout/verify time
    // rather than new tables, so no existing order read path breaks.
    // Empty by default -- a refund request exists only when a real user
    // asks for one on a real paid order.
    refundRequests: [],

    // Phase 18: Instructor Revenue Network. An append-only ledger of real
    // earnings from real sales (computed off order.items from Phase 17) and
    // real referral commissions -- empty by default, nothing seeded/fake.
    // "Settled" only ever means an admin recorded a manual/bank-transfer
    // payout outside this system, the same honesty as the Phase 17 refund
    // flow -- there is no payout API to call.
    instructorEarnings: [],
  };

  // Phase 22: Content Approval Workflow. The seeded demo courses above are
  // all already 'published', so they're already-approved by definition --
  // nothing here invents a review history for them.
  db.courses = db.courses.map((c) =>
    c.reviewStatus ? c : { ...c, reviewStatus: c.status === 'published' ? 'approved' : 'draft', reviewHistory: [] }
  );
  return db;
}
