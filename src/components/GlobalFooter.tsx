import { ExternalLink, PlaySquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext';
import academyConfig from '../config/academy.config.json';

export function GlobalFooter() {
  const { siteSettings } = useAcademy();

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

          {/* Aparat & Social Media */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <a
              href={siteSettings.aparatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ED145B]/20 border border-[#ED145B]/40 text-xs font-bold text-white hover:bg-[#ED145B]/35 transition"
            >
              <PlaySquare className="w-3.5 h-3.5 text-[#FF4B82]" />
              <span>کانال آپارات</span>
            </a>
            <a
              href={siteSettings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 text-xs text-slate-200 hover:bg-white/20 transition"
            >
              <span>اینستاگرام</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={siteSettings.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 text-xs text-slate-200 hover:bg-white/20 transition"
            >
              <span>تلگرام</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={siteSettings.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 text-xs text-slate-200 hover:bg-white/20 transition"
            >
              <span>لینکدین</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={siteSettings.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 text-xs text-slate-200 hover:bg-white/20 transition"
            >
              <span>یوتیوب</span>
              <ExternalLink className="w-3 h-3" />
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
            <Link to="/media" className="block text-slate-300 hover:text-[var(--primary)]">
              پادکست و ویدئو
            </Link>
            <Link to="/articles" className="block text-slate-300 hover:text-[var(--primary)]">
              مقالات تخصصی
            </Link>
            <Link to="/instructor-portal" className="block text-slate-300 hover:text-[var(--primary)]">
              پنل اساتید
            </Link>
            <Link to="/corporate" className="block text-slate-300 hover:text-[var(--primary)]">
              آموزش سازمانی
            </Link>
          </div>
          <div className="space-y-2">
            <div className="font-bold text-sm text-white mb-2">مدیریت و ضوابط</div>
            <Link to="/admin" className="block text-[var(--primary)] font-bold hover:underline">
              پنل مدیریت سایت (CMS)
            </Link>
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
            <a href={`tel:${siteSettings.phone}`} className="text-white font-mono" dir="ltr">
              {siteSettings.phone}
            </a>
          </div>
          <div className="text-slate-300">
            ایمیل:{' '}
            <a href={`mailto:${siteSettings.email}`} className="text-white font-mono" dir="ltr">
              {siteSettings.email}
            </a>
          </div>
          <div className="text-slate-300 leading-relaxed">
            نشانی: {siteSettings.address}
          </div>
          <div className="pt-2 flex flex-wrap gap-3 text-xs font-semibold">
            <a href="https://plusmaco.ir/" target="_blank" rel="noopener noreferrer" className="text-[var(--primary)] hover:underline">
              خانه پلاسما ↗
            </a>
            <a href="https://plusmagroup.ir" target="_blank" rel="noopener noreferrer" className="text-[var(--primary)] hover:underline">
              گروه پلاسما ↗
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[var(--navy-deep)] py-4 text-center text-xs text-slate-400">
        © ۱۴۰۵ کلیه حقوق مادی و معنوی برای پلاسما محفوظ است — academy.plusmaco.ir
      </div>
    </footer>
  );
}
