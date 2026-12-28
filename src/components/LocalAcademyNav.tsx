import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  ClipboardList,
  Compass,
  FileText,
  GraduationCap,
  Home,
  Layers,
  Mic,
  Search,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext';
import { LOCAL_NAV_LINKS } from '../data/academyData';

interface LocalAcademyNavProps {
  localMenuOpen: boolean;
  onToggleLocalMenu: () => void;
  onCloseLocalMenu: () => void;
  localBtnRef: React.RefObject<HTMLButtonElement | null>;
}

const NAV_CATEGORIES = [
  {
    id: 'learning',
    label: 'آموزش و مسیر',
    items: [
      { to: '/courses', label: 'کاتالوگ دوره‌ها' },
      { to: '/packages', label: 'بسته‌های آموزشی' },
      { to: '/paths', label: 'مسیر یادگیری' },
      { to: '/free-lessons', label: 'درس‌های رایگان' },
      { to: '/assessments', label: 'مرکز ارزیابی مهارت' },
      { to: '/instructors', label: 'اساتید و مدرسان' },
      { to: '/instructor-portal', label: 'پورتال مدرسان' },
    ],
  },
  {
    id: 'career',
    label: 'بازار کار و سازمان',
    items: [
      { to: '/copilot', label: 'دستیار مسیر شغلی' },
      { to: '/career/resume', label: 'رزومه‌ساز (صوتی و دستی)' },
      { to: '/career/portfolio', label: 'پورتفولیو‌ساز' },
      { to: '/jobs', label: 'فرصت‌های شغلی' },
      { to: '/employers', label: 'پنل کارفرمایان' },
      { to: '/corporate', label: 'آموزش سازمانی' },
    ],
  },
  {
    id: 'media',
    label: 'رسانه و محتوا',
    items: [
      { to: '/media', label: 'پادکست و ویدئو' },
      { to: '/articles', label: 'مقالات تخصصی' },
      { to: '/resources', label: 'کتابخانه منابع' },
      { to: '/calendar', label: 'تقویم رویدادها' },
    ],
  },
] as const;

const DOCK_LINKS = [
  { to: '/', label: 'خانه', icon: Home },
  { to: '/courses', label: 'دوره‌ها', icon: BookOpen },
  { to: '/paths', label: 'مسیر یادگیری', icon: Compass },
  { to: '/jobs', label: 'فرصت‌های شغلی', icon: Briefcase },
  { to: '/career/resume', label: 'رزومه‌ساز', icon: FileText },
  { to: '/career/portfolio', label: 'پورتفولیو‌ساز', icon: Layers },
  { to: '/media', label: 'پادکست و ویدئو', icon: Mic },
  { to: '/assessments', label: 'مرکز ارزیابی مهارت', icon: ClipboardList },
  { to: '/articles', label: 'مقالات', icon: FileText },
  { to: '/resources', label: 'کتابخانه منابع', icon: BookOpen },
  { to: '/instructor-portal', label: 'پورتال اساتید', icon: GraduationCap },
  { to: '/corporate', label: 'سازمانی', icon: Building2 },
  { to: '/verify', label: 'استعلام گواهینامه', icon: ShieldCheck },
  { to: '/dashboard', label: 'پنل کارآموز', icon: User },
  { to: '/search', label: 'جستجو', icon: Search },
] as const;

