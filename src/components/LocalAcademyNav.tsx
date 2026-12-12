import { ChevronDown, ChevronUp, ShieldCheck, User } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext';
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
  const { user } = useAcademy();

  return (
    <div className="bg-[var(--navy)] text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* White Plusma Academy Logo on Navy */}
        <Link
          to="/"
          className="flex items-center gap-3 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          aria-label="خانه پلاسما آکادمی"
        >
          <picture>
            <source type="image/webp" srcSet="/img/co-academy-dark.webp" />
            <img
              src="/img/co-academy-dark.png"
              alt="Plusma Academy — پلاسما آکادمی"
              width={283}
              height={51}
              className="h-8 sm:h-9 w-auto object-contain"
            />
          </picture>
        </Link>

        {/* Local Desktop Navigation */}
        <nav aria-label="منوی آکادمی پلاسما" className="hidden lg:flex items-center gap-1 text-[13px]">
          {LOCAL_NAV_LINKS.map((link) => (
            <NavLink
              key={link.id}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg transition ${
                  isActive
                    ? 'bg-[var(--primary)] text-white font-bold'
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Primary Action + Verify + Auth + Mobile Toggle */}
        <div className="flex items-center gap-2">
          <Link
            to="/verify"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/20 text-xs font-medium text-slate-200 hover:bg-white/10 transition"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span>استعلام گواهینامه</span>
          </Link>

          <Link
            to="/dashboard"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/20 text-xs font-semibold text-white hover:bg-white/10 transition"
          >
            <User className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span>{user ? user.name : 'ورود / ثبت نام'}</span>
          </Link>

          <Link
            to="/courses"
            className="px-4 py-1.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs sm:text-sm font-bold transition"
          >
            کاتالوگ دوره ها
          </Link>

          <button
            ref={localBtnRef}
            type="button"
            onClick={onToggleLocalMenu}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/20 bg-white/10 text-xs font-semibold text-white"
            aria-expanded={localMenuOpen}
            aria-controls="local-mobile-drawer"
          >
            <span>بخش های آکادمی</span>
            {localMenuOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Local Mobile Drawer */}
      {localMenuOpen && (
        <div
          id="local-mobile-drawer"
          className="lg:hidden border-t border-white/10 bg-[var(--navy-deep)] px-4 py-3 space-y-1 text-sm"
        >
          {LOCAL_NAV_LINKS.map((link) => (
            <NavLink
              key={link.id}
              to={link.to}
              end={link.to === '/'}
              onClick={onCloseLocalMenu}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-lg ${
                  isActive ? 'bg-[var(--primary)] text-white font-bold' : 'text-slate-200 hover:bg-white/10'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Link
            to="/dashboard"
            onClick={onCloseLocalMenu}
            className="block px-3 py-2 rounded-lg text-[var(--primary)] font-bold hover:bg-white/10"
          >
            {user ? `حساب کاربری (${user.name})` : 'ورود / ثبت نام کارآموز'}
          </Link>
          <Link
            to="/employers"
            onClick={onCloseLocalMenu}
            className="block px-3 py-2 rounded-lg text-slate-200 hover:bg-white/10"
          >
            ثبت نام / پنل کارفرمایان
          </Link>
          <Link
            to="/verify"
            onClick={onCloseLocalMenu}
            className="block px-3 py-2 rounded-lg text-slate-200 hover:bg-white/10"
          >
            استعلام گواهینامه
          </Link>
        </div>
      )}
    </div>
  );
}
