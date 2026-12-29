'use client';
// Landing page
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Icon from '../Icon';
import Reveal from '../Reveal';
import { PricingGrid } from '../PricingCards';
import { useI18n } from '../I18nProvider';
import { DEMO_EMAIL, isValidEmail, normalizeEmail } from '@/lib/mock';
import { isOptedOut } from '@/lib/store';

const SOURCES = ['People Data Labs', 'Hunter.io', 'Gravatar', 'Have I Been Pwned', 'OpenSanctions', 'Brave Search'];

const INSIDE = [
  { key: 'overview', icon: 'activity' },
  { key: 'breach', icon: 'shield' },
  { key: 'footprint', icon: 'layers' },
  { key: 'career', icon: 'briefcase' },
  { key: 'mentions', icon: 'globe' },
  { key: 'social', icon: 'users' },
  { key: 'chat', icon: 'chat' }
];

export default function HomeView() {
  const { t, href } = useI18n();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [openFaq, setOpenFaq] = useState(1);
  const inputRef = useRef(null);

  const focusSearch = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 380);
  };

  // Header/footer links like /en#search land here: focus the hero input too.
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#search') {
        setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 120);
      }
    };
    onHash();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const submit = (raw) => {
    const value = normalizeEmail(raw);
    setError('');
    if (!value) {
      setError(t('home.hero.errRequired'));
      setInvalid(false);
      inputRef.current?.focus();
      return;
    }
    if (!isValidEmail(value)) {
      setError(t('home.hero.errInvalid'));
      setInvalid(true);
      inputRef.current?.focus();
      return;
    }
    setInvalid(false);
    if (isOptedOut(value)) {
      setError(t('home.hero.optedOut'));
      return;
    }
    router.push(`${href('/search')}?email=${encodeURIComponent(value)}`);
  };

  const onSubmit = (e) => { e.preventDefault(); submit(email); };

  const onChip = () => {
    setEmail(DEMO_EMAIL);
    submit(DEMO_EMAIL);
  };

  const sampleScroll = (e) => { e.preventDefault(); focusSearch(); };

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <h1>{t('home.hero.title1')} <span className="grad-text">{t('home.hero.title2')}</span></h1>
            <p className="lead">{t('home.hero.sub')}</p>
            <form className="search-form" id="search" noValidate onSubmit={onSubmit}>
              <Icon name="search" size={20} cls="search-ic" />
              <input
                ref={inputRef}
                id="hero-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder={t('home.hero.placeholder')}
                aria-label={t('home.hero.placeholder')}
                className={invalid ? 'invalid' : undefined}
                value={email}
                onChange={(e) => { setEmail(e.target.value); setInvalid(false); setError(''); }}
              />
              <button className="btn btn-grad" type="submit">{t('home.hero.btn')} <Icon name="arrowRight" size={17} /></button>
            </form>
            <div className={`search-msg${error ? ' show' : ''}`} id="hero-msg" role="alert">{error}</div>
            <div className="hero-hint">
              <span>{t('home.hero.try')}</span>
              <button type="button" className="hero-chip" onClick={onChip}>{DEMO_EMAIL}</button>
            </div>
            <div className="hero-trust">
              <span className="trust-item">{t('home.hero.trust1')}</span>
              <span className="trust-item">{t('home.hero.trust2')}</span>
              <span className="trust-item">{t('home.hero.trust3')}</span>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="report-preview">
              <div className="preview-head">
                <span className="preview-ava">SC</span>
                <div><strong>{t('home.hero.caption1')}</strong><span>{DEMO_EMAIL}</span></div>
              </div>
              <div className="preview-body">
                <div className="preview-row"><span>{t('home.hero.caption2')}</span><strong className="warn">3 {t('home.hero.caption8')}</strong></div>
                <div className="preview-row"><span>{t('home.hero.caption3')}</span><strong>9 {t('home.hero.caption9')}</strong></div>
                <div className="preview-row"><span>{t('home.hero.caption4')}</span><strong>Senior Product Designer</strong></div>
                <div className="preview-row"><span>{t('home.hero.caption5')}</span><strong className="ok">{t('home.hero.caption7')}</strong></div>
              </div>
              <div className="preview-foot">
                <div className="score-ring" style={{ '--val': 68 }}><span>6.8</span></div>
                <div><small>{t('home.hero.caption6')}</small><p>14 {t('home.hero.caption10')} · Have I Been Pwned, PDL, Hunter.io</p></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SOURCES */}
      <section className="sources-strip">
        <div className="container sources-inner">
          <p className="sources-title">{t('home.sources.title')}</p>
          {SOURCES.map(s => <span key={s} className="source-name">{s}</span>)}
        </div>
      </section>

      {/* INSIDE */}
      <section className="section" id="inside">
        <div className="container">
          <Reveal className="section-head">
            <h2 className="section-title">{t('home.inside.title')}</h2>
            <p className="section-sub">{t('home.inside.sub')}</p>
          </Reveal>
          <div className="feature-grid">
            {INSIDE.map((f, i) => (
              <Reveal as="article" key={f.key} className="feature-card" delay={(i % 3) * 60}>
                <h3>{t(`home.inside.${f.key}.title`)}</h3>
                <p>{t(`home.inside.${f.key}.desc`)}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* HOW */}
      <section className="section section-alt" id="how">
        <div className="container">
          <Reveal className="section-head">
            <h2 className="section-title">{t('home.how.title')}</h2>
            <p className="section-sub">{t('home.how.sub')}</p>
          </Reveal>
          <div className="steps-grid">
            {[1, 2, 3, 4].map(n => (
              <Reveal as="article" key={n} className="step-card" delay={(n - 1) * 70}>
                <div className="step-num">{n}</div>
                <h3>{t(`home.how.s${n}.title`)}</h3>
                <p>{t(`home.how.s${n}.desc`)}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* AUDIENCE */}
      <section className="section">
        <div className="container">
          <Reveal className="section-head">
            <h2 className="section-title">{t('home.audience.title')}</h2>
            <p className="section-sub">{t('home.audience.sub')}</p>
          </Reveal>
          <div className="aud-grid">
            <Reveal as="article" className="aud-card">
              <h3>{t('home.audience.privacy.title')}</h3>
              <p>{t('home.audience.privacy.desc')}</p>
              <a className="aud-link" href="#search" onClick={sampleScroll}>{t('home.audience.privacy.cta')} <Icon name="arrowRight" size={16} /></a>
            </Reveal>
            <Reveal as="article" className="aud-card" delay={70}>
              <h3>{t('home.audience.verify.title')}</h3>
              <p>{t('home.audience.verify.desc')}</p>
              <a className="aud-link" href="#search" onClick={sampleScroll}>{t('home.audience.verify.cta')} <Icon name="arrowRight" size={16} /></a>
            </Reveal>
            <Reveal as="article" className="aud-card" delay={140}>
              <h3>{t('home.audience.teams.title')}</h3>
              <p>{t('home.audience.teams.desc')}</p>
              <Link className="aud-link" href={`${href('/')}#pricing`}>{t('home.audience.teams.cta')} <Icon name="arrowRight" size={16} /></Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* PREVIEW */}
      <section className="section section-alt">
        <div className="container preview-block">
          <Reveal className="pv-head">
            <h2>{t('home.preview.title')}</h2>
            <p>{t('home.preview.sub')}</p>
            <ul className="pv-list">
              {['b1', 'b2', 'b3', 'b4'].map(k => (
                <li key={k}><Icon name="checkCircle" size={19} /><span>{t(`home.preview.${k}`)}</span></li>
              ))}
            </ul>
            <a className="btn btn-primary btn-lg" href="#search" onClick={sampleScroll}>{t('home.preview.cta')} <Icon name="arrowRight" size={17} /></a>
          </Reveal>
          <Reveal className="pv-visual" delay={100} aria-hidden="true">
            <div className="pv-card">
              <div className="pv-card-head">
                <strong>{t('home.hero.caption1')}</strong>
              </div>
              <div className="pv-blur">
                <div className="pv-blur-top">
                  <span className="pv-ava"></span>
                  <div style={{ flex: 1 }}>
                    <div className="pv-line w40" style={{ marginBottom: 7 }}></div>
                    <div className="pv-line w60"></div>
                  </div>
                </div>
                <div className="pv-mini"><span></span><span></span><span></span></div>
                <div className="pv-line w80"></div><div className="pv-line w50"></div><div className="pv-line w60"></div><div className="pv-line w30"></div>
              </div>
              <div className="pv-lock">
                <Link className="btn btn-primary" href={href('/report/demo')}>{t('home.preview.unlock')}</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* PRICING PREVIEW */}
      <section className="section" id="pricing">
        <div className="container">
          <Reveal className="section-head">
            <h2 className="section-title">{t('sub.heading')}</h2>
            <p className="section-sub">{t('sub.sub')}</p>
          </Reveal>
          <PricingGrid />
          <p className="plan-note">{t('sub.plan.note')}</p>
          <div className="plan-secure">{t('pricing.moneyback')}</div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section section-alt" id="faq">
        <div className="container">
          <Reveal className="section-head">
            <h2 className="section-title">{t('home.faq.title')}</h2>
            <p className="section-sub">{t('home.faq.sub')}</p>
          </Reveal>
          <div className="faq-wrap">
            {[1, 2, 3, 4, 5, 6].map(n => {
              const open = openFaq === n;
              return (
                <div key={n} className={`faq-item${open ? ' open' : ''}`}>
                  <button className="faq-q" type="button" aria-expanded={open} onClick={() => setOpenFaq(open ? null : n)}>
                    <span>{t(`home.faq.q${n}`)}</span><Icon name="chevronDown" size={20} />
                  </button>
                  <div className="faq-a"><div><p>{t(`home.faq.a${n}`)}</p></div></div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA BAND */}
      <section className="band">
        <div className="container">
          <Reveal className="band-inner">
            <h2>{t('home.band.title')}</h2>
            <p>{t('home.band.sub')}</p>
            <a className="btn btn-white btn-lg" href="#search" onClick={sampleScroll}>{t('home.band.cta')} <Icon name="arrowRight" size={17} /></a>
          </Reveal>
        </div>
      </section>
    </>
  );
}
