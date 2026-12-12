# طرح پایگاه داده و مهاجرت PostgreSQL (Database Schema)

- **اسکیما:** [`server/schema.sql`](../server/schema.sql) شامل جداول `users`, `courses`, `enrollments`, `certificates`, `jobs`, `job_applications`, `talent_requests`, `orders`, `audit_logs`.
- **آداپتور دوحالته (`server/db.mjs`):** در صورت تنظیم `DATABASE_URL` به PostgreSQL متصل شده و اسکیما را اعمال می‌کند؛ در غیاب آن روی `db.json` اتمیک کار می‌کند.
- **فرایند مهاجرت روی سرور:** پشتیبان‌گیری از `/var/lib/plusma-academy/db.json` ← ایجاد دیتابیس PostgreSQL ← تنظیم `DATABASE_URL` در `/etc/plusma-academy/api.env` ← ری‌استارت سرویس.
