import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { CartDrawer } from './components/CartDrawer';
import { CompareModal } from './components/CompareModal';
import { GlobalFooter } from './components/GlobalFooter';
import { GlobalHeader } from './components/GlobalHeader';
import { LocalAcademyNav } from './components/LocalAcademyNav';
import { PageTransition } from './components/MotionPrimitives';
import { AcademyProvider } from './context/AcademyContext';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const CoursesPage = lazy(() => import('./pages/CoursesPage').then((m) => ({ default: m.CoursesPage })));
const CourseDetailPage = lazy(() => import('./pages/CourseDetailPage').then((m) => ({ default: m.CourseDetailPage })));
const JobsPage = lazy(() => import('./pages/JobsPage').then((m) => ({ default: m.JobsPage })));
const PortfolioBuilderPage = lazy(() => import('./pages/PortfolioBuilderPage').then((m) => ({ default: m.PortfolioBuilderPage })));
const ResumeBuilderPage = lazy(() => import('./pages/ResumeBuilderPage').then((m) => ({ default: m.ResumeBuilderPage })));
const EmployersPage = lazy(() => import('./pages/EmployersPage').then((m) => ({ default: m.EmployersPage })));
const MediaHubPage = lazy(() => import('./pages/MediaHubPage').then((m) => ({ default: m.MediaHubPage })));
const ArticlesPage = lazy(() => import('./pages/ArticlesPage').then((m) => ({ default: m.ArticlesPage })));
const ResourceLibraryPage = lazy(() =>
  import('./pages/ResourceLibraryPage').then((m) => ({ default: m.ResourceLibraryPage }))
);
const LearningPathsPage = lazy(() => import('./pages/LearningPathsPage').then((m) => ({ default: m.LearningPathsPage })));
const FreeLessonsPage = lazy(() => import('./pages/FreeLessonsPage').then((m) => ({ default: m.FreeLessonsPage })));
const CalendarPage = lazy(() => import('./pages/CalendarPage').then((m) => ({ default: m.CalendarPage })));
const SearchPage = lazy(() => import('./pages/SearchPage').then((m) => ({ default: m.SearchPage })));
const AssessmentCenterPage = lazy(() =>
  import('./pages/AssessmentCenterPage').then((m) => ({ default: m.AssessmentCenterPage }))
);
const CareerCopilotPage = lazy(() =>
  import('./pages/CareerCopilotPage').then((m) => ({ default: m.CareerCopilotPage }))
);
const MentorsPage = lazy(() => import('./pages/MentorsPage').then((m) => ({ default: m.MentorsPage })));
const PackagesPage = lazy(() => import('./pages/PackagesPage').then((m) => ({ default: m.PackagesPage })));
const InstructorsPage = lazy(() => import('./pages/InstructorsPage').then((m) => ({ default: m.InstructorsPage })));
const InstructorStorefrontPage = lazy(() =>
  import('./pages/InstructorStorefrontPage').then((m) => ({ default: m.InstructorStorefrontPage }))
);
const InstructorPortalPage = lazy(() => import('./pages/InstructorPortalPage').then((m) => ({ default: m.InstructorPortalPage })));
const CorporatePage = lazy(() => import('./pages/CorporatePage').then((m) => ({ default: m.CorporatePage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const VerifyCertificatePage = lazy(() => import('./pages/VerifyCertificatePage').then((m) => ({ default: m.VerifyCertificatePage })));
const AdminPanelPage = lazy(() => import('./pages/AdminPanelPage').then((m) => ({ default: m.AdminPanelPage })));
const LmsPlayerPage = lazy(() => import('./pages/LmsPlayerPage').then((m) => ({ default: m.LmsPlayerPage })));
const AboutPage = lazy(() => import('./pages/LegalAndInfoPage').then((m) => ({ default: m.AboutPage })));
const PrivacyPage = lazy(() => import('./pages/LegalAndInfoPage').then((m) => ({ default: m.PrivacyPage })));
const SupportPage = lazy(() => import('./pages/LegalAndInfoPage').then((m) => ({ default: m.SupportPage })));
const TermsOfSalePage = lazy(() => import('./pages/LegalAndInfoPage').then((m) => ({ default: m.TermsOfSalePage })));
const ProfessionalProfilePage = lazy(() =>
  import('./pages/ProfessionalProfilePage').then((m) => ({ default: m.ProfessionalProfilePage }))
);
const MyProfileRedirectPage = lazy(() =>
  import('./pages/MyProfileRedirectPage').then((m) => ({ default: m.MyProfileRedirectPage }))
);
const CareerExplorePage = lazy(() => import('./pages/CareerExplorePage').then((m) => ({ default: m.CareerExplorePage })));
const CareerSkillGapPage = lazy(() =>
  import('./pages/CareerSkillGapPage').then((m) => ({ default: m.CareerSkillGapPage }))
);
import { trackEvent } from './lib/analytics';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    trackEvent('page_view', { path: pathname, category: 'navigation' });
  }, [pathname]);
  return null;
}

// Phase 18: Instructor Revenue Network -- a visitor following an
// instructor's storefront link (?ref=<instructorId>) has that code
// remembered for 30 days so the referral survives a later, separate
// checkout. Purely a local hint for the frontend to attach to a real
// checkout/booking call -- the backend still validates it's a real
// instructor/admin and not a self-referral before crediting anything.
function ReferralCapture() {
  const location = useLocation();
  useEffect(() => {
    const ref = new URLSearchParams(location.search).get('ref');
    if (!ref) return;
    try {
      localStorage.setItem('pa_referral_code', ref.trim());
      localStorage.setItem('pa_referral_code_at', String(Date.now()));
    } catch {
      // ignore storage errors (private browsing, quota, etc.)
    }
  }, [location.search]);
  return null;
}

function NotFoundPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
      <div className="text-5xl font-extrabold text-[var(--primary)]">404</div>
      <h1 className="text-2xl font-extrabold">صفحه مورد نظر یافت نشد</h1>
      <p className="text-xs text-[var(--muted)]">نشانی وارد شده معتبر نیست یا صفحه منتقل شده است.</p>
      <Link to="/" className="inline-block px-6 py-3 rounded-xl bg-[var(--primary)] text-white text-xs font-bold">
        بازگشت به خانه آکادمی
      </Link>
    </div>
  );
}

