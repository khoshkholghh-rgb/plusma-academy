import { Menu, Moon, Settings, ShoppingBag, Sun, User, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext';
import { GLOBAL_NAV_LINKS } from '../data/academyData';
import { NotificationBell } from './NotificationBell';

interface GlobalHeaderProps {
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  globalBtnRef: React.RefObject<HTMLButtonElement | null>;
}

export function GlobalHeader({
  mobileMenuOpen,
  onToggleMobileMenu,
  globalBtnRef,
}: GlobalHeaderProps) {
  const { isDark, toggleTheme, cartIds, setCartOpen, user, logout } = useAcademy();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--card)]/95 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[68px] lg:h-[78px] flex items-center justify-between gap-4">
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
              className="h-8 lg:h-9 w-auto object-contain"
            />
          </picture>
          <picture className={isDark ? 'block' : 'hidden'}>
            <source type="image/webp" srcSet="/img/logo-plusma-dark.webp" />
            <img
              src="/img/logo-plusma-dark.png"
              alt="لوگوی پلاسما"
              width={945}
              height={328}
              className="h-8 lg:h-9 w-auto object-contain"
            />
          </picture>
          <span className="hidden xl:block text-[11px] text-[var(--muted)] border-r border-[var(--border)] pr-2.5">
            اکوسیستم ساخت و کسب و کار
          </span>
        </a>

        {/* Global Desktop Navigation */}
        <nav aria-label="منوی اصلی پلاسما" className="hidden lg:flex items-center gap-1 text-[14px]">
          {GLOBAL_NAV_LINKS.map((item) =>
            item.active ? (
              <Link
                key={item.label}
                to="/"
                aria-current="page"
                className="px-3 py-1.5 rounded-lg font-bold text-[var(--primary)] bg-[var(--primary)]/10"
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--bg)] transition"
              >
                {item.label}
              </a>
            )
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative p-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] hover:border-[var(--primary)] transition"
            aria-label="سبد دوره ها"
            title="سبد دوره ها"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartIds.length > 0 && (
              <span className="absolute -top-1.5 -left-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--primary)] text-white text-[11px] font-bold flex items-center justify-center">
                {cartIds.length}
              </span>
            )}
          </button>

          <NotificationBell />

          <Link
            to="/dashboard"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-semibold hover:border-[var(--primary)] transition"
          >
            <User className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span>پنل کارآموز</span>
          </Link>

          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--primary)]/40 bg-[var(--primary)]/10 text-xs font-bold text-[var(--primary)] transition"
              title="پنل مدیریت سایت (CMS)"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>مدیریت</span>
            </Link>
          )}
          {user && (
            <button
              type="button"
              onClick={logout}
              className="hidden xl:inline-flex px-2.5 py-2 rounded-xl border border-[var(--border)] text-[11px] font-semibold text-[var(--muted)] hover:text-[var(--error)]"
            >
              خروج
            </button>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] hover:border-[var(--primary)] transition"
            aria-label={isDark ? 'تغییر به پوسته روشن' : 'تغییر به پوسته تاریک'}
            title={isDark ? 'پوسته روشن' : 'پوسته تاریک'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <a
            href="https://plusmaco.ir/cooperation/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-bold rounded-[14px] bg-[var(--navy)] text-white hover:opacity-90 transition"
          >
            همکاری با پلاسما
          </a>

          <button
            ref={globalBtnRef}
            type="button"
            onClick={onToggleMobileMenu}
            className="lg:hidden p-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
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
          {GLOBAL_NAV_LINKS.map((item) =>
            item.active ? (
              <Link
                key={item.label}
                to="/"
                onClick={onToggleMobileMenu}
                className="block px-3 py-2 rounded-lg font-bold text-[var(--primary)] bg-[var(--primary)]/10"
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="block px-3 py-2 rounded-lg text-[var(--fg)] hover:bg-[var(--bg)]"
              >
                {item.label}
              </a>
            )
          )}
          <div className="pt-2 flex gap-2">
            <Link
              to="/dashboard"
              onClick={onToggleMobileMenu}
              className="flex-1 text-center py-2.5 rounded-xl border border-[var(--border)] font-semibold"
            >
              پنل کارآموز
            </Link>
            <a
              href="https://plusmaco.ir/cooperation/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 text-center py-2.5 rounded-[14px] bg-[var(--navy)] text-white font-semibold"
            >
              همکاری با پلاسما
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
