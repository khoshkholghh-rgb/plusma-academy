# معماری جذب نیرو و ATS کارفرمایان (Recruitment ATS)

- **مراحل Kanban (`EmployersPage.tsx`):** دریافت رزومه ← غربالگری ← ارزیابی ← مصاحبه ← پیشنهاد همکاری ← جذب.
- **APIهای ATS:** `GET /api/employers/ats` و `PATCH /api/employers/applications/:id/stage`.
- **حریم خصوصی:** یادداشت‌های کارشناسی (`recruiterNote`) برای کارجو قابل مشاهده نیستند و پروفایل‌های بانک استعدادها تا زمان رضایت کارجو ناشناس هستند.
