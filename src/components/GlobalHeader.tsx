import { ChevronDown, Menu, Moon, Settings, ShoppingBag, Sun, User, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext';
import { NotificationBell } from './NotificationBell';

interface GlobalHeaderProps {
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  globalBtnRef: React.RefObject<HTMLButtonElement | null>;
}

const ECO_ITEMS = [
  { code: 'PQ', color: '#E11D2E', title: 'پلاسما کنترل کیفیت', desc: 'بازرسی مستقل و تضمین کیفیت ساخت', href: 'https://qc.plusmaco.ir/' },
  { code: 'PE', color: '#C81E2E', title: 'پلاسما فنی مهندسی', desc: 'طراحی ، مدیریت پروژه و مهندسی هزینه', href: 'https://eng.plusmaco.ir/' },
  { code: 'PT', color: '#0284C7', title: 'پلاسما تک', desc: 'نرم افزار ، داده و هوش مصنوعی زیست بوم', href: 'https://tec.plusmaco.ir/' },
  { code: 'PF', color: '#0D9488', title: 'پلاسما فایننس', desc: 'مالی ، حسابداری و ساختاردهی سرمایه', href: 'https://finance.plusmaco.ir/' },
  { code: 'PB', color: '#6F2D8D', title: 'پلاسما بیزینس', desc: 'توسعه کسب و کار و زنجیره تامین', href: 'https://business.plusmaco.ir/' },
  { code: 'PC', color: '#8B9A2B', title: 'پلاسما کلینیک', desc: 'عارضه یابی و مشاوره رشد سازمانی', href: 'https://clinic.plusmaco.ir/' },
  { code: 'PA', color: '#F7931E', title: 'پلاسما آکادمی', desc: 'آموزش تخصصی و تربیت نیروی فنی', href: 'https://academy.plusmaco.ir/', active: true },
  { code: 'PM', color: '#D61F69', title: 'پلاسما تریبون', desc: 'رسانه تخصصی و تحلیل صنعت ساختمان', href: 'https://tribune.plusmaco.ir/' },
  { code: 'PBr', color: '#D9735B', title: 'پلاسما برندینگ', desc: 'برندسازی و بازاریابی تخصصی صنعت', href: 'https://branding.plusmaco.ir/' },
  { code: 'PH', color: '#2EA44F', title: 'پلاسما هوم', desc: 'راهکارهای هوشمند خانه و بهره برداری', href: 'https://home.plusmaco.ir/' },
];

const PRODUCT_ITEMS = [
  { title: 'همه محصولات', desc: 'هاب و مقایسه ابزارهای هوشمند', href: 'https://plusmaco.ir/products/', badge: '' },
  { title: 'تدبیر', desc: 'برآورد ، امکان سنجی و تصمیم ساخت', href: 'https://plusmaco.ir/products/tasmim-yar/', badge: 'فعال', live: true },
  { title: 'تدوین', desc: 'دستیار هوشمند حقوقی و قرارداد', href: 'https://plusmaco.ir/products/gharardad-yar/', badge: 'فعال', live: true },
  { title: 'دانا', desc: 'دستیار هوشمند قوانین و مقررات', href: 'https://plusmaco.ir/products/qanun-yar/', badge: 'فعال', live: true },
  { title: 'بردار', desc: 'مدیریت پروژه و پیمانکاری', href: 'https://bordar.plusmaco.ir/', badge: 'فعال', live: true },
  { title: 'مدار هوشمند', desc: 'مرکز فرماندهی سازمان و پروژه ها', href: 'https://plusmaco.ir/products/madar/', badge: 'به زودی', live: false },
];

const SOLUTION_ITEMS = [
  { title: 'کارفرمایان', desc: 'تصمیم گیری ، کنترل کیفیت و کاهش ریسک', href: 'https://plusmaco.ir/solutions/builders/' },
  { title: 'شرکت ها و سازمان ها', desc: 'یکپارچگی مالی ، فنی و چابک سازی', href: 'https://plusmaco.ir/solutions/construction-companies/' },
  { title: 'متخصصان', desc: 'ابزارهای هوشمند اجرا ، آموزش و رشد', href: 'https://plusmaco.ir/solutions/project-managers/' },
  { title: 'همه راهکارها', desc: 'مسیرهای کامل بر اساس نقش شما', href: 'https://plusmaco.ir/solutions/' },
];

type DropdownKey = 'eco' | 'products' | 'solutions' | null;

export function GlobalHeader({
  mobileMenuOpen,
  onToggleMobileMenu,
  globalBtnRef,
}: GlobalHeaderProps) {
  const { isDark, toggleTheme, cartIds, setCartOpen, user, logout } = useAcademy();
  const [openDd, setOpenDd] = useState<DropdownKey>(null);
  const [mobileGroup, setMobileGroup] = useState<DropdownKey>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDd(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenDd(null);
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const toggleDd = (key: Exclude<DropdownKey, null>) => {
    setOpenDd((prev) => (prev === key ? null : key));
  };

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-5 pt-3">
      <div className="max-w-[1280px] mx-auto px-3.5 sm:px-5 min-h-[66px] lg:min-h-[72px] rounded-[20px] bg-[var(--card)]/90 backdrop-blur-md border border-[#1C75BC]/25 dark:border-[#5FD3E0]/25 shadow-[0_14px_34px_-16px_rgba(11,44,69,0.32)] dark:shadow-[0_16px_38px_-16px_rgba(0,0,0,0.58)] flex items-center justify-between gap-3">
        {/* Parent Brand Logo -> https://plusmaco.ir/ */}
        <a
          href="https://plusmaco.ir/"
          className="flex items-center gap-2.5 shrink-0 rounded-lg p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          aria-label="پلاسما ، صفحه اصلی"
        >
          <picture className={isDark ? 'hidden' : 'block'}>
            <source type="image/webp" srcSet="/img/logo-plusma.webp" />
            <img
              src="/img/logo-plusma.png"
              alt="لوگوی پلاسما"
              width={945}
              height={328}
              className="h-9 lg:h-11 w-auto object-contain"
            />
          </picture>
          <picture className={isDark ? 'block' : 'hidden'}>
            <source type="image/webp" srcSet="/img/logo-plusma-dark.webp" />
            <img
              src="/img/logo-plusma-dark.png"
              alt="لوگوی پلاسما"
              width={945}
              height={328}
              className="h-9 lg:h-11 w-auto object-contain"
            />
          </picture>
        </a>

        {/* Global Desktop Navigation (aligned with plusmaco.ir) */}
        <nav ref={navRef} aria-label="منوی اصلی" className="hidden lg:flex items-center gap-5 text-[14.5px] font-medium whitespace-nowrap">
          {/* اکوسیستم */}
          <div className="relative flex items-center">
            <button
              type="button"
              onClick={() => toggleDd('eco')}
              aria-expanded={openDd === 'eco'}
              className="flex items-center gap-1.5 py-2 text-[var(--muted)] hover:text-[var(--primary)] transition cursor-pointer"
            >
              <span>اکوسیستم</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openDd === 'eco' ? 'rotate-180' : ''}`} />
            </button>
            {openDd === 'eco' && (
              <div className="absolute top-[calc(100%+12px)] right-1/2 translate-x-1/2 w-[620px] p-2.5 rounded-[20px] bg-[var(--card)] border border-[var(--border)] shadow-2xl z-50 grid grid-cols-2 gap-1.5 whitespace-normal">
                {ECO_ITEMS.map((co) => (
                  <a
                    key={co.code}
                    href={co.href}
                    onClick={() => setOpenDd(null)}
                    aria-current={co.active ? 'page' : undefined}
                    className={`grid grid-cols-[40px_minmax(0,1fr)] items-center gap-3 p-2 rounded-[14px] transition ${
                      co.active ? 'bg-[var(--bg)] ring-1 ring-[var(--primary)]/40' : 'hover:bg-[var(--bg)]'
                    }`}
                  >
                    <span
                      dir="ltr"
                      style={{ color: co.color, borderColor: `${co.color}66`, backgroundColor: `${co.color}18` }}
                      className="w-10 h-10 rounded-xl inline-flex items-center justify-center text-xs font-black border"
                    >
                      {co.code}
                    </span>
                    <span className="flex flex-col gap-0.5 min-w-0">
                      <strong className="text-[13px] font-extrabold text-[var(--fg)] leading-snug">{co.title}</strong>
                      <span className="text-[11.5px] text-[var(--muted)] leading-snug truncate">{co.desc}</span>
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* محصولات */}
          <div className="relative flex items-center">
            <button
              type="button"
              onClick={() => toggleDd('products')}
              aria-expanded={openDd === 'products'}
              className="flex items-center gap-1.5 py-2 text-[var(--muted)] hover:text-[var(--primary)] transition cursor-pointer"
            >
              <span>محصولات</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openDd === 'products' ? 'rotate-180' : ''}`} />
            </button>
            {openDd === 'products' && (
              <div className="absolute top-[calc(100%+12px)] right-1/2 translate-x-1/2 w-[380px] p-2.5 rounded-[20px] bg-[var(--card)] border border-[var(--border)] shadow-2xl z-50 flex flex-col gap-1 whitespace-normal">
                {PRODUCT_ITEMS.map((prod) => (
                  <a
                    key={prod.title}
                    href={prod.href}
                    onClick={() => setOpenDd(null)}
                    className="grid grid-cols-[96px_minmax(0,1fr)_auto] items-center gap-2.5 p-2.5 rounded-[14px] hover:bg-[var(--bg)] transition"
                  >
                    <span className="font-black text-[13.5px] text-[#1C75BC] dark:text-[#6FD3DC]">{prod.title}</span>
                    <span className="text-[12px] text-[var(--muted)] leading-snug">{prod.desc}</span>
                    {prod.badge && (
                      <span
                        className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full whitespace-nowrap ${
                          prod.live ? 'text-[#0B6A4A] bg-[#DDF5EA]' : 'text-[#0B5F70] bg-[#DDF6FA]'
                        }`}
                      >
                        {prod.badge}
                      </span>
                    )}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* راهکارها */}
          <div className="relative flex items-center">
            <button
              type="button"
              onClick={() => toggleDd('solutions')}
              aria-expanded={openDd === 'solutions'}
              className="flex items-center gap-1.5 py-2 text-[var(--muted)] hover:text-[var(--primary)] transition cursor-pointer"
            >
              <span>راهکارها</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openDd === 'solutions' ? 'rotate-180' : ''}`} />
            </button>
            {openDd === 'solutions' && (
              <div className="absolute top-[calc(100%+12px)] right-1/2 translate-x-1/2 w-[340px] p-2.5 rounded-[20px] bg-[var(--card)] border border-[var(--border)] shadow-2xl z-50 flex flex-col gap-1 whitespace-normal">
                {SOLUTION_ITEMS.map((sol) => (
                  <a
                    key={sol.title}
                    href={sol.href}
                    onClick={() => setOpenDd(null)}
                    className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-2.5 p-2.5 rounded-[14px] hover:bg-[var(--bg)] transition"
                  >
                    <span className="font-black text-[13px] text-[#1C75BC] dark:text-[#6FD3DC]">{sol.title}</span>
                    <span className="text-[12px] text-[var(--muted)] leading-snug">{sol.desc}</span>
                  </a>
                ))}
              </div>
            )}
          </div>

          <a href="https://plusmaco.ir/about/" className="py-2 text-[var(--muted)] hover:text-[var(--primary)] transition">
            فلسفه پلاسما
          </a>
          <a href="https://plusmaco.ir/contact/" className="py-2 text-[var(--muted)] hover:text-[var(--primary)] transition">
            تماس و همکاری
          </a>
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
            href="https://plusmaco.ir/contact/"
            className="hidden md:inline-flex items-center justify-center px-4 py-2.5 text-xs font-bold rounded-[14px] bg-[#0B388C] text-white hover:opacity-90 transition whitespace-nowrap"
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
          className="lg:hidden max-w-[1280px] mx-auto mt-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 space-y-1 text-sm shadow-xl"
        >
          <button
            type="button"
            onClick={() => setMobileGroup((g) => (g === 'eco' ? null : 'eco'))}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-bold text-[var(--fg)] hover:bg-[var(--bg)]"
          >
            <span>اکوسیستم</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${mobileGroup === 'eco' ? 'rotate-180' : ''}`} />
          </button>
          {mobileGroup === 'eco' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pr-3 pb-2">
              {ECO_ITEMS.map((co) => (
                <a
                  key={co.code}
                  href={co.href}
                  onClick={onToggleMobileMenu}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--bg)]"
                >
                  {co.title}
                </a>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileGroup((g) => (g === 'products' ? null : 'products'))}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-bold text-[var(--fg)] hover:bg-[var(--bg)]"
          >
            <span>محصولات</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${mobileGroup === 'products' ? 'rotate-180' : ''}`} />
          </button>
          {mobileGroup === 'products' && (
            <div className="space-y-1 pr-3 pb-2">
              {PRODUCT_ITEMS.map((prod) => (
                <a
                  key={prod.title}
                  href={prod.href}
                  onClick={onToggleMobileMenu}
                  className="flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--bg)]"
                >
                  <span>{prod.title}</span>
                  {prod.badge && <span className="text-[10px] font-bold">{prod.badge}</span>}
                </a>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileGroup((g) => (g === 'solutions' ? null : 'solutions'))}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-bold text-[var(--fg)] hover:bg-[var(--bg)]"
          >
            <span>راهکارها</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${mobileGroup === 'solutions' ? 'rotate-180' : ''}`} />
          </button>
          {mobileGroup === 'solutions' && (
            <div className="space-y-1 pr-3 pb-2">
              {SOLUTION_ITEMS.map((sol) => (
                <a
                  key={sol.title}
                  href={sol.href}
                  onClick={onToggleMobileMenu}
                  className="block px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--bg)]"
                >
                  {sol.title}
                </a>
              ))}
            </div>
          )}

          <a href="https://plusmaco.ir/about/" onClick={onToggleMobileMenu} className="block px-3 py-2.5 rounded-lg font-semibold text-[var(--fg)] hover:bg-[var(--bg)]">
            فلسفه پلاسما
          </a>
          <a href="https://plusmaco.ir/contact/" onClick={onToggleMobileMenu} className="block px-3 py-2.5 rounded-lg font-semibold text-[var(--fg)] hover:bg-[var(--bg)]">
            تماس و همکاری
          </a>

          <div className="pt-2 flex gap-2">
            <Link
              to="/dashboard"
              onClick={onToggleMobileMenu}
              className="flex-1 text-center py-2.5 rounded-xl border border-[var(--border)] font-semibold"
            >
              پنل کارآموز
            </Link>
            <a
              href="https://plusmaco.ir/contact/"
              className="flex-1 text-center py-2.5 rounded-[14px] bg-[#0B388C] text-white font-semibold"
            >
              همکاری با پلاسما
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
