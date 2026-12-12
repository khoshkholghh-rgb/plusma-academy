import { Menu, Moon, Sun, X } from 'lucide-react';
import { GLOBAL_NAV_LINKS } from '../data/academyData';

interface GlobalHeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  globalBtnRef: React.RefObject<HTMLButtonElement | null>;
}

export function GlobalHeader({
  isDark,
  onToggleTheme,
  mobileMenuOpen,
  onToggleMobileMenu,
  globalBtnRef,
}: GlobalHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[72px] lg:h-[86px] flex items-center justify-between gap-4">
        {/* Parent Brand Logo -> https://plusmaco.ir/ */}
        <a
          href="https://plusmaco.ir/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 shrink-0 rounded-lg p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          aria-label="خانه اصلی پلاسما"
        >
          <picture className={isDark ? 'hidden' : 'block'}>
            <source type="image/webp" srcSet="/img/logo-plusma.webp" />
            <img
              src="/img/logo-plusma.png"
              alt="لوگوی پلاسما"
              width={945}
              height={328}
              className="h-9 lg:h-10 w-auto object-contain"
            />
          </picture>
          <picture className={isDark ? 'block' : 'hidden'}>
            <source type="image/webp" srcSet="/img/logo-plusma-dark.webp" />
            <img
              src="/img/logo-plusma-dark.png"
              alt="لوگوی پلاسما"
              width={945}
              height={328}
              className="h-9 lg:h-10 w-auto object-contain"
            />
          </picture>
          <span className="hidden xl:block text-[11px] text-[var(--muted)] border-r border-[var(--border)] pr-2.5">
            اکوسیستم ساخت و کسب‌وکار
          </span>
        </a>

        {/* Global Desktop Navigation (15px, height ~48px, absolute URLs to plusmaco.ir) */}
        <nav aria-label="منوی اصلی پلاسما" className="hidden lg:flex items-center gap-1 text-[15px] h-[48px]">
          {GLOBAL_NAV_LINKS.map((item) =>
            item.active ? (
              <a
                key={item.label}
                href={item.href}
                aria-current="page"
                className="px-3 py-2 rounded-lg font-semibold text-[var(--primary)] bg-[var(--primary)]/10"
              >
                {item.label}
              </a>
            ) : (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-lg text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--card)] transition"
              >
                {item.label}
              </a>
            )
          )}
        </nav>

        {/* Actions: Theme Toggle + Cooperation CTA (14px radius) + Mobile Global Menu */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--fg)] hover:border-[var(--primary)] transition"
            aria-label={isDark ? 'تغییر به پوسته روشن' : 'تغییر به پوسته تاریک'}
            title={isDark ? 'پوسته روشن' : 'پوسته تاریک'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <a
            href="https://plusmaco.ir/cooperation/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold rounded-[14px] bg-[var(--primary)] text-[var(--primary-fg)] hover:opacity-90 transition"
          >
            همکاری با پلاسما
          </a>

          <button
            ref={globalBtnRef}
            type="button"
            onClick={onToggleMobileMenu}
            className="lg:hidden p-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--fg)]"
            aria-expanded={mobileMenuOpen}
            aria-controls="global-mobile-drawer"
            aria-label="منوی اصلی پلاسما"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Global Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="global-mobile-drawer"
          className="lg:hidden border-t border-[var(--border)] bg-[var(--card)] px-4 py-3 space-y-1 text-sm"
        >
          <div className="text-xs font-semibold text-[var(--muted)] pb-1">منوی اصلی پلاسما</div>
          {GLOBAL_NAV_LINKS.map((item) =>
            item.active ? (
              <a
                key={item.label}
                href={item.href}
                onClick={onToggleMobileMenu}
                aria-current="page"
                className="block px-3 py-2 rounded-lg font-semibold text-[var(--primary)] bg-[var(--primary)]/10"
              >
                {item.label} (صفحه فعلی)
              </a>
            ) : (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="block px-3 py-2 rounded-lg hover:bg-[var(--bg)]"
              >
                {item.label}
              </a>
            )
          )}
          <a
            href="https://plusmaco.ir/cooperation/"
            target="_blank"
            rel="noopener noreferrer"
            className="block mt-2 text-center px-4 py-2.5 rounded-[14px] bg-[var(--primary)] text-[var(--primary-fg)] font-semibold"
          >
            همکاری با پلاسما
          </a>
        </div>
      )}
    </header>
  );
}
