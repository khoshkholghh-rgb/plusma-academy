import { ChevronDown, ChevronUp } from 'lucide-react';
import { LOCAL_NAV_LINKS } from '../data/academyData';

interface LocalAcademyNavProps {
  localMenuOpen: boolean;
  onToggleLocalMenu: () => void;
  onCloseLocalMenu: () => void;
  localBtnRef: React.RefObject<HTMLButtonElement | null>;
}

export function LocalAcademyNav({
  localMenuOpen,
  onToggleLocalMenu,
  onCloseLocalMenu,
  localBtnRef,
}: LocalAcademyNavProps) {
  return (
    <div className="border-b border-[var(--border)] bg-[var(--card)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Local Brand Mark -> Academy Home */}
        <a
          href="#top"
          className="flex items-center gap-3 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          aria-label="پلاسما آکادمی"
        >
          <picture className="block dark:hidden">
            <source type="image/webp" srcSet="/img/co-academy.webp" />
            <img
              src="/img/co-academy.png"
              alt="Plusma Academy — پلاسما آکادمی"
              width={283}
              height={51}
              className="h-8 sm:h-9 w-auto object-contain"
            />
          </picture>
          <picture className="hidden dark:block">
            <source type="image/webp" srcSet="/img/co-academy-dark.webp" />
            <img
              src="/img/co-academy-dark.png"
              alt="Plusma Academy — پلاسما آکادمی"
              width={283}
              height={51}
              className="h-8 sm:h-9 w-auto object-contain"
            />
          </picture>
          <span className="hidden md:inline text-xs text-[var(--muted)] font-mono">academy.plusmaco.ir</span>
        </a>

        {/* Local Desktop Navigation (in-flow, not sticky) */}
        <nav aria-label="منوی آکادمی پلاسما" className="hidden md:flex items-center gap-1 text-sm">
          {LOCAL_NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={link.href}
              className="px-3 py-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--bg)] transition"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Primary Action + Mobile "بخش‌های آکادمی پلاسما" */}
        <div className="flex items-center gap-2">
          <a
            href="#courses"
            className="px-3.5 py-1.5 rounded-xl bg-[var(--primary)] text-[var(--primary-fg)] text-xs sm:text-sm font-semibold hover:opacity-90 transition"
          >
            انتخاب دوره
          </a>

          <button
            ref={localBtnRef}
            type="button"
            onClick={onToggleLocalMenu}
            className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-semibold"
            aria-expanded={localMenuOpen}
            aria-controls="local-mobile-drawer"
          >
            <span>بخش‌های آکادمی پلاسما</span>
            {localMenuOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Local Mobile Drawer */}
      {localMenuOpen && (
        <div
          id="local-mobile-drawer"
          className="md:hidden border-t border-[var(--border)] bg-[var(--bg)] px-4 py-3 space-y-1 text-sm"
        >
          {LOCAL_NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={link.href}
              onClick={onCloseLocalMenu}
              className="block px-3 py-2 rounded-lg hover:bg-[var(--card)]"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#corporate"
            onClick={onCloseLocalMenu}
            className="block px-3 py-2 rounded-lg hover:bg-[var(--card)]"
          >
            آموزش سازمانی
          </a>
        </div>
      )}
    </div>
  );
}
