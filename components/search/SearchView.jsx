'use client';
// Free preliminary scan page (teaser → unlock)
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Icon from '../Icon';
import { useI18n } from '../I18nProvider';
import { useHydrated } from '@/lib/useHydrated';
import { useStore } from '@/lib/useStore';
import { peek, normalizeEmail, isValidEmail } from '@/lib/mock';
import { isOptedOut, hasUsedIntro, SUB } from '@/lib/store';
import { money } from '@/lib/format';

const SOURCE_NAMES = [
  ['pdl', 'People Data Labs'],
  ['hunter', 'Hunter.io'],
  ['gravatar', 'Gravatar'],
  ['hibp', 'Have I Been Pwned'],
  ['sanctions', 'OpenSanctions'],
  ['web', 'Brave Search']
];
const STEP_KEYS = [1, 2, 3, 4, 5, 6, 7];

export default function SearchView({ email: rawEmail }) {
  const { t, href } = useI18n();
  const hydrated = useHydrated();
  useStore();
  const email = normalizeEmail(rawEmail || '');
  const valid = !!email && isValidEmail(email);
  const optedOut = hydrated && valid && isOptedOut(email);
  const p = valid ? peek(email) : null;

  const [steps, setSteps] = useState(() => STEP_KEYS.map(() => 'pending'));
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!valid || optedOut || !p) return undefined;
    setSteps(STEP_KEYS.map(() => 'pending'));
    setRevealed(false);
    const timers = [];
    let cancelled = false;
    const setStep = (idx, value) => {
      if (cancelled) return;
      setSteps(prev => { const next = prev.slice(); next[idx] = value; return next; });
    };

    let delay = 250;
    STEP_KEYS.forEach((n, idx) => {
      timers.push(setTimeout(() => setStep(idx, 'active'), delay));
      delay += 340 + (idx % 3) * 70;
      timers.push(setTimeout(() => setStep(idx, 'done'), delay));
      delay += 90;
    });
    timers.push(setTimeout(() => { if (!cancelled) setRevealed(true); }, delay + 180));

    return () => { cancelled = true; timers.forEach(clearTimeout); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email, valid, optedOut]);

  if (!valid) {
    return (
      <section className="teaser-section">
        <div className="container">
          <div className="empty-state">
            <div className="empty-ic"><Icon name="mail" size={34} /></div>
            <h1>{t('search.missingTitle')}</h1>
            <p>{t('search.missingDesc')}</p>
            <Link className="btn btn-primary btn-lg" href={`${href('/')}#search`}><Icon name="search" size={18} /> {t('nav.cta')}</Link>
          </div>
        </div>
      </section>
    );
  }

  if (optedOut) {
    return (
      <section className="teaser-section">
        <div className="container">
          <div className="empty-state">
            <div className="empty-ic" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}><Icon name="shieldCheck" size={34} /></div>
            <h1>{t('search.optedTitle')}</h1>
            <p>{t('search.optedDesc')}</p>
            <Link className="btn btn-primary btn-lg" href={`${href('/')}#search`}>{t('search.another')}</Link>
          </div>
        </div>
      </section>
    );
  }

  const resultFor = (n) => {
    switch (n) {
      case 1: return 'valid';
      case 2: return 'clear';
      case 3: return `${p.confidence}%`;
      case 4: return p.companyName ? p.companyName : 'personal';
      case 5: return `${p.counts.breaches}`;
      case 6: return '0';
      default: return `${p.counts.mentions}`;
    }
  };

  const checkoutHref = `${href('/checkout')}?plan=sub&email=${encodeURIComponent(email)}`;
  // First week at $9.99 is available once per account; afterwards it's $29.99/month.
  const introAvailable = hydrated ? !hasUsedIntro(email) : true;
  const price = introAvailable ? SUB.introPrice : SUB.monthlyPrice;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1>{t('search.title', { email })}</h1>
        </div>
      </section>
      <section className="teaser-section">
        <div className="container">
          <div className="teaser-grid">
            <div className="scan-card">
              <div className="scan-card-head">
                <span className="email-badge"><Icon name="mail" size={22} /></span>
                <div><strong>{email}</strong><small>{t('search.scanning')}</small></div>
              </div>
              <ul className="check-list" id="check-list">
                {STEP_KEYS.map((n, idx) => {
                  const st = steps[idx];
                  return (
                    <li key={n} className={`check-item${st === 'active' ? ' active' : st === 'done' ? ' done' : ''}`} data-step={n}>
                      <span className="check-icon">
                        {st === 'done' ? <Icon name="check" size={14} /> : st === 'active' ? <span className="mini-spin"></span> : <span className="dot"></span>}
                      </span>
                      <span className="check-label">{t(`search.step${n}`)}</span>
                      <span className="check-result">{st === 'done' ? resultFor(n) : ''}</span>
                    </li>
                  );
                })}
              </ul>

              <div className={`teaser-reveal${revealed ? '' : ' hidden'}`} id="teaser-reveal">
                <div className="found-banner">
                  <Icon name="checkCircle" size={20} /> <span>{t('search.found', { n: p.counts.categories, m: p.counts.sources })}</span>
                </div>
                <div className="stat-tiles">
                  <div className="stat-tile"><strong>{p.counts.breaches}</strong><span>{t('report.quick.breaches')}</span></div>
                  <div className="stat-tile"><strong>{p.counts.platforms}</strong><span>{t('report.quick.platforms')}</span></div>
                  <div className="stat-tile"><strong>{p.counts.mentions}</strong><span>{t('report.quick.mentions')}</span></div>
                  <div className="stat-tile"><strong>{p.counts.sources}</strong><span>{t('home.hero.caption10')}</span></div>
                </div>
                <div className="masked-list">
                  <div className="masked-row">
                    <Icon name="user" size={18} />
                    <span className="blur-text">{p.firstName[0]}•••• {p.lastName[0]}••• · {p.companyName || 'Self-employed'}</span>
                    <span className="pill pill-muted"><Icon name="lock" size={11} /> {p.confidence}%</span>
                  </div>
                  <div className="masked-row">
                    <Icon name="shield" size={18} />
                    <span className="blur-text">{p.flagged.breaches.map(b => b.name).join(', ') || 'No breaches'}</span>
                    <span className="pill pill-warn">{p.counts.breaches} {t('report.quick.breaches').toLowerCase()}</span>
                  </div>
                  <div className="masked-row">
                    <Icon name="layers" size={18} />
                    <span className="blur-text">{p.flagged.platforms.join(', ')}</span>
                    <span className="pill pill-info">{p.counts.platforms} {t('report.quick.platforms').toLowerCase()}</span>
                  </div>
                  <div className="masked-row">
                    <Icon name="globe" size={18} />
                    <span className="blur-text">{p.counts.mentions} mentions · {p.counts.adverse} adverse</span>
                    <span className={`pill ${p.counts.adverse ? 'pill-danger' : 'pill-ok'}`}>
                      {p.counts.adverse ? t('report.quick.review') : t('report.quick.clear')}
                    </span>
                  </div>
                </div>
                <div className="source-chips">
                  {SOURCE_NAMES.map(([key, name]) => {
                    const ok = p.sources.find(s => s.key === key)?.ok;
                    return (
                      <span key={key} className={`source-chip${ok ? '' : ' pending'}`}>
                        <Icon name={ok ? 'check' : 'clock'} size={12} /> {name}
                      </span>
                    );
                  })}
                </div>
                <p className="r-muted" style={{ marginTop: 16, fontSize: 12.5 }}>{t('search.teaserNote')}</p>
              </div>
            </div>

            <aside className="unlock-card">
              <h3>{t('search.lockedTitle')}</h3>
              <p>{t('search.lockedDesc')}</p>
              <div className="unlock-price">
                <strong>{money(price)}</strong>
                <span className="unlock-period">{introAvailable ? t('sub.intro.label') : `/${t('common.month')}`}</span>
              </div>
              {introAvailable && (
                <span className="plan-period" style={{ color: '#9aa7c4' }}>{t('sub.intro.then', { price: money(SUB.monthlyPrice) })}</span>
              )}
              <ul className="unlock-features">
                {(introAvailable ? [1, 2, 3, 4] : [3, 4]).map(n => (
                  <li key={n}><Icon name="checkCircle" size={17} /><span>{t(`sub.intro.f${n}`)}</span></li>
                ))}
              </ul>
              <Link className="btn btn-grad btn-lg btn-block" href={checkoutHref}>
                {introAvailable
                  ? t('sub.intro.cta', { price: money(SUB.introPrice) })
                  : t('sub.locked.ctaMonthly', { price: money(SUB.monthlyPrice) })}
              </Link>
              <div className="unlock-foot">{t(introAvailable ? 'sub.unlockNote' : 'sub.checkout.monthlyNote')}</div>
              <div style={{ textAlign: 'center', marginTop: 14 }}>
                <Link href={href('/pricing')} style={{ color: '#c7d2fe', fontSize: 13.5, fontWeight: 600 }}>
                  {t('sub.pricingLink')}
                </Link>
              </div>
            </aside>
          </div>
          <Link className="teaser-sample" href={href('/report/demo')}>{t('search.seeSample')} <Icon name="arrowRight" size={14} /></Link>
          <div className="teaser-note">
            <Link href={`${href('/')}#search`}><Icon name="chevronLeft" size={13} /> {t('search.another')}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
