// SEO / metadata helpers used by server pages & layouts.
import { LOCALES, DEFAULT_LOCALE, getDictionary, makeT } from './i18n';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');

export function altLinks(locale, rest = '') {
  const languages = {};
  for (const l of LOCALES) languages[l.code] = `/${l.code}${rest}`;
  languages['x-default'] = `/${DEFAULT_LOCALE}${rest}`;
  return { canonical: `/${locale}${rest}`, languages };
}

export function siteMetadata(locale) {
  const dict = getDictionary(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: dict['meta.home.title'], template: '%s' },
    description: dict['meta.home.desc'],
    applicationName: 'MailScope',
    alternates: altLinks(locale, '')
  };
}

/**
 * Builds page metadata.
 * @param {string} locale
 * @param {{ title: string, desc?: string, rest?: string, alternates?: boolean, noindex?: boolean }} o
 */
export function pageMetadata(locale, { title, desc, rest = '', alternates = true, noindex = false }) {
  const md = { title: { absolute: title } };
  if (desc) md.description = desc;
  if (noindex) {
    md.robots = { index: false, follow: true };
  } else if (alternates) {
    md.alternates = altLinks(locale, rest);
  }
  return md;
}

/** Helper for `generateMetadata` on simple pages. */
export function simpleMetadata(locale, { titleKey, descKey, rest = '', alternates = true, noindex = false }) {
  const t = makeT(getDictionary(locale));
  return pageMetadata(locale, {
    title: t(titleKey),
    desc: descKey ? t(descKey) : undefined,
    rest,
    alternates,
    noindex
  });
}
