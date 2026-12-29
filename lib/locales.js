// Locale metadata — safe to import from proxy.js / edge code (no dictionaries here).
export const LOCALES = [
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'es', label: 'Español', dir: 'ltr' },
  { code: 'fr', label: 'Français', dir: 'ltr' },
  { code: 'de', label: 'Deutsch', dir: 'ltr' },
  { code: 'it', label: 'Italiano', dir: 'ltr' },
  { code: 'pt', label: 'Português', dir: 'ltr' },
  { code: 'nl', label: 'Nederlands', dir: 'ltr' },
  { code: 'pl', label: 'Polski', dir: 'ltr' },
  { code: 'ru', label: 'Русский', dir: 'ltr' },
  { code: 'ar', label: 'العربية', dir: 'rtl' }
];
export const LOCALE_CODES = LOCALES.map(l => l.code);
export const DEFAULT_LOCALE = 'en';
export const LOCALE_COOKIE = 'mailscope_locale';
export const LOCALE_STORAGE_KEY = 'mailscope_locale';

export function isLocale(code) { return LOCALE_CODES.includes(code); }
export function localeMeta(code) { return LOCALES.find(l => l.code === code) || LOCALES[0]; }
export function isRTL(code) { return localeMeta(code).dir === 'rtl'; }
