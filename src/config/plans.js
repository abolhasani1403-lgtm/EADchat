export const ADMIN_SECRET = 'EAD-2026-SECRET';
export const ENCRYPTED_KEY = [54,42,105,27,71,100,86,96,97,31,11,5,21,12,3,32,34,30,101,66,125,91,98,95,20,63,23,51,116,27,124,43,14,111,75,103,71,122,70,102,16,53,4,119,54,29,12,41,97,92,120];
export const MODELS_LOCKED = true;

export const PLANS = {
  free: { name: 'رایگان', limit: 15, windowHours: 24, models: ['gpt-6-luna', 'claude-haiku-5-5'] },
  plus: { name: 'پلاس', limit: 25, windowHours: 6, models: ['gpt-5.4-nano'] },
  pro: { name: 'پرو', limit: 50, windowHours: 6, models: ['gemini-4-hydrogen'] },
  ultra: { name: 'اولترا', limit: 100, windowHours: 6, models: ['claude-opus-5-5'] },
};