function AcademyShell() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [localMenuOpen, setLocalMenuOpen] = useState(false);
  const globalBtnRef = useRef<HTMLButtonElement | null>(null);
  const localBtnRef = useRef<HTMLButtonElement | null>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
    setLocalMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          globalBtnRef.current?.focus();
        }
        if (localMenuOpen) {
          setLocalMenuOpen(false);
          localBtnRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen, localMenuOpen]);

  return (
    <div id="top" className="min-h-screen flex flex-col">
      <ScrollToTop />
      <ReferralCapture />
      <a href="#main-content" className="skip-link">
        پرش به محتوای اصلی
      </a>

      <GlobalHeader
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => {
          setMobileMenuOpen((v) => !v);
          setLocalMenuOpen(false);
        }}
        globalBtnRef={globalBtnRef}
      />

      <LocalAcademyNav
        localMenuOpen={localMenuOpen}
        onToggleLocalMenu={() => {
          setLocalMenuOpen((v) => !v);
          setMobileMenuOpen(false);
        }}
              onCloseLocalMenu={useCallback(() => setLocalMenuOpen(false), [])}
        localBtnRef={localBtnRef}
      />

      <main id="main-content" className="flex-1">
        <PageTransition key={pathname}>
          <Suspense
            fallback={
              <div className="max-w-7xl mx-auto px-4 py-16 text-center text-xs text-[var(--muted)]">
                در حال بارگذاری...
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/courses/:id" element={<CourseDetailPage />} />
              <Route path="/jobs" element={<JobsPage />} />
              <Route path="/jobs/:id" element={<JobsPage />} />
              <Route path="/mentors" element={<MentorsPage />} />
              <Route path="/mentors/:instructorId" element={<MentorsPage />} />
              <Route path="/packages" element={<PackagesPage />} />
              <Route path="/packages/:packageId" element={<PackagesPage />} />
              <Route path="/career/resume" element={<ResumeBuilderPage />} />
              <Route path="/career/portfolio" element={<PortfolioBuilderPage />} />
              <Route path="/employers" element={<EmployersPage />} />
              <Route path="/media" element={<MediaHubPage />} />
              <Route path="/articles" element={<ArticlesPage />} />
              <Route path="/articles/:id" element={<ArticlesPage />} />
              <Route path="/resources" element={<ResourceLibraryPage />} />
              <Route path="/paths" element={<LearningPathsPage />} />
              <Route path="/free-lessons" element={<FreeLessonsPage />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/assessments" element={<AssessmentCenterPage />} />
              <Route path="/copilot" element={<CareerCopilotPage />} />
              <Route path="/instructors" element={<InstructorsPage />} />
              <Route path="/instructors/:instructorId/store" element={<InstructorStorefrontPage />} />
              <Route path="/instructor-portal" element={<InstructorPortalPage />} />
              <Route path="/corporate" element={<CorporatePage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/profile" element={<MyProfileRedirectPage />} />
              <Route path="/p/:username" element={<ProfessionalProfilePage />} />
              <Route path="/career/explore" element={<CareerExplorePage />} />
              <Route path="/career/skill-gap" element={<CareerSkillGapPage />} />
              <Route path="/lms/:id" element={<LmsPlayerPage />} />
              <Route path="/verify" element={<VerifyCertificatePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/support" element={<SupportPage />} />
              <Route path="/terms" element={<TermsOfSalePage />} />
              <Route path="/admin" element={<AdminPanelPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </PageTransition>
      </main>

      <GlobalFooter />
      <CartDrawer />
      <CompareModal />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AcademyProvider>
        <AcademyShell />
      </AcademyProvider>
    </BrowserRouter>
  );
}

export default App;
