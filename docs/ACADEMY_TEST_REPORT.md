# گزارش آزمون‌ها (Test Report)

- **آزمون واحد بک‌اند (`npm --prefix server test`):** تست هش رمز (`scrypt`)، امضا و اعتبارسنجی `JWT`، و پیکربندی آداپتور پرداخت (۳ از ۳ پاس).
- **آزمون تایپ و بیلد (`npx tsc --noEmit && npm run build`):** پاس با صفر خطای تایپ‌اسکریپت و Code Splitting موفق.
- **آزمون مرورگر (Browser Verification):** بررسی صفحات `/`، `/courses`، `/jobs`، `/career/resume`، `/employers`، `/dashboard`، `/lms/:id`، `/media`، `/articles`، `/verify`، `/about`، `/privacy`، `/support` با صفر خطای زمان اجرای جاوااسکریپت.
