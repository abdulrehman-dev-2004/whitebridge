'use client';
// Checkout page (demo payment → grants credits → starts scan)
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '../Icon';
import { useI18n } from '../I18nProvider';
import { useToast } from '../ToastProvider';
import { isValidEmail, normalizeEmail } from '@/lib/mock';
import { SUB, PROMOS, ensureUserForCheckout, startSubscription, hasUsedIntro, isOptedOut } from '@/lib/store';
import { useHydrated } from '@/lib/useHydrated';
import { useStore } from '@/lib/useStore';
import { money } from '@/lib/format';

const EMPTY_ERRORS = { email: false, name: false, num: false, exp: false, cvc: false };
const onlyDigits = (v, max) => String(v || '').replace(/\D/g, '').slice(0, max);
const formatCard = (v) => onlyDigits(v, 16).replace(/(.{4})/g, '$1 ').trim();
const formatExp = (v) => {
  const d = onlyDigits(v, 4);
  return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d;
};

export default function CheckoutView({ emailParam, nextParam }) {
  const { t, href } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const hydrated = useHydrated();
  useStore();

  const [email, setEmail] = useState(() => normalizeEmail(emailParam || ''));
  const cleanInput = normalizeEmail(email);
  // First week ($9.99) is available once per account; after that the plan is $29.99/month.
  const introAvailable = hydrated && isValidEmail(cleanInput) ? !hasUsedIntro(cleanInput) : true;
  const subtotal = introAvailable ? SUB.introPrice : SUB.monthlyPrice;
  const safeNext = typeof nextParam === 'string' && nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '';
  const [method, setMethod] = useState('card');
  const [card, setCard] = useState({ name: '', num: '', exp: '', cvc: '' });
  const [errors, setErrors] = useState(EMPTY_ERRORS);
  const [promoInput, setPromoInput] = useState('');
  const [promo, setPromo] = useState({ rate: 0, code: '' });
  const [promoMsg, setPromoMsg] = useState(null);
  const [paying, setPaying] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const total = Math.max(0, subtotal * (1 - promo.rate));

  const setCardField = (key, value) => {
    setCard(prev => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: false }));
  };

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (PROMOS[code] != null) {
      const rate = PROMOS[code];
      setPromo({ rate, code });
      setPromoMsg({
        type: 'ok',
        text: code === 'SAVE30' ? t('checkout.promoOk') : `${t('checkout.promo')}: ${code} (−${Math.round(rate * 100)}%)`
      });
    } else {
      setPromo({ rate: 0, code: '' });
      setPromoMsg({ type: 'err', text: t('checkout.promoBad') });
    }
  };

  const validate = () => {
    const next = { ...EMPTY_ERRORS };
    if (!isValidEmail(email.trim())) next.email = true;
    if (method === 'card') {
      if (card.name.trim().length < 2) next.name = true;
      if (onlyDigits(card.num, 20).length !== 16) next.num = true;
      const ed = onlyDigits(card.exp, 8);
      let expOk = ed.length === 4;
      if (expOk) { const mm = Number(ed.slice(0, 2)); expOk = mm >= 1 && mm <= 12; }
      if (!expOk) next.exp = true;
      if (!/^\d{3,4}$/.test(card.cvc)) next.cvc = true;
    }
    setErrors(next);
    if (Object.values(next).some(Boolean)) {
      const firstKey = Object.keys(next).find(k => next[k]);
      const id = { email: 'co-email', name: 'cc-name', num: 'cc-num', exp: 'cc-exp', cvc: 'cc-cvc' }[firstKey];
      const el = id && document.getElementById(id);
      if (el) el.focus();
      return false;
    }
    return true;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (paying) return;
    if (!validate()) return;
    const cleanEmail = normalizeEmail(email);
    if (isOptedOut(cleanEmail)) {
      toast(t('home.hero.optedOut'), 'err');
      return;
    }
    setPaying(true);
    timerRef.current = setTimeout(() => {
      const amount = Number(total.toFixed(2));
      ensureUserForCheckout(cleanEmail);
      startSubscription(cleanEmail, {
        promo: promo.code,
        amount,
        discount: Number((subtotal * promo.rate).toFixed(2))
      });
      toast(t('sub.paySuccess'), 'ok');
      if (safeNext) router.push(safeNext);
      else router.push(`${href('/scan')}?email=${encodeURIComponent(cleanEmail)}`);
    }, 1400);
  };

  const payTabs = [
    { id: 'card', icon: 'creditCard', label: t('checkout.card') },
    { id: 'paypal', label: t('checkout.paypal') },
    { id: 'crypto', label: t('checkout.crypto') }
  ];

  const termsHtml = t('checkout.terms', {
    terms: `<a href="${href('/legal/terms')}" target="_blank" rel="noopener noreferrer">${t('footer.terms')}</a>`,
    privacy: `<a href="${href('/legal/privacy')}" target="_blank" rel="noopener noreferrer">${t('footer.privacy')}</a>`
  });

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1>{t('checkout.title')}</h1>
          <p className="page-sub">{t('checkout.sub')}</p>
        </div>
      </section>
      <section className="checkout-section">
        <div className="container">
          <div className="demo-banner"><Icon name="info" size={18} /><span>{t('checkout.demoNote')}</span></div>
          <form id="checkout-form" noValidate onSubmit={onSubmit}>
            <div className="checkout-grid">
              <div>
                <div className="panel">
                  <div className="panel-title"><span className="step-dot">1</span>{t('checkout.contact')}</div>
                  <div className="field">
                    <label htmlFor="co-email">{t('checkout.contact')}</label>
                    <input
                      className={`input${errors.email ? ' invalid' : ''}`}
                      id="co-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      placeholder="name@company.com"
                      onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors(prev => ({ ...prev, email: false })); }}
                    />
                    <span className="hint">{t('checkout.contactHint')}</span>
                    <span className={`field-err${errors.email ? ' show' : ''}`} id="err-email">{t('home.hero.errInvalid')}</span>
                  </div>
                </div>

                <div className="panel">
                  <div className="panel-title"><span className="step-dot">2</span>{t('checkout.payment')}</div>
                  <div className="pay-tabs" role="tablist">
                    {payTabs.map(tab => (
                      <button
                        key={tab.id}
                        type="button"
                        className={`pay-tab${method === tab.id ? ' active' : ''}`}
                        data-pay={tab.id}
                        role="tab"
                        aria-selected={method === tab.id}
                        onClick={() => setMethod(tab.id)}
                      >
                        {tab.icon && <Icon name={tab.icon} size={17} />} {tab.label}
                      </button>
                    ))}
                  </div>

                  <div id="pay-card" className={method !== 'card' ? 'hidden' : undefined}>
                    <div className="field">
                      <label htmlFor="cc-name">{t('checkout.cardName')}</label>
                      <input
                        className={`input${errors.name ? ' invalid' : ''}`}
                        id="cc-name"
                        autoComplete="cc-name"
                        placeholder={t('checkout.cardNamePh')}
                        value={card.name}
                        onChange={(e) => setCardField('name', e.target.value)}
                      />
                      <span className={`field-err${errors.name ? ' show' : ''}`} id="err-name">{t('checkout.errName')}</span>
                    </div>
                    <div className="field">
                      <label htmlFor="cc-num">{t('checkout.cardNumber')}</label>
                      <input
                        className={`input${errors.num ? ' invalid' : ''}`}
                        id="cc-num"
                        inputMode="numeric"
                        autoComplete="cc-number"
                        placeholder="4242 4242 4242 4242"
                        maxLength={19}
                        value={card.num}
                        onChange={(e) => setCardField('num', formatCard(e.target.value))}
                      />
                      <span className={`field-err${errors.num ? ' show' : ''}`} id="err-num">{t('checkout.errCard')}</span>
                    </div>
                    <div className="card-row" style={{ marginTop: 16 }}>
                      <div className="field">
                        <label htmlFor="cc-exp">{t('checkout.expiry')}</label>
                        <input
                          className={`input${errors.exp ? ' invalid' : ''}`}
                          id="cc-exp"
                          inputMode="numeric"
                          autoComplete="cc-exp"
                          placeholder="12 / 28"
                          maxLength={7}
                          value={card.exp}
                          onChange={(e) => setCardField('exp', formatExp(e.target.value))}
                        />
                        <span className={`field-err${errors.exp ? ' show' : ''}`} id="err-exp">{t('checkout.errExpiry')}</span>
                      </div>
                      <div className="field">
                        <label htmlFor="cc-cvc">{t('checkout.cvc')}</label>
                        <input
                          className={`input${errors.cvc ? ' invalid' : ''}`}
                          id="cc-cvc"
                          inputMode="numeric"
                          autoComplete="cc-csc"
                          placeholder="123"
                          maxLength={4}
                          value={card.cvc}
                          onChange={(e) => setCardField('cvc', onlyDigits(e.target.value, 4))}
                        />
                        <span className={`field-err${errors.cvc ? ' show' : ''}`} id="err-cvc">{t('checkout.errCvc')}</span>
                      </div>
                    </div>
                  </div>
                  <div id="pay-paypal" className={`pay-alt${method !== 'paypal' ? ' hidden' : ''}`}>{t('checkout.paypalNote')}</div>
                  <div id="pay-crypto" className={`pay-alt${method !== 'crypto' ? ' hidden' : ''}`}>{t('checkout.cryptoNote')}</div>
                  <p className="terms-note" dangerouslySetInnerHTML={{ __html: termsHtml }} />
                </div>
              </div>

              <aside className="panel summary-card">
                <div className="panel-title">{t('checkout.summary')}</div>
                <div className="summary-plan">
                  <div><strong>{t('sub.plan.name')}</strong><small>{t('sub.plan.desc')}</small></div>
                </div>
                <div className="summary-row"><span>{t(introAvailable ? 'sub.introName' : 'sub.monthlyName')}</span><strong>{money(subtotal)}</strong></div>
                {introAvailable && (
                  <div className="summary-row">
                    <span>{t('sub.nextPayment')}</span>
                    <strong style={{ fontWeight: 500, fontSize: 12.5, color: 'var(--muted-2)' }}>{t('sub.intro.then', { price: money(SUB.monthlyPrice) })}</strong>
                  </div>
                )}
                <div className="promo-row">
                  <input
                    className="input"
                    id="promo-input"
                    placeholder={t('checkout.promoPh')}
                    aria-label={t('checkout.promo')}
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                  />
                  <button className="btn btn-outline" type="button" id="promo-apply" onClick={applyPromo}>{t('checkout.promoApply')}</button>
                </div>
                <div className={`promo-msg${promoMsg ? ` show ${promoMsg.type}` : ''}`} id="promo-msg">{promoMsg?.text || ''}</div>
                <div className="summary-row discount" id="row-discount" style={{ display: promo.rate > 0 ? 'flex' : 'none' }}>
                  <span>{t('checkout.discount')}</span><strong id="val-discount">−{money(subtotal * promo.rate)}</strong>
                </div>
                <div className="summary-row">
                  <span>{t('checkout.tax')}</span>
                  <strong style={{ fontWeight: 500, fontSize: 12.5, color: 'var(--muted-2)' }}>{t('checkout.taxAtCheckout')}</strong>
                </div>
                <div className="summary-total"><span>{t('checkout.total')}</span><strong id="val-total">{money(total)}</strong></div>
                <p className="sub-note" id="sub-note">
                  {t(introAvailable ? 'sub.checkout.introNote' : 'sub.checkout.monthlyNote')}
                </p>
                <button className="btn btn-grad btn-lg btn-block" type="submit" id="pay-btn" disabled={paying} style={{ marginTop: 18 }}>
                  {paying ? (
                    <><span className="spinner"></span> <span>{t('checkout.processing')}</span></>
                  ) : (
                    <span id="pay-btn-label">{t('sub.pay', { amount: money(total) })}</span>
                  )}
                </button>
                <div className="secure-row">
                  <span>{t('checkout.secure')}</span>
                  <span>{t('checkout.moneyback')}</span>
                </div>
              </aside>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
