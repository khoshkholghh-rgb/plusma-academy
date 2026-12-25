import { LifeBuoy, Mail, MapPin, Phone, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext';
import { usePageMeta } from '../lib/seo';

export function AboutPage() {
  usePageMeta({
    title: 'درباره پلاسما آکادمی | از یادگیری تا کار',
    description: 'معرفی پلاسما آکادمی، ماموریت، متدولوژی آموزش مبتنی بر شایستگی و جایگاه در اکوسیستم پلاسما.',
    path: '/about',
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="p-8 rounded-3xl bg-[var(--navy)] text-white space-y-3">
        <span className="text-xs font-bold text-[var(--primary)]">درباره پلاسما آکادمی</span>
        <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">پلتفرم یکپارچه آموزش، شایستگی و اتصال به کار</h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          پلاسما آکادمی (Plusma Academy) بازوی آموزش و توسعه سرمایه انسانی اکوسیستم پلاسما است که چرخه نیازسنجی، آموزش عملی، ارزیابی مهارت، رزومه سازی و اتصال به فرصت های شغلی را یکپارچه می کند.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm leading-relaxed">
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-2">
          <h2 className="font-extrabold text-base text-[var(--primary)]">رویکرد آموزشی ما</h2>
          <p className="text-[var(--muted)]">
            تمرکز دوره ها بر پرونده ها، نقشه ها و مسائل واقعی صنعت است. موفقیت دوره با مهارتی که پس از آن در محیط کار اجرا می کنید سنجیده می شود.
          </p>
        </div>
        <div className="p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-2">
          <h2 className="font-extrabold text-base text-[var(--primary)]">شفافیت و انصاف</h2>
          <p className="text-[var(--muted)]">
            شرکت در دوره به معنای تضمین قطعی استخدام نیست؛ اما تمام مسیرهای ارزیابی، رزومه سازی و معرفی به کارفرمایان با معیارهای شفاف در دسترس شماست.
          </p>
        </div>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  usePageMeta({
    title: 'حریم خصوصی، ضوابط رزومه و شرایط استفاده | پلاسما آکادمی',
    description: 'سیاست نگهداری اطلاعات، حریم خصوصی کارجویان، حقوق مالکیت فکری و شرایط استفاده از خدمات پلاسما آکادمی.',
    path: '/privacy',
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="p-8 rounded-3xl bg-[var(--navy)] text-white space-y-3">
        <Shield className="w-8 h-8 text-[var(--primary)]" />
        <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">حریم خصوصی، نگهداری رزومه و حقوق مالکیت فکری</h1>
      </div>

      <div className="p-6 sm:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-5 text-xs sm:text-sm leading-7 text-[var(--muted)]">
        <section className="space-y-1">
          <h2 className="font-extrabold text-base text-[var(--fg)]">۱. حفاظت از رزومه و اطلاعات کارجویان</h2>
          <p>
            رزومه و اطلاعات تماس متقاضیان فقط با رضایت صریح کاربر در بانک استعدادها یا برای فرصت های شغلی انتخابی ارسال می شود. امکان مخفی سازی رزومه و لغو رضایت برای معرفی های آینده در هر زمان فعال است.
          </p>
        </section>
        <section className="space-y-1">
          <h2 className="font-extrabold text-base text-[var(--fg)]">۲. شرایط گواهینامه و استعلام</h2>
          <p>
            گواهینامه های معتبر آکادمی تنها پس از تکمیل دوره و قبولی در ارزیابی صادر شده و دارای شناسه یکتا و QR Code قابل استعلام هستند.
          </p>
        </section>
        <section className="space-y-1">
          <h2 className="font-extrabold text-base text-[var(--fg)]">۳. حقوق مالکیت فکری محتوا</h2>
          <p>
            تمامی ویدئوها، جزوات، فایل های تمرین و پادکست های منتشرشده متعلق به پلاسما آکادمی و مدرسان همکار بوده و انتشار غیرمجاز آن ها ممنوع است.
          </p>
        </section>
      </div>
    </div>
  );
}

export function SupportPage() {
  const { siteSettings } = useAcademy();
  usePageMeta({
    title: 'پشتیبانی و تماس با پلاسما آکادمی',
    description: 'راه های ارتباطی، پشتیبانی آموزشی، فنی و سازمانی پلاسما آکادمی در اصفهان.',
    path: '/support',
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="p-8 rounded-3xl bg-[var(--navy)] text-white space-y-3">
        <LifeBuoy className="w-8 h-8 text-[var(--primary)]" />
        <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">پشتیبانی و تماس با پلاسما آکادمی</h1>
        <p className="text-sm text-slate-300">پاسخگویی به سوالات ثبت نام، دوره های سازمانی، امور مدرسان و خدمات کارفرمایان.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
        <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-2">
          <Phone className="w-5 h-5 text-[var(--primary)]" />
          <div className="font-bold text-sm">تلفن پشتیبانی</div>
          <a href={`tel:${siteSettings.phone}`} dir="ltr" className="font-mono font-bold text-[var(--primary)] block">
            {siteSettings.phone}
          </a>
        </div>
        <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-2">
          <Mail className="w-5 h-5 text-[var(--primary)]" />
          <div className="font-bold text-sm">ایمیل</div>
          <a href={`mailto:${siteSettings.email}`} dir="ltr" className="font-mono font-bold text-[var(--primary)] block">
            {siteSettings.email}
          </a>
        </div>
        <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-2">
          <MapPin className="w-5 h-5 text-[var(--primary)]" />
          <div className="font-bold text-sm">نشانی حضوری</div>
          <div className="text-[var(--muted)] leading-relaxed">{siteSettings.address}</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 text-xs">
        <Link to="/corporate" className="px-4 py-2.5 rounded-xl bg-[var(--primary)] text-white font-bold">
          درخواست آموزش سازمانی
        </Link>
        <Link to="/employers" className="px-4 py-2.5 rounded-xl border border-[var(--border)] font-bold">
          درخواست نیروی متخصص
        </Link>
      </div>
    </div>
  );
}

export function TermsOfSalePage() {
  usePageMeta({
    title: 'شرایط خرید، دسترسی و بازگشت وجه | پلاسما آکادمی',
    description: 'ضوابط ثبت‌نام، پیش‌فروش دوره‌ها، سیاست دسترسی، پشتیبانی، بروزرسانی و شرایط بازگشت وجه در پلاسما آکادمی.',
    path: '/terms',
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="p-8 rounded-3xl bg-[var(--navy)] text-white space-y-3">
        <Shield className="w-8 h-8 text-[var(--primary)]" />
        <h1 className="text-[length:var(--pm-text-page)] font-extrabold leading-[var(--pm-lh-page)]">شرایط خرید، دسترسی و بازگشت وجه</h1>
        <p className="text-sm text-slate-300">
          نسخه ۱.۰ — این ضوابط پیش از نهایی‌سازی پرداخت در اختیار خریدار قرار می‌گیرد و نسخه معتبر آن در سفارش ثبت می‌شود.
        </p>
      </div>

      <div className="p-6 sm:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-5 text-xs sm:text-sm leading-7 text-[var(--muted)]">
        <section className="space-y-1">
          <h2 className="font-extrabold text-base text-[var(--fg)]">۱. وضعیت آماده‌سازی و پیش‌فروش دوره‌ها</h2>
          <p>
            دوره‌هایی که با نشان «پیش‌فروش» عرضه می‌شوند طبق برنامه زمانی سرفصل‌ها تکمیل و در پنل فراگیر منتشر می‌شوند. دوره‌های غیرآماده امکان ثبت سفارش ندارند.
          </p>
        </section>
        <section className="space-y-1">
          <h2 className="font-extrabold text-base text-[var(--fg)]">۲. سیاست دسترسی، پشتیبانی و بروزرسانی</h2>
          <p>
            پس از تایید پرداخت، دسترسی به محتوای دوره یا بسته در پنل کارآموز فعال می‌شود. پشتیبانی آموزشی از طریق بخش پرسش و پاسخ دوره ارائه شده و بروزرسانی‌های سرفصل به‌صورت رایگان در دسترس خریدار قرار می‌گیرد.
          </p>
        </section>
        <section className="space-y-1">
          <h2 className="font-extrabold text-base text-[var(--fg)]">۳. ضوابط انصراف و بازگشت وجه</h2>
          <p>
            درخواست بازگشت وجه از طریق بخش سفارش‌های داشبورد قابل ثبت است و بر اساس میزان دسترسی و مشاهده محتوا توسط تیم پشتیبانی بررسی و تسویه می‌شود.
          </p>
        </section>
        <section className="space-y-1">
          <h2 className="font-extrabold text-base text-[var(--fg)]">۴. حقوق مالکیت فکری و استفاده شخصی</h2>
          <p>
            حساب کاربری و دسترسی دوره‌ها منحصراً برای استفاده شخصی خریدار است. بازنشر ویدیوها، جزوات و فایل‌های تمرینی بدون مجوز کتبی پلاسما آکادمی ممنوع است.
          </p>
        </section>
      </div>

      <div className="flex flex-wrap gap-3 text-xs">
        <Link to="/courses" className="px-4 py-2.5 rounded-xl bg-[var(--primary)] text-white font-bold">
          مشاهده کاتالوگ دوره‌ها
        </Link>
        <Link to="/privacy" className="px-4 py-2.5 rounded-xl border border-[var(--border)] font-bold">
          حریم خصوصی و مالکیت فکری
        </Link>
      </div>
    </div>
  );
}

