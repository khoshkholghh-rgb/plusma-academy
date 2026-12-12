import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CartDrawer } from './components/CartDrawer';
import { CompareModal } from './components/CompareModal';
import { GlobalFooter } from './components/GlobalFooter';
import { GlobalHeader } from './components/GlobalHeader';
import { LocalAcademyNav } from './components/LocalAcademyNav';
import { PageTransition } from './components/MotionPrimitives';
import { AcademyProvider } from './context/AcademyContext';
import { AdminPanelPage } from './pages/AdminPanelPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { CalendarPage } from './pages/CalendarPage';
import { CorporatePage } from './pages/CorporatePage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { CoursesPage } from './pages/CoursesPage';
import { DashboardPage } from './pages/DashboardPage';
import { FreeLessonsPage } from './pages/FreeLessonsPage';
import { HomePage } from './pages/HomePage';
import { InstructorPortalPage } from './pages/InstructorPortalPage';
import { InstructorsPage } from './pages/InstructorsPage';
import { LearningPathsPage } from './pages/LearningPathsPage';
import { MediaHubPage } from './pages/MediaHubPage';
import { VerifyCertificatePage } from './pages/VerifyCertificatePage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AcademyShell() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [localMenuOpen, setLocalMenuOpen] = useState(false);
  const globalBtnRef = useRef<HTMLButtonElement | null>(null);
  const localBtnRef = useRef<HTMLButtonElement | null>(null);
  const { pathname } = useLocation();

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
        onCloseLocalMenu={() => setLocalMenuOpen(false)}
        localBtnRef={localBtnRef}
      />

      <main id="main-content" className="flex-1">
        <PageTransition key={pathname}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/courses/:id" element={<CourseDetailPage />} />
            <Route path="/media" element={<MediaHubPage />} />
            <Route path="/articles" element={<ArticlesPage />} />
            <Route path="/articles/:id" element={<ArticlesPage />} />
            <Route path="/paths" element={<LearningPathsPage />} />
            <Route path="/free-lessons" element={<FreeLessonsPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/instructors" element={<InstructorsPage />} />
            <Route path="/instructor-portal" element={<InstructorPortalPage />} />
            <Route path="/corporate" element={<CorporatePage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/verify" element={<VerifyCertificatePage />} />
            <Route path="/admin" element={<AdminPanelPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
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
