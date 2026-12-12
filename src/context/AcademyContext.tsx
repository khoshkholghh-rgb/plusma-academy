import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { COURSES, type Course } from '../data/academyData';

interface AcademyContextValue {
  isDark: boolean;
  toggleTheme: () => void;
  cartIds: string[];
  cartCourses: Course[];
  addToCart: (id: string) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  couponCode: string;
  discountPercent: number;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  compareIds: string[];
  compareCourses: Course[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  enrolledIds: string[];
  enrollInCourses: (ids: string[]) => void;
  lessonProgress: Record<string, number>;
  updateCourseProgress: (id: string, percent: number) => void;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  compareOpen: boolean;
  setCompareOpen: (v: boolean) => void;
}

const AcademyContext = createContext<AcademyContextValue | null>(null);

const COUPONS: Record<string, number> = {
  PLUSMA15: 15,
  ACADEMY10: 10,
  TEAM20: 20,
};

export function AcademyProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('plusma_academy_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [cartIds, setCartIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('plusma_academy_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [compareIds, setCompareIds] = useState<string[]>([]);

  const [enrolledIds, setEnrolledIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('plusma_academy_enrolled');
      return saved ? JSON.parse(saved) : ['qc-building-pro'];
    } catch {
      return ['qc-building-pro'];
    }
  });

  const [lessonProgress, setLessonProgress] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('plusma_academy_progress');
      return saved ? JSON.parse(saved) : { 'qc-building-pro': 35 };
    } catch {
      return { 'qc-building-pro': 35 };
    }
  });

  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('plusma_academy_theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem('plusma_academy_cart', JSON.stringify(cartIds));
    } catch {
      // ignore
    }
  }, [cartIds]);

  useEffect(() => {
    try {
      localStorage.setItem('plusma_academy_enrolled', JSON.stringify(enrolledIds));
    } catch {
      // ignore
    }
  }, [enrolledIds]);

  useEffect(() => {
    try {
      localStorage.setItem('plusma_academy_progress', JSON.stringify(lessonProgress));
    } catch {
      // ignore
    }
  }, [lessonProgress]);

  const toggleTheme = () => setIsDark((v) => !v);

  const addToCart = (id: string) => {
    setCartIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCartIds((prev) => prev.filter((item) => item !== id));
  };

  const clearCart = () => {
    setCartIds([]);
    setCouponCode('');
    setDiscountPercent(0);
  };

  const applyCoupon = (raw: string) => {
    const code = raw.trim().toUpperCase();
    if (!code) {
      setCouponCode('');
      setDiscountPercent(0);
      return { ok: false, message: 'کد تخفیف را وارد کنید.' };
    }
    const pct = COUPONS[code];
    if (!pct) {
      return { ok: false, message: 'کد تخفیف معتبر نیست. (نمونه فعال: PLUSMA15)' };
    }
    setCouponCode(code);
    setDiscountPercent(pct);
    return { ok: true, message: `تخفیف ${pct} درصدی با موفقیت اعمال شد.` };
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const clearCompare = () => setCompareIds([]);

  const enrollInCourses = (ids: string[]) => {
    setEnrolledIds((prev) => Array.from(new Set([...prev, ...ids])));
    setLessonProgress((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        if (next[id] === undefined) next[id] = 10;
      });
      return next;
    });
  };

  const updateCourseProgress = (id: string, percent: number) => {
    setLessonProgress((prev) => ({ ...prev, [id]: Math.min(100, Math.max(0, percent)) }));
  };

  const cartCourses = useMemo(
    () => COURSES.filter((c) => cartIds.includes(c.id)),
    [cartIds]
  );

  const compareCourses = useMemo(
    () => COURSES.filter((c) => compareIds.includes(c.id)),
    [compareIds]
  );

  return (
    <AcademyContext.Provider
      value={{
        isDark,
        toggleTheme,
        cartIds,
        cartCourses,
        addToCart,
        removeFromCart,
        clearCart,
        couponCode,
        discountPercent,
        applyCoupon,
        compareIds,
        compareCourses,
        toggleCompare,
        clearCompare,
        enrolledIds,
        enrollInCourses,
        lessonProgress,
        updateCourseProgress,
        cartOpen,
        setCartOpen,
        compareOpen,
        setCompareOpen,
      }}
    >
      {children}
    </AcademyContext.Provider>
  );
}

export function useAcademy() {
  const ctx = useContext(AcademyContext);
  if (!ctx) throw new Error('useAcademy must be used inside AcademyProvider');
  return ctx;
}
