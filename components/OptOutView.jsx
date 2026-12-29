'use client';
// Opt-out & data removal request page
import { useRef, useState } from 'react';
import Icon from './Icon';
import { useI18n } from './I18nProvider';
import { isValidEmail, normalizeEmail } from '@/lib/mock';
import { addOptOut, getOptOut } from '@/lib/store';

export default function OptOutView() {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState('');
  const [consent, setConsent] = useState(false);
  const [emailErr, setEmailErr] = useState(false);
  const [consentErr, setConsentErr] = useState(false);
  const [success, setSuccess] = useState(null); // { text }
  const emailRef = useRef(null);
  const successRef = useRef(null);

  const onSubmit = (e) => {
    e.preventDefault();
    const clean = normalizeEmail(email);
    const badEmail = !isValidEmail(clean);
    const badConsent = !consent;
    setEmailErr(badEmail);
    setConsentErr(badConsent);
    if (badEmail || badConsent) return;

    const existing = getOptOut(clean);
    const res = existing ? { existing: true, ref: existing.ref } : addOptOut(clean, reason.trim());
    setSuccess({
      text: res.existing ? t('optout.already', { ref: res.ref }) : t('optout.successDesc', { email: clean, ref: res.ref })
    });
    setTimeout(() => successRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
  };

  const reset = () => {
    setEmail('');
    setReason('');
    setConsent(false);
    setEmailErr(false);
    setConsentErr(false);
    setSuccess(null);
    setTimeout(() => emailRef.current?.focus(), 30);
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1>{t('optout.title')}</h1>
          <p className="page-sub">{t('optout.sub')}</p>
        </div>
      </section>
      <section className="opt-section">
        <div className="container">
          <div className="opt-grid">
            <div className="panel">
              <div id="opt-form-wrap" className={success ? 'hidden' : undefined}>
                <div className="panel-title"><Icon name="trash" size={18} /> {t('optout.formTitle')}</div>
                <form id="opt-form" noValidate onSubmit={onSubmit}>
                  <div className="field">
                    <label htmlFor="opt-email">{t('optout.email')}</label>
                    <input
                      ref={emailRef}
                      className={`input${emailErr ? ' invalid' : ''}`}
                      id="opt-email"
                      type="email"
                      autoComplete="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setEmailErr(false); }}
                    />
                    <span className={`field-err${emailErr ? ' show' : ''}`} id="opt-email-err">{t('home.hero.errInvalid')}</span>
                  </div>
                  <div className="field">
                    <label htmlFor="opt-reason">{t('optout.reason')}</label>
                    <textarea
                      className="input"
                      id="opt-reason"
                      placeholder={t('optout.reasonPh')}
                      maxLength={500}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                    ></textarea>
                  </div>
                  <label className="check-field">
                    <input
                      type="checkbox"
                      id="opt-consent"
                      checked={consent}
                      onChange={(e) => { setConsent(e.target.checked); if (e.target.checked) setConsentErr(false); }}
                    />
                    <span>{t('optout.consent')}</span>
                  </label>
                  <span className={`field-err${consentErr ? ' show' : ''}`} id="opt-consent-err" style={{ marginTop: 6 }}>{t('optout.consentErr')}</span>
                  <button className="btn btn-primary btn-lg btn-block" type="submit" style={{ marginTop: 20 }}><Icon name="trash" size={17} /> {t('optout.submit')}</button>
                </form>
              </div>
              <div ref={successRef} id="opt-success" className={`success-box${success ? '' : ' hidden'}`}>
                <div className="success-ic"><Icon name="checkCircle" size={32} /></div>
                <h3>{t('optout.successTitle')}</h3>
                <p id="opt-success-text">{success?.text || ''}</p>
                <button className="btn btn-outline" type="button" id="opt-again" style={{ marginTop: 20 }} onClick={reset}>{t('optout.another')}</button>
              </div>
            </div>
            <div>
              <div className="panel">
                <div className="panel-title"><Icon name="shieldCheck" size={18} /> {t('optout.rightsTitle')}</div>
                <ul className="rights-list">
                  {[1, 2, 3, 4].map(n => (
                    <li key={n} className="rights-item"><span className="num">{n}</span><span>{t(`optout.r${n}`)}</span></li>
                  ))}
                </ul>
              </div>
              <div className="panel">
                <div className="panel-title"><Icon name="clock" size={18} /> {t('optout.stepsTitle')}</div>
                <ul className="rights-list">
                  {[1, 2, 3].map(n => (
                    <li key={n} className="rights-item"><span className="num"><Icon name="check" size={13} /></span><span>{t(`optout.st${n}`)}</span></li>
                  ))}
                </ul>
                <p className="r-muted" style={{ fontSize: 13, marginTop: 16 }}>{t('optout.footNote')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
