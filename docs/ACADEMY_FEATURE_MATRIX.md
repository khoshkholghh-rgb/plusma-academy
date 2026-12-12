# ماتریس امکانات پلاسما آکادمی (Feature Matrix)

| ماژول | مسیر | وضعیت | بک‌اند |
|---|---|---|---|
| کاتالوگ و فیلتر دوره‌ها | `/courses`, `/courses/:id` | کامل | `/api/bootstrap`, `/api/courses/:id` |
| LMS، آزمون زمان‌دار و گواهی QR | `/lms/:id`, `/verify` | کامل | `/api/lms/courses/:id/*`, `/api/certificates/verify/:code` |
| مرکز توسعه شغلی و فرصت‌ها | `/jobs`, `/jobs/:id` | کامل | `/api/jobs`, `/api/jobs/:id/apply`, `/api/career/general-request` |
| رزومه‌ساز ATS فارسی | `/career/resume` | کامل | Auto-save + Print PDF |
| کارفرمایان، ATS Kanban و بانک استعداد | `/employers` | کامل | `/api/employers/requests`, `/api/employers/ats`, `/api/employers/talent-pool` |
| پادکست، ویدئو و مقالات | `/media`, `/articles` | کامل | `/api/bootstrap` |
| پنل اساتید و پنل مدیریت | `/instructor-portal`, `/admin` | کامل (محافظت‌شده) | JWT + `requireRole` + `/api/media/upload` |
