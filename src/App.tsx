import { useEffect, useRef, useState } from 'react';
import { CoursesSection } from './components/CoursesSection';
import { EnrollModal } from './components/EnrollModal';
import { GlobalFooter } from './components/GlobalFooter';
import { GlobalHeader } from './components/GlobalHeader';
import { HeroSection } from './components/HeroSection';
import { LearningPathAndEcosystem } from './components/LearningPathAndEcosystem';
import { LocalAcademyNav } from './components/LocalAcademyNav';
import { SampleLessonSection } from './components/SampleLessonSection';

export function App() {
  const [isDark, setIsDark] = useState(false);
  const [globalMenuOpen, setGlobalMenuOpen] = useState(false);
  const [localMenuOpen, setLocalMenuOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);

  const globalBtnRef = useRef<HTMLButtonElement | null>(null);
  const localBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Escape closes whichever mobile drawer is open and returns focus
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (globalMenuOpen) {
        setGlobalMenuOpen(false);
        globalBtnRef.current?.focus();
      } else if (localMenuOpen) {
        setLocalMenuOpen(false);
        localBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [globalMenuOpen, localMenuOpen]);

  const toggleGlobalMenu = () => {
    setLocalMenuOpen(false);
    setGlobalMenuOpen((prev) => !prev);
  };

  const toggleLocalMenu = () => {
    setGlobalMenuOpen(false);
    setLocalMenuOpen((prev) => !prev);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Skip to content link before both navs */}
      <a href="#main-content" className="skip-link">
        پرش به محتوا
      </a>

      <GlobalHeader
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        mobileMenuOpen={globalMenuOpen}
        onToggleMobileMenu={toggleGlobalMenu}
        globalBtnRef={globalBtnRef}
      />

      <LocalAcademyNav
        localMenuOpen={localMenuOpen}
        onToggleLocalMenu={toggleLocalMenu}
        onCloseLocalMenu={() => setLocalMenuOpen(false)}
        localBtnRef={localBtnRef}
      />

      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-16">
        <HeroSection />
        <CoursesSection onSelectCourse={(title) => setSelectedCourse(title)} />
        <SampleLessonSection />
        <LearningPathAndEcosystem
          onRequestCorporate={() => setSelectedCourse('آموزش سازمانی اختصاصی')}
        />
      </main>

      <GlobalFooter />

      <EnrollModal
        courseTitle={selectedCourse}
        onClose={() => setSelectedCourse(null)}
      />
    </div>
  );
}

export default App;
