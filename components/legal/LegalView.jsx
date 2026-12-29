'use client';
// Legal & trust pages (privacy, terms, cookies, trust)
import Link from 'next/link';
import Icon from '../Icon';
import { useI18n } from '../I18nProvider';
import { DOCS } from '@/lib/legalContent';

const ORDER = ['privacy', 'terms', 'cookies', 'trust'];

export default function LegalView({ doc: docParam }) {
  const { t, locale, href } = useI18n();
  const doc = DOCS[docParam] ? docParam : 'privacy';
  const content = DOCS[doc];
  const escHtml = (v) => String(v || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const sectionsHtml = content.sections
    // `sec.h` is trusted static content and may already contain HTML entities (e.g. &amp;).
    .map(sec => `<h2 id="${escHtml(sec.id)}">${sec.h}</h2>${sec.html.replace(/href="\/en\//g, `href="/${locale}/`)}`)
    .join('');

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1>{t(`legal.${doc}.title`)}</h1>
        </div>
      </section>
      <section className="legal-section">
        <div className="container">
          <div className="legal-layout">
            <nav className="legal-nav" aria-label={t('legal.title')}>
              {ORDER.map(k => (
                <Link key={k} href={href(`/legal/${k}`)} className={k === doc ? 'active' : ''}>{t(`legal.${k}.title`)}</Link>
              ))}
              <Link href={href('/opt-out')}>{t('footer.optout')}</Link>
            </nav>
            <article className="prose">
              <span className="updated"><Icon name="clock" size={14} /> {t('legal.updated')}</span>
              <div className="lang-note">{t('legal.langNote')}</div>
              <div dangerouslySetInnerHTML={{ __html: sectionsHtml }} />
              <p style={{ marginTop: 28, fontSize: 13.5, color: 'var(--muted-2)' }}>{t('legal.questions')}</p>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
