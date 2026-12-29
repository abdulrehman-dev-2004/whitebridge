'use client';
// Pricing page: one plan — $9.99 first week, then $29.99/month until cancelled.
import Link from 'next/link';
import Icon from './Icon';
import Reveal from './Reveal';
import { PricingGrid } from './PricingCards';
import { useI18n } from './I18nProvider';

export default function PricingView() {
  const { t, href } = useI18n();

  return (
    <>
      <section className="page-hero center">
        <div className="container">
          <h1>{t('sub.heading')}</h1>
          <p className="page-sub" style={{ marginInline: 'auto' }}>{t('sub.sub')}</p>
        </div>
      </section>
      <section className="pricing-section">
        <div className="container">
          <div id="pricing-cards">
            <PricingGrid />
          </div>
          <p className="plan-note">{t('sub.plan.note')}</p>
          <div className="plan-secure">
            <span>{t('pricing.moneyback')}</span> &nbsp;·&nbsp; <span>{t('pricing.secure')}</span>
          </div>
        </div>
      </section>

      <section className="section section-alt" id="billing">
        <div className="container">
          <Reveal className="section-head">
            <h2 className="section-title">{t('sub.timeline.title')}</h2>
          </Reveal>
          <div className="steps-grid">
            {[1, 2, 3, 4].map(n => (
              <Reveal as="article" key={n} className="step-card" delay={(n - 1) * 70}>
                <div className="step-num">{n}</div>
                <h3>{t(`sub.tl${n}.title`)}</h3>
                <p>{t(`sub.tl${n}.desc`)}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal className="compare-card" style={{ marginTop: 0 }}>
            <h3>{t('pricing.compare.title')}</h3>
            <ul className="compare-grid">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                <li key={n}><Icon name="checkCircle" size={18} /><span>{t(`pricing.compare.c${n}`)}</span></li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="band" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal className="band-inner">
            <h2>{t('home.band.title')}</h2>
            <p>{t('home.band.sub')}</p>
            <Link className="btn btn-white btn-lg" href={`${href('/')}#search`}>{t('home.band.cta')} <Icon name="arrowRight" size={17} /></Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
