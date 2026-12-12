# تاریخچه تغییرات (Changelog)

## V2.1 — LMS، آزمون زمان‌دار، گواهی QR، ATS Kanban، PostgreSQL Schema و صفحات حقوقی
- افزودن `server/schema.sql` و آداپتور دوحالته `server/db.mjs` (`PostgreSQL` + `db.json`).
- افزودن صفحه [`LmsPlayerPage.tsx`](../src/pages/LmsPlayerPage.tsx) با تکمیل درس، آزمون زمان‌دار سمت سرور و صدور گواهینامه با QR Code قابل چاپ.
- افزودن تب‌های **ATS Kanban** و **بانک استعدادهای ناشناس** در [`EmployersPage.tsx`](../src/pages/EmployersPage.tsx).
- افزودن صفحات `/about`، `/privacy` و `/support` در [`LegalAndInfoPage.tsx`](../src/pages/LegalAndInfoPage.tsx).
- تکمیل مجموعه ۱۷گانه مستندات در `docs/`.

## V2.0 — پالت رسمی، صحنه سه‌بعدی، توسعه شغلی و سئو
- انطباق پالت با لوگوی رسمی آکادمی (`#F7931E`, `#142B3B`, `#F4F5F7`)، فونت محلی WOFF2، `Academy3DScene`، `JobsPage`، `ResumeBuilderPage`، `EmployersPage` و اصلاحات امنیتی.
