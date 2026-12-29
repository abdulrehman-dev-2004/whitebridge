'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import Icon from './Icon';
import { useI18n } from './I18nProvider';

export default function NotFoundView() {
  const { t, href } = useI18n();

  // The not-found boundary cannot export metadata, so set the document title on mount.
  useEffect(() => {
    document.title = `404 — ${t('common.brand')}`;
  }, [t]);
  return (
    <section className="teaser-section">
      <div className="container">
        <div className="empty-state">
          <div className="empty-ic"><Icon name="radar" size={34} /></div>
          <h1 style={{ fontSize: 'clamp(2.4rem,6vw,3.6rem)', letterSpacing: '-.04em' }}>404</h1>
          <h1 style={{ fontSize: '1.4rem', marginTop: 6 }}>{t('notFound.title')}</h1>
          <p>{t('notFound.desc')}</p>
          <Link className="btn btn-primary btn-lg" href={href('/')}>
            <Icon name="arrowRight" size={17} /> {t('notFound.cta')}
          </Link>
        </div>
      </div>
    </section>
  );
}
