# راهنمای استقرار (Deployment Guide)

- **مسیرهای سرور `85.198.54.59`:**
  - فرانت‌اند استاتیک: `/opt/plusma-academy/dist/`
  - سرویس بک‌اند: `/opt/plusma-academy/server/` (سرویس `systemd`: `plusma-academy-api` روی `127.0.0.1:4100`)
  - داده‌ها و آپلودها: `/var/lib/plusma-academy/`
  - متغیرهای محیطی امن: `/etc/plusma-academy/api.env` (`NODE_ENV=production`, `ACADEMY_JWT_SECRET`, `DATABASE_URL` اختیاری، `PAYMENT_PROVIDER`)
- **گردش کار خودکار (`.github/workflows/academy-deploy.yml`):** بیلد فرانت‌اند، تست بک‌اند، و `rsync` هر دو بخش `dist/` و `server/` به سرور.
- **پس از به‌روزرسانی کدهای `server/`:** به‌صورت خودکار توسط Workflow انجام می‌شود (`npm ci --omit=dev`، `sudo systemctl restart plusma-academy-api` و بررسی سلامت `curl /api/health` تا ۲۰ ثانیه). نیازمند یک قانون `sudoers` با `NOPASSWD` دقیقاً برای همین یک دستور روی کاربر `plusma-academy` (یک‌بار توسط Codex/Amir روی سرور تنظیم می‌شود، نه توسط این Workflow).
