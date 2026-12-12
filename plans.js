// آدرس Cloudflare Worker پس از دیپلوی (کلید GapGPT فقط روی سرور Worker نگهداری می‌شود)
export const WORKER_URL = 'https://eadchat-api.YOUR-SUBDOMAIN.workers.dev';

// پس از تکمیل لیست مدل‌ها و تایید نهایی، این مقدار را true بگذارید تا در APK نهایی هیچ کاربری امکان تغییر مدل نداشته باشد
export const MODELS_LOCKED = true;

export const PLANS = {
  free: {
    name: 'رایگان',
    limit: 15,
    windowHours: 24,
    models: ['gpt-6-luna', 'claude-haiku-5-5'],
  },
  plus: {
    name: 'پلاس',
    limit: 25,
    windowHours: 6,
    models: ['gpt-5.4-nano'],
  },
  pro: {
    name: 'پرو',
    limit: 50,
    windowHours: 6,
    models: ['gemini-4-hydrogen'],
  },
  ultra: {
    name: 'اولترا',
    limit: 100,
    windowHours: 6,
    models: ['claude-opus-5-5'],
  },
};
