'use client';
// Pricing card shared by the landing page and the pricing page.
// One plan: $9.99 first week → $29.99/month, cancel anytime.
import Link from 'next/link';
import Icon from './Icon';
import { useI18n } from './I18nProvider';
import { SUB } from '@/lib/store';
import { money } from '@/lib/format';

export function PlanCard() {
  const { t, href } = useI18n();

  return (
    <div className="plan-card featured sub-plan">
      <div className="plan-head">
        <h3>{t('sub.plan.name')}</h3>
      </div>
      <p className="plan-desc">{t('sub.plan.desc')}</p>
      <div className="plan-price-row">
        <span className="plan-price">{money(SUB.introPrice)}</span>
        <span className="plan-period">{t('sub.intro.label')}</span>
      </div>
      <div className="sub-then">{t('sub.intro.then', { price: money(SUB.monthlyPrice) })}</div>
      <ul className="plan-features">
        {[1, 2, 3, 4].map(n => (
          <li key={n}><Icon name="checkCircle" size={18} /><span>{t(`sub.intro.f${n}`)}</span></li>
        ))}
      </ul>
      <Link className="btn btn-white btn-lg btn-block" href={`${href('/checkout')}?plan=sub`}>
        {t('sub.intro.cta', { price: money(SUB.introPrice) })}
      </Link>
      <p className="plan-foot-note">{t('sub.unlockNote')}</p>
    </div>
  );
}

export function PricingGrid({ className = '' }) {
  return (
    <div className={`pricing-grid cols-1${className ? ' ' + className : ''}`}>
      <PlanCard />
    </div>
  );
}
