// Locale routing (Next.js 16 "proxy", formerly middleware).
// Every page lives under /{locale}/... — requests without a locale prefix are redirected
// to the saved (cookie) or browser-preferred locale, defaulting to English.
import { NextResponse } from 'next/server';
import { LOCALE_CODES, DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from '@/lib/locales';

const LOCALE_RE = new RegExp(`^/(${LOCALE_CODES.join('|')})(?=/|$)`);

function detectLocale(request) {
  const cookie = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(cookie)) return cookie;
  const accept = request.headers.get('accept-language') || '';
  for (const part of accept.split(',')) {
    const code = part.trim().slice(0, 2).toLowerCase();
    if (LOCALE_CODES.includes(code)) return code;
  }
  return DEFAULT_LOCALE;
}

export default function proxy(request) {
  const { pathname } = request.nextUrl;
  if (LOCALE_RE.test(pathname)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/${detectLocale(request)}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals and static metadata files; everything else gets a locale prefix.
  matcher: ['/((?!_next|__next|icon\\.svg|favicon\\.ico|robots\\.txt|sitemap\\.xml).*)']
};
