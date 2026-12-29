// Dictionary loading + translation / date / number helpers (server-safe).
import en from '../lang/en.json';
import es from '../lang/es.json';
import fr from '../lang/fr.json';
import de from '../lang/de.json';
import it from '../lang/it.json';
import pt from '../lang/pt.json';
import nl from '../lang/nl.json';
import pl from '../lang/pl.json';
import ru from '../lang/ru.json';
import ar from '../lang/ar.json';
import { LOCALES, LOCALE_CODES, DEFAULT_LOCALE, isLocale, localeMeta, isRTL } from './locales';

export { LOCALES, LOCALE_CODES, DEFAULT_LOCALE, isLocale, localeMeta, isRTL };

const DICTS = { en, es, fr, de, it, pt, nl, pl, ru, ar };

/** Returns a flat dictionary for `locale`, merged over English fallbacks. */
export function getDictionary(locale) {
  const code = isLocale(locale) ? locale : DEFAULT_LOCALE;
  return code === 'en' ? DICTS.en : { ...DICTS.en, ...DICTS[code] };
}

/** Builds a `t(key, vars)` function bound to a dictionary. */
export function makeT(dict) {
  return function t(key, vars) {
    let str = dict[key];
    if (str == null) str = key;
    if (vars) {
      str = str.replace(/\{(\w+)\}/g, (m, name) => (vars[name] != null ? String(vars[name]) : m));
    }
    return str;
  };
}

export function fmtDate(value, locale = DEFAULT_LOCALE, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  try {
    return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : locale, opts).format(new Date(value));
  } catch (e) {
    return new Date(value).toLocaleDateString();
  }
}

export function fmtNumber(n, locale = DEFAULT_LOCALE) {
  try {
    return new Intl.NumberFormat(locale === 'en' ? 'en-US' : locale).format(n);
  } catch (e) {
    return String(n);
  }
}

/** Locale-aware path helper: lp('es', '/pricing') → '/es/pricing', lp('en') → '/en'. */
export function lp(locale, p = '/') {
  if (!p || p === '/') return `/${locale}`;
  return `/${locale}${p.startsWith('/') ? p : '/' + p}`;
}
