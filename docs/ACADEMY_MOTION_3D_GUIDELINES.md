# راهنمای موشن و طراحی سه‌بعدی (Motion & 3D Guidelines)

- **صحنه سه‌بعدی (`src/components/Academy3DScene.tsx`):** استفاده از CSS 3D Perspective بدون بارگذاری موتور سنگین WebGL برای حفظ LCP زیر ۲.۵ ثانیه.
- **موشن کنترل‌شده (`src/components/MotionPrimitives.tsx`):** `Reveal` هنگام ورود به دید، `MotionCard` برای افکت هاور، و `PageTransition` هنگام تغییر مسیر.
- **دسترس‌پذیری:** پشتیبانی کامل از `@media (prefers-reduced-motion: reduce)` در `src/index.css`.
