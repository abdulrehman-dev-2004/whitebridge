'use client';
import Link from 'next/link';
import Icon from './Icon';
import { useI18n } from './I18nProvider';

export default function Footer() {
  const { t, href } = useI18n();
  const home = (hash) => `${href('/')}#${hash}`;

  return (
    <footer className="site-footer" id="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link className="logo" href={href('/')}>
              <span className="logo-mark"><Icon name="mail" size={19} /></span>
              <span>Mail<span className="logo-dot">Scope</span></span>
            </Link>
            <p>{t('footer.tagline')}</p>
            <span className="footer-badge"><Icon name="shieldCheck" size={14} /> {t('footer.gdpr')}</span>
          </div>
          <div className="footer-col">
            <h4>{t('footer.product')}</h4>
            <Link href={home('search')}>{t('footer.search')}</Link>
            <Link href={href('/pricing')}>{t('footer.pricing')}</Link>
            <Link href={href('/opt-out')}>{t('footer.optout')}</Link>
          </div>
          <div className="footer-col">
            <h4>{t('footer.resources')}</h4>
            <Link href={home('faq')}>{t('footer.faq')}</Link>
            <Link href={href('/legal/trust')}>{t('footer.trust')}</Link>
            <Link href={href('/report/demo')}>{t('common.sample')}</Link>
          </div>
          <div className="footer-col">
            <h4>{t('footer.legal')}</h4>
            <Link href={href('/legal/privacy')}>{t('footer.privacy')}</Link>
            <Link href={href('/legal/terms')}>{t('footer.terms')}</Link>
            <Link href={href('/legal/cookies')}>{t('footer.cookies')}</Link>
          </div>
          <div className="footer-col">
            <h4>{t('footer.company')}</h4>
            <a href="mailto:support@mailscope.example">{t('footer.contact')}</a>
            <Link href={home('faq')}>{t('nav.faq')}</Link>
          </div>
        </div>
        <p className="footer-disclaimer">{t('footer.disclaimer')}</p>
        <div className="footer-bottom">
          <span>{t('footer.rights', { year: new Date().getFullYear() })}</span>
          <span>{t('common.tagline')}</span>
        </div>
      </div>
    </footer>
  );
}
