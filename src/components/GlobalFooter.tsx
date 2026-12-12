import academyConfig from '../config/academy.config.json';

export function GlobalFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--card)] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-12 gap-8 text-sm">
        {/* Parent Brand Links */}
        <div className="md:col-span-4 space-y-3">
          <div className="flex items-center gap-3">
            <picture className="block dark:hidden">
              <source type="image/webp" srcSet="/img/logo-plusma.webp" />
              <img
                src="/img/logo-plusma.png"
                alt="پلاسما"
                width={945}
                height={328}
                className="h-8 w-auto object-contain"
              />
            </picture>
            <picture className="hidden dark:block">
              <source type="image/webp" srcSet="/img/logo-plusma-dark.webp" />
              <img
                src="/img/logo-plusma-dark.png"
                alt="پلاسما"
                width={945}
                height={328}
                className="h-8 w-auto object-contain"
              />
            </picture>
          </div>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            پلاسما آکادمی بازوی آموزش اکوسیستم پلاسماست؛ محتوای تریبون، تجربه کلینیک، کنترل کیفیت و ابزارهای پلاسما زمینه آموزش و تمرین آن است.
          </p>
          <div className="flex flex-wrap gap-3 text-xs">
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
              className="text-[var(--primary)] hover:underline"
            >
              محصولات
            </a>
            <a
              href="https://plusmaco.ir/services/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--primary)] hover:underline"
            >
              خدمات
            </a>
          </div>
        </div>

        {/* Legal & Explicit Academy Pricing Link */}
        <div className="md:col-span-4 space-y-2 text-xs">
          <div className="font-bold text-sm mb-2">شفافیت و ضوابط آکادمی</div>
          <a href="#courses" className="block text-[var(--muted)] hover:text-[var(--fg)]">
            تعرفه دوره‌های آکادمی
          </a>
          <a
            href="https://plusmaco.ir/terms/"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-[var(--muted)] hover:text-[var(--fg)]"
          >
            قوانین و مقررات پلاسما
          </a>
          <a
            href="https://plusmaco.ir/refund/"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-[var(--muted)] hover:text-[var(--fg)]"
          >
            شرایط بازگشت وجه
          </a>
        </div>

        {/* Dedicated Local Academy Contact Block */}
        <div className="md:col-span-4 space-y-2 text-xs">
          <div className="font-bold text-sm mb-2">تماس و پشتیبانی {academyConfig.displayName}</div>
          <div className="text-[var(--muted)]">
            تلفن:{' '}
            <a href={`tel:${academyConfig.contact.phone}`} className="text-[var(--fg)] font-mono" dir="ltr">
              {academyConfig.contact.phone}
            </a>
          </div>
          <div className="text-[var(--muted)]">
            ایمیل:{' '}
            <a
              href={`mailto:${academyConfig.contact.email}`}
              className="text-[var(--fg)] font-mono"
              dir="ltr"
            >
              {academyConfig.contact.email}
            </a>
          </div>
          <div className="text-[var(--muted)] leading-relaxed">
            نشانی: {academyConfig.contact.address}
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--border)] py-4 text-center text-xs text-[var(--muted)]">
        © ۱۴۰۵ کلیه حقوق مادی و معنوی برای پلاسما محفوظ است — academy.plusmaco.ir
      </div>
    </footer>
  );
}
