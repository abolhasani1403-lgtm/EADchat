# EADchat — اپلیکیشن چت هوش مصنوعی اندروید (GapGPT)

## ۱. تکمیل لیست مدل‌ها و قفل نهایی
قبل از انتشار نهایی APK، فایل‌های زیر را ویرایش کرده و مدل‌های کامل هر طرح را وارد کنید:
- `src/config/plans.js` (لیست مدل‌ها + تنظیم `MODELS_LOCKED = true`)
- `worker/worker.js` (بخش `ALLOWED_MODELS` برای تایید سمت سرور)

پس از تنظیم `MODELS_LOCKED = true` و ساخت APK، کاربران هیچ دسترسی به تغییر مدل‌ها نخواهند داشت.

## ۲. راه‌اندازی سرور امن کلید API و کد یک‌بارمصرف (Cloudflare Workers)
برای اینکه کلید GapGPT در فایل APK لو نرود و کد فعال‌سازی روی گوشی دوم کار نکند:
1. در داشبورد Cloudflare یک **KV Namespace** بسازید و شناسه آن را در `worker/wrangler.toml` قرار دهید.
2. کلیدها را به صورت امن ذخیره کنید:
   ```bash
   cd worker
   npx wrangler secret put GAPGPT_API_KEY
   npx wrangler secret put ADMIN_SECRET
   npx wrangler deploy
   ```
3. آدرس خروجی Worker را در `src/config/plans.js` در متغیر `WORKER_URL` قرار دهید.

## ۳. ساخت خودکار APK در گیت‌هاب
پروژه را در یک مخزن گیت‌هاب (شاخه `main`) آپلود کنید. به تب **Actions** بروید؛ ورک‌فلو `Build EADchat Android APK` به‌صورت خودکار اجرا شده و فایل **EADchat-APK** را برای دانلود و نصب روی گوشی آماده می‌کند.
