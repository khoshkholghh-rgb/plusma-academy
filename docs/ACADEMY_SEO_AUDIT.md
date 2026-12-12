# ممیزی سئو فنی و کارایی پلاسما آکادمی (Stage 0)

## یافته‌های وضعیت فعلی

| شناسه | محل | وضعیت فعلی | شدت | راهکار پیشنهادی |
|---|---|---|---|---|
| SEO-01 | `index.html:10-22` | Title، Description و Canonical ثابت برای تمام صفحات SPA | بالا | مدیریت متا و Canonical اختصاصی در هر صفحه + Prerender/SSR صفحات عمومی |
| SEO-02 | `index.html:25` | بارگذاری فونت `Vazirmatn` از `fonts.googleapis.com` | بالا | میزبانی محلی فونت‌های مصوب WOFF2 (حذف وابستگی به Google Fonts) |
| SEO-03 | `public/` | نبود `robots.txt` و `sitemap.xml` پویا | بالا | ایجاد `robots.txt` (مسدودسازی `/admin`، `/dashboard`، `/api`) و تولید `sitemap.xml` |
| SEO-04 | `src/pages/CourseDetailPage.tsx:10` | نمایش دوره اول هنگام نامعتبر بودن `:id` (Soft 404) | متوسط | نمایش صفحه واقعی 404 با کد وضعیت مناسب |
| SEO-05 | صفحات عمومی | نبود Structured Data (`Course`, `Article`, `JobPosting`, `EducationalOrganization`) | بالا | تزریق JSON-LD مطابق داده‌های واقعی صفحه بدون اطلاعات ساختگی |
| PERF-01 | `dist/assets/index-*.js` | اندازه باندل جاوااسکریپت `610.06 KB` (هشدار Vite) | متوسط | پیاده‌سازی `React.lazy` برای مسیرها و بارگذاری تنبل صحنه‌های سه‌بعدی و پنل‌ها |
