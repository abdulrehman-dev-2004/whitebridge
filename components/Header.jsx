'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Icon from './Icon';
import { LOCALES } from '@/lib/locales';
import { useI18n, rememberLocale } from './I18nProvider';
import { useToast } from './ToastProvider';
import { useHydrated } from '@/lib/useHydrated';
import { useStore } from '@/lib/useStore';
import { getUser, signOut } from '@/lib/store';

export default function Header() {
  const { locale, t, href } = useI18n();
  const pathname = usePathname() || `/${locale}`;
  const router = useRouter();
  const toast = useToast();
  const hydrated = useHydrated();
  useStore();
  const user = hydrated ? getUser() : null;
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu whenever the route changes.
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  const switchLocale = (code) => {
    if (code === locale) return;
    rememberLocale(code);
    const rest = pathname.replace(/^\/[a-z]{2}(?=\/|$)/, '');
    const url = `/${code}${rest}${window.location.search}${window.location.hash}`;
    setMenuOpen(false);
    router.push(url);
  };

  const handleSignOut = (e) => {
    e.preventDefault();
    signOut();
    toast(t('account.signedOut'));
    setMenuOpen(false);
    if (pathname === href('/account')) router.push(href('/'));
  };

  const home = (hash = '') => `${href('/')}${hash ? '#' + hash : ''}`;
  const pricingPath = href('/pricing');
  const pricingActive = pathname === pricingPath;

  const options = LOCALES.map(l => (
    <option key={l.code} value={l.code}>{l.label}</option>
  ));

  return (
    <header className="site-header" id="site-header">
      <div className="container header-inner">
        <Link className="logo" href={href('/')} aria-label={t('common.brand')}>
          <span className="logo-mark"><Icon name="mail" size={19} /></span>
          <span>Mail<span className="logo-dot">Scope</span></span>
        </Link>

        <nav className="nav" aria-label="Primary">
          <Link className="nav-link" href={home('how')}>{t('nav.how')}</Link>
          <Link className="nav-link" href={home('inside')}>{t('nav.inside')}</Link>
          <Link className={`nav-link${pricingActive ? ' active' : ''}`} href={pricingPath}>{t('nav.pricing')}</Link>
          <Link className="nav-link" href={home('faq')}>{t('nav.faq')}</Link>
        </nav>

        <div className="header-actions">
          <span className="lang-wrap">
            <Icon name="globe" size={16} />
            <select className="lang-select" id="lang-select" aria-label={t('common.language')} value={locale} onChange={(e) => switchLocale(e.target.value)}>
              {options}
            </select>
          </span>
          {user ? (
            <Link className="header-avatar" href={href('/account')} title={t('nav.account')} aria-label={t('nav.account')}>
              {(user.name || user.email)[0].toUpperCase()}
            </Link>
          ) : (
            <Link className="btn btn-ghost btn-sm signin-link" href={href('/login')}>{t('nav.signin')}</Link>
          )}
          <Link className="btn btn-primary btn-sm" href={home('search')}>{t('nav.cta')}</Link>
          <button
            className="mobile-toggle"
            id="mobile-toggle"
            aria-label={t('nav.menu')}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(v => !v)}
          >
            <Icon name={menuOpen ? 'x' : 'menu'} size={20} />
          </button>
        </div>
      </div>

      <div className={`mobile-menu${menuOpen ? ' open' : ''}`} id="mobile-menu">
        <Link href={home('how')} onClick={() => setMenuOpen(false)}>{t('nav.how')}</Link>
        <Link href={home('inside')} onClick={() => setMenuOpen(false)}>{t('nav.inside')}</Link>
        <Link href={pricingPath} onClick={() => setMenuOpen(false)}>{t('nav.pricing')}</Link>
        <Link href={home('faq')} onClick={() => setMenuOpen(false)}>{t('nav.faq')}</Link>
        <Link href={href('/opt-out')} onClick={() => setMenuOpen(false)}>{t('footer.optout')}</Link>
        <span className="lang-wrap">
          <Icon name="globe" size={16} />
          <select className="lang-select" id="lang-select-mobile" aria-label={t('common.language')} value={locale} onChange={(e) => switchLocale(e.target.value)}>
            {options}
          </select>
        </span>
        {user ? (
          <>
            <Link href={href('/account')} onClick={() => setMenuOpen(false)}>{t('nav.account')}</Link>
            <a href="#" id="mobile-signout" onClick={handleSignOut}>{t('nav.signout')}</a>
          </>
        ) : (
          <Link href={href('/login')} onClick={() => setMenuOpen(false)}>{t('nav.signin')}</Link>
        )}
        <Link className="btn btn-primary btn-block" href={home('search')} onClick={() => setMenuOpen(false)}>{t('nav.cta')}</Link>
      </div>
    </header>
  );
}