export function LocalAcademyNav({
  localMenuOpen,
  onToggleLocalMenu,
  onCloseLocalMenu,
  localBtnRef,
}: LocalAcademyNavProps) {
  const { user } = useAcademy();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [dockExpanded, setDockExpanded] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 140);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpenDropdown(null);
    onCloseLocalMenu();
  }, [location.pathname, onCloseLocalMenu]);

  return (
    <>
      <AnimatePresence initial={false}>
        {!scrolled && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="bg-[var(--navy)] text-white border-b border-white/10"
          >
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

              {/* Categorized Desktop Navigation */}
              <nav aria-label="منوی آکادمی پلاسما" className="hidden lg:flex items-center gap-1.5 text-[13px]">
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    `px-3 py-1.5 rounded-lg transition ${
                      isActive ? 'bg-[var(--primary)] text-white font-bold' : 'text-slate-200 hover:text-white hover:bg-white/10'
                    }`
                  }
                >
                  خانه
                </NavLink>

                {NAV_CATEGORIES.map((cat) => {
                  const isOpen = openDropdown === cat.id;
                  const hasActiveChild = cat.items.some((i) => location.pathname.startsWith(i.to));
                  return (
                    <div
                      key={cat.id}
                      className="relative"
                      onMouseEnter={() => setOpenDropdown(cat.id)}
                      onMouseLeave={() => setOpenDropdown(null)}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenDropdown(isOpen ? null : cat.id)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg transition ${
                          hasActiveChild
                            ? 'bg-white/15 text-[var(--primary)] font-bold'
                            : 'text-slate-200 hover:text-white hover:bg-white/10'
                        }`}
                        aria-expanded={isOpen}
                      >
                        <span>{cat.label}</span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>

                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: 8, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 6, scale: 0.97 }}
                            transition={{ duration: 0.16 }}
                            className="absolute right-0 top-full pt-1.5 w-52 z-50"
                          >
                            <div className="p-1.5 rounded-2xl bg-[var(--navy-deep)] border border-white/15 shadow-xl space-y-0.5">
                              {cat.items.map((item) => (
                                <NavLink
                                  key={item.to}
                                  to={item.to}
                                  className={({ isActive }) =>
                                    `block px-3 py-2 rounded-xl text-xs transition ${
                                      isActive
                                        ? 'bg-[var(--primary)] text-white font-bold'
                                        : 'text-slate-200 hover:bg-white/10 hover:text-white'
                                    }`
                                  }
                                >
                                  {item.label}
                                </NavLink>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </nav>

              {/* Primary Action + Verify + Auth + Mobile Toggle */}
              <div className="flex items-center gap-2">
                <Link
                  to="/search"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/20 text-xs font-medium text-slate-200 hover:bg-white/10 transition"
                  aria-label="جستجو"
                  title="جستجو"
                >
                  <Search className="w-3.5 h-3.5 text-[var(--primary)]" />
                  <span>جستجو</span>
                </Link>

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
                  کاتالوگ دوره‌ها
                </Link>

                <button
                  ref={localBtnRef}
                  type="button"
                  onClick={onToggleLocalMenu}
                  className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/20 bg-white/10 text-xs font-semibold text-white"
                  aria-expanded={localMenuOpen}
                  aria-controls="local-mobile-drawer"
                >
                  <span>بخش‌های آکادمی</span>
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
                <Link
                  to="/search"
                  onClick={onCloseLocalMenu}
                  className="block px-3 py-2 rounded-lg text-slate-200 hover:bg-white/10"
                >
                  جستجو
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scroll-Triggered Rotating Floating Side Dock */}
      <AnimatePresence>
        {scrolled && (
          <motion.aside
            aria-label="منوی شناور آکادمی پلاسما"
            initial={{ opacity: 0, x: 48, rotateY: -35, scale: 0.85 }}
            animate={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
            exit={{ opacity: 0, x: 48, rotateY: -35, scale: 0.85 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            style={{ perspective: 900 }}
            className="hidden 2xl:block fixed right-4 top-1/2 -translate-y-1/2 z-40"
          >
            <div className="max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl bg-[var(--navy)]/95 backdrop-blur-md text-white border border-white/15 shadow-2xl p-2 flex flex-col gap-1.5">
              {/* Toggle Expand/Collapse */}
              <button
                type="button"
                onClick={() => setDockExpanded((v) => !v)}
                className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-bold hover:opacity-95 transition"
                title={dockExpanded ? 'بستن منو' : 'باز کردن منوی آکادمی'}
                aria-label={dockExpanded ? 'بستن منو' : 'باز کردن منوی آکادمی'}
                aria-expanded={dockExpanded}
              >
                <motion.span
                  animate={{ rotate: dockExpanded ? 180 : 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex items-center justify-center"
                >
                  {dockExpanded ? <ChevronLeft className="w-4 h-4 rotate-180" /> : <Layers className="w-4 h-4" />}
                </motion.span>
                {dockExpanded && <span className="whitespace-nowrap">منوی آکادمی</span>}
              </button>

              <div className="h-px bg-white/10 my-0.5" />

              {DOCK_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    title={item.label}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs transition ${
                        isActive
                          ? 'bg-[var(--primary)] text-white font-bold shadow-sm'
                          : 'text-slate-200 hover:bg-white/10 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {dockExpanded && <span className="whitespace-nowrap">{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
