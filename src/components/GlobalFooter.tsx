import { Link } from 'react-router-dom';
import academyConfig from '../config/academy.config.json';

export function GlobalFooter() {
  return (
    <footer className="bg-[var(--navy)] text-slate-200 mt-20 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8 text-sm">
        {/* Brand Column with White Logos on Navy */}
        <div className="md:col-span-4 space-y-4">
          <div className="flex items-center gap-4">
            <picture>
              <source type="image/webp" srcSet="/img/logo-plusma-dark.webp" />
              <img
                src="/img/logo-plusma-dark.png"
                alt="پلاسما"
                width={945}
                height={328}
                className="h-8 w-auto object-contain"
              />
            </picture>
            <span className="h-5 w-px bg-white/20" />
            <picture>
              <source type="image/webp" srcSet="/img/co-academy-dark.webp" />
              <img
                src="/img/co-academy-dark.png"
                alt="Plusma Academy"
                width={283}
                height={51}
                className="h-7 w-auto object-contain"
              />
            </picture>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            پلاسما آکادمی بازوی آموزش اکوسیستم پلاسما است؛ محتوای تریبون، تجربه کلینیک، کنترل کیفیت و ابزارهای پلاسما زمینه آموزش و تمرین واقعی آن است.
          </p>
          <div className="flex flex-wrap gap-4 text-xs font-semibold">
            <a
              href="https://plusmaco.ir/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--primary)] hover:underline"
            >
              خانه پلاسما ↗
            </a>
            <a
              href="https://plusmagroup.ir"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--primary)] hover:underline"
            >
              گروه پلاسما ↗
            </a>
            <a
              href="https://plusmaco.ir/products/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-300 hover:text-white"
            >
              محصولات
            </a>
            <a
              href="https://plusmaco.ir/services/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-300 hover:text-white"
            >
              خدمات
            </a>
          </div>
        </div>

        {/* Academy Pages */}
        <div className="md:col-span-4 grid grid-cols-2 gap-4 text-xs">
          <div className="space-y-2">
            <div className="font-bold text-sm text-white mb-2">بخش های آکادمی</div>
            <Link to="/courses" className="block text-slate-300 hover:text-[var(--primary)]">
              کاتالوگ دوره ها
            </Link>
            <Link to="/paths" className="block text-slate-300 hover:text-[var(--primary)]">
              مسیرهای یادگیری
            </Link>
            <Link to="/free-lessons" className="block text-slate-300 hover:text-[var(--primary)]">
              آموزش رایگان
            </Link>
            <Link to="/calendar" className="block text-slate-300 hover:text-[var(--primary)]">
              تقویم آموزشی
            </Link>
            <Link to="/corporate" className="block text-slate-300 hover:text-[var(--primary)]">
              آموزش سازمانی
            </Link>
          </div>
          <div className="space-y-2">
            <div className="font-bold text-sm text-white mb-2">شفافیت و ضوابط</div>
            <Link to="/verify" className="block text-slate-300 hover:text-[var(--primary)]">
              استعلام گواهینامه
            </Link>
            <Link to="/dashboard" className="block text-slate-300 hover:text-[var(--primary)]">
              پنل کارآموز
            </Link>
            <a
              href="https://plusmaco.ir/terms/"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-slate-300 hover:text-[var(--primary)]"
            >
              قوانین و مقررات
            </a>
            <a
              href="https://plusmaco.ir/refund/"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-slate-300 hover:text-[var(--primary)]"
            >
              شرایط بازگشت وجه
            </a>
          </div>
        </div>

        {/* Contact */}
        <div className="md:col-span-4 space-y-2.5 text-xs">
          <div className="font-bold text-sm text-white mb-2">تماس و پشتیبانی {academyConfig.displayName}</div>
          <div className="text-slate-300">
            تلفن:{' '}
            <a href={`tel:${academyConfig.contact.phone}`} className="text-white font-mono" dir="ltr">
              {academyConfig.contact.phone}
            </a>
          </div>
          <div className="text-slate-300">
            ایمیل:{' '}
            <a
              href={`mailto:${academyConfig.contact.email}`}
              className="text-white font-mono"
              dir="ltr"
            >
              {academyConfig.contact.email}
            </a>
          </div>
          <div className="text-slate-300 leading-relaxed">
            نشانی: {academyConfig.contact.address}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[var(--navy-deep)] py-4 text-center text-xs text-slate-400">
        © ۱۴۰۵ کلیه حقوق مادی و معنوی برای پلاسما محفوظ است — academy.plusmaco.ir
      </div>
    </footer>
  );
}
