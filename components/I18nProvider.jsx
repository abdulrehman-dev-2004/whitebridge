'use client';
// Client-side i18n context: receives the active locale + dictionary from the server layout.
import { createContext, useContext, useEffect, useMemo } from 'react';
import { LOCALE_COOKIE, LOCALE_STORAGE_KEY, localeMeta } from '@/lib/locales';
import { makeT, fmtDate, fmtNumber, lp } from '@/lib/i18n';

const I18nContext = createContext(null);

export function I18nProvider({ locale, dict, children }) {
  const value = useMemo(() => {
    const meta = localeMeta(locale);
    return {
      locale,
      dict,
      t: makeT(dict),
      dir: meta.dir,
      rtl: meta.dir === 'rtl',
      href: (p = '/') => lp(locale, p),
      fmtDate: (v, opts) => fmtDate(v, locale, opts),
      fmtNumber: (n) => fmtNumber(n, locale)
    };
  }, [locale, dict]);

  // Keep <html lang dir> in sync on client-side locale switches.
  useEffect(() => {
    const meta = localeMeta(locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = meta.dir;
  }, [locale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}

/** Persist the chosen locale (cookie for the proxy + localStorage for client helpers). */
export function rememberLocale(code) {
  try { window.localStorage.setItem(LOCALE_STORAGE_KEY, code); } catch (e) { /* ignore */ }
  try { document.cookie = `${LOCALE_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`; } catch (e) { /* ignore */ }
}
