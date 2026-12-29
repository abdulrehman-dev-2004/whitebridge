'use client';
// Account dashboard: subscription, reports list, billing history
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from './Icon';
import { useI18n } from './I18nProvider';
import { useToast } from './ToastProvider';
import { useHydrated } from '@/lib/useHydrated';
import { useStore } from '@/lib/useStore';
import {
  getUser, getReports, getOrders, signOut,
  getSubscription, cancelSubscription, resumeSubscription, hasUsedIntro, SUB
} from '@/lib/store';
import { money } from '@/lib/format';

export default function AccountView() {
  const { t, href, fmtDate } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const hydrated = useHydrated();
  useStore();
  const [confirming, setConfirming] = useState(false);

  // localStorage-backed: only render after hydration.
  if (!hydrated) return <section className="acct-section" aria-busy="true" />;

  const user = getUser();
  if (!user) {
    return (
      <section className="teaser-section">
        <div className="container">
          <div className="empty-state">
            <div className="empty-ic"><Icon name="user" size={34} /></div>
            <h1>{t('account.title')}</h1>
            <p>{t('account.loginRequired')}</p>
            <Link className="btn btn-primary btn-lg" href={href('/login')}><Icon name="key" size={18} /> {t('account.signIn')}</Link>
          </div>
        </div>
      </section>
    );
  }

  const reports = getReports(user.email);
  const orders = getOrders(user.email);
  const now = Date.now();
  const sub = getSubscription(user.email);
  const subActive = !!(sub && sub.active);
  const inPeriod = !!(sub && sub.periodEnd > now);
  const cancelled = !!(sub && sub.status === 'cancelled');
  const usedIntro = hasUsedIntro(user.email);
  const statusKey = !sub ? 'sub.status.none'
    : cancelled ? 'sub.status.cancelled'
      : sub.phase === 'intro' ? 'sub.status.intro' : 'sub.status.monthly';
  const planLine = subActive
    ? t('sub.renews', { date: fmtDate(sub.periodEnd), amount: money(sub.nextAmount) })
    : inPeriod ? t('sub.endsOn', { date: fmtDate(sub.periodEnd) })
      : t('sub.unlockNote');

  const handleSignOut = () => {
    signOut();
    toast(t('account.signedOut'));
    router.push(href('/'));
  };

  const confirmCancel = () => {
    cancelSubscription(user.email);
    setConfirming(false);
    toast(t('sub.cancelledToast'));
  };

  const resume = () => {
    resumeSubscription(user.email);
    toast(t('sub.resumedToast'), 'ok');
  };

  const orderLabel = (o) => {
    if (o.kind === 'intro') return t('sub.introName');
    if (o.kind === 'monthly' || o.kind === 'conversion') return t('sub.monthlyName');
    if (o.kind === 'renewal') return t('sub.renewalName');
    return o.planName || o.plan;
  };

  const startHref = `${href('/checkout')}?plan=sub&email=${encodeURIComponent(user.email)}`;
  const startLabel = usedIntro
    ? t('sub.locked.ctaMonthly', { price: money(SUB.monthlyPrice) })
    : t('sub.intro.cta', { price: money(SUB.introPrice) });

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="acct-head" style={{ marginBottom: 0 }}>
            <div>
              <h1>{t('account.hi', { name: user.name || user.email })}</h1>
              <p>{user.email} · {t('account.sub')}</p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-outline" id="acct-signout" onClick={handleSignOut}><Icon name="logOut" size={16} /> {t('nav.signout')}</button>
              <Link className="btn btn-primary" href={`${href('/')}#search`}><Icon name="search" size={16} /> {t('account.newScan')}</Link>
            </div>
          </div>
        </div>
      </section>
      <section className="acct-section">
        <div className="container">
          <div className="acct-stats">
            <div className="acct-stat">
              <span className="feature-icon"><Icon name="zap" size={21} /></span>
              <div>
                <small>{t('sub.col.plan')}</small>
                <strong>{t(statusKey)}</strong>
                <span className="sub">{planLine}</span>
              </div>
            </div>
            <div className="acct-stat">
              <span className="feature-icon"><Icon name="creditCard" size={21} /></span>
              <div>
                <small>{t('sub.nextPayment')}</small>
                <strong>{subActive ? fmtDate(sub.periodEnd) : '—'}</strong>
                <span className="sub">{subActive ? money(sub.nextAmount) : t('sub.noRenewal')}</span>
              </div>
            </div>
            <div className="acct-stat">
              <span className="feature-icon"><Icon name="calendar" size={21} /></span>
              <div><small>{t('account.memberSince')}</small><strong>{fmtDate(user.createdAt)}</strong><span className="sub">{user.email}</span></div>
            </div>
          </div>

          <div className="panel" style={{ marginBottom: 20 }} id="subscription">
            <div className="panel-title"><Icon name="creditCard" size={18} /> {t('sub.panelTitle')}</div>
            {inPeriod ? (
              <div className="sub-current">
                <div>
                  <strong>{sub.phase === 'intro' ? t('sub.introName') : t('sub.monthlyName')}</strong>
                  <p className="r-muted">{planLine}</p>
                </div>
                {subActive && !confirming && (
                  <button type="button" className="btn btn-outline" id="sub-cancel" onClick={() => setConfirming(true)}>{t('sub.cancel')}</button>
                )}
                {subActive && confirming && (
                  <div className="sub-confirm" role="alertdialog" aria-labelledby="sub-cancel-title">
                    <strong id="sub-cancel-title">{t('sub.cancelTitle')}</strong>
                    <p className="r-muted">{t('sub.cancelDesc', { date: fmtDate(sub.periodEnd) })}</p>
                    <div className="sub-confirm-actions">
                      <button type="button" className="btn btn-outline" id="sub-cancel-keep" onClick={() => setConfirming(false)}>{t('sub.cancelKeep')}</button>
                      <button type="button" className="btn btn-danger" id="sub-cancel-confirm" onClick={confirmCancel}>{t('sub.cancelConfirm')}</button>
                    </div>
                  </div>
                )}
                {!subActive && (
                  <button type="button" className="btn btn-primary" id="sub-resume" onClick={resume}>{t('sub.resume')}</button>
                )}
              </div>
            ) : (
              <div className="sub-current">
                <div>
                  <strong>{usedIntro ? t('sub.monthlyName') : t('sub.introName')}</strong>
                  <p className="r-muted">{usedIntro ? t('sub.monthlyDesc') : t('sub.introDesc')}</p>
                </div>
                <Link className="btn btn-primary" id="sub-start" href={startHref}>{startLabel}</Link>
              </div>
            )}
          </div>

          <div className="panel" style={{ marginBottom: 20 }}>
            <div className="panel-title"><Icon name="fileText" size={18} /> {t('account.reports')}</div>
            {reports.length ? (
              <>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>{t('account.col.email')}</th>
                        <th>{t('account.col.created')}</th>
                        <th>{t('account.col.expires')}</th>
                        <th>{t('account.col.status')}</th>
                        <th>{t('account.col.action')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reports.map(r => {
                        const daysLeft = Math.max(0, Math.ceil((r.expiresAt - now) / 86400000));
                        const active = r.expiresAt > now;
                        return (
                          <tr key={r.id}>
                            <td><strong>{r.email}</strong></td>
                            <td>{fmtDate(r.createdAt)}</td>
                            <td>{fmtDate(r.expiresAt)}</td>
                            <td>
                              <span className={`pill ${active ? 'pill-ok' : 'pill-muted'}`}>{t(active ? 'account.active' : 'account.expired')}</span>
                              {active && <span className="r-muted" style={{ fontSize: 12 }}> · {daysLeft <= 1 ? t('account.lastDay') : t('account.daysLeft', { n: daysLeft })}</span>}
                            </td>
                            <td>{active ? <Link className="link-arrow" href={href(`/report/${r.id}`)}>{t('account.open')} <Icon name="arrowRight" size={14} /></Link> : '—'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="r-muted" style={{ fontSize: 12.5, marginTop: 12 }}>{t('account.reportsNote')}</p>
              </>
            ) : (
              <div className="empty-mini">
                <p style={{ marginBottom: 14 }}>{t('account.empty')}</p>
                <Link className="btn btn-primary" href={`${href('/')}#search`}><Icon name="search" size={16} /> {t('account.emptyCta')}</Link>
              </div>
            )}
          </div>

          <div className="panel">
            <div className="panel-title"><Icon name="creditCard" size={18} /> {t('account.billing')}</div>
            {orders.length ? (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr><th>{t('account.col.date')}</th><th>{t('account.col.item')}</th><th>{t('account.col.amount')}</th><th>{t('account.col.receipt')}</th></tr>
                  </thead>
                  <tbody>
                    {orders.map(o => (
                      <tr key={o.id}>
                        <td>{fmtDate(o.createdAt)}</td>
                        <td>
                          <strong>{orderLabel(o)}</strong>
                          {o.promo && <> <span className="tag">{o.promo}</span></>}
                          {o.automatic && <> <span className="tag">{t('sub.autoTag')}</span></>}
                        </td>
                        <td>{money(o.amount)}</td>
                        <td><span className="pill pill-ok"><Icon name="check" size={11} /> {t('account.paid')}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-mini">{t('account.billingEmpty')}</div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
