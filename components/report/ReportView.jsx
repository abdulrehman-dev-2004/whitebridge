'use client';
// Report dashboard: 7 sections, citations, AI chat, PDF (print) export
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Icon from '../Icon';
import { useI18n } from '../I18nProvider';
import { useToast } from '../ToastProvider';
import { useHydrated } from '@/lib/useHydrated';
import { useStore } from '@/lib/useStore';
import { demoReport, chatAnswer, initialsOf } from '@/lib/mock';
import { getReport, getUser, getSubscription, hasUsedIntro, SUB } from '@/lib/store';
import { logoOf, money } from '@/lib/format';

const SECTIONS = [
  { id: 'overview', icon: 'activity', key: 'report.sec.overview' },
  { id: 'breach', icon: 'shield', key: 'report.sec.breach' },
  { id: 'footprint', icon: 'layers', key: 'report.sec.footprint' },
  { id: 'career', icon: 'briefcase', key: 'report.sec.career' },
  { id: 'mentions', icon: 'globe', key: 'report.sec.mentions' },
  { id: 'social', icon: 'users', key: 'report.sec.social' },
  { id: 'chat', icon: 'chat', key: 'report.sec.chat' }
];

const SEC_ID = (id) => `sec-${id}`;

export default function ReportView({ id }) {
  const { t, href, fmtDate, fmtNumber } = useI18n();
  const toast = useToast();
  const hydrated = useHydrated();
  useStore();

  const isDemo = id === 'demo';
  const [active, setActive] = useState('overview');
  const [messages, setMessages] = useState(() => [{ who: 'ai', text: t('report.chat.greet') }]);
  const [typing, setTyping] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [payOpen, setPayOpen] = useState(false);
  const chatLogRef = useRef(null);
  const chatTimersRef = useRef([]);
  const reportRef = useRef(null);

  const hasData = hydrated && (isDemo || !!getReport(id));

  // Close the paywall dialog with Escape
  useEffect(() => {
    if (!payOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setPayOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [payOpen]);

  // Scroll spy for the section nav
  useEffect(() => {
    if (!hasData) return undefined;
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const spy = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    SECTIONS.forEach(sec => {
      const el = document.getElementById(SEC_ID(sec.id));
      if (el) spy.observe(el);
    });
    return () => spy.disconnect();
  }, [hasData]);

  // Auto-scroll chat to the latest message
  useEffect(() => {
    const el = chatLogRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing]);

  // Clear pending chat timers on unmount
  useEffect(() => () => { chatTimersRef.current.forEach(clearTimeout); }, []);

  /* ---------- Loading (SSR / pre-hydration) ---------- */
  if (!hydrated) {
    return <section className="report-body" aria-busy="true" />;
  }

  let data = null;
  let rec = null;
  if (isDemo) {
    data = { ...demoReport(), id: 'demo' };
  } else {
    rec = getReport(id);
    if (rec) data = { ...rec.data, id: rec.id };
  }

  if (!data) {
    return (
      <section className="teaser-section">
        <div className="container">
          <div className="empty-state">
            <div className="empty-ic"><Icon name="fileText" size={34} /></div>
            <h1>{t('report.notFound.title')}</h1>
            <p>{t('report.notFound.desc')}</p>
            <Link className="btn btn-primary btn-lg" href={`${href('/')}#search`}><Icon name="search" size={18} /> {t('report.notFound.cta')}</Link>
          </div>
        </div>
      </section>
    );
  }

  const r = data;
  const p = r.person;
  const now = Date.now();
  const createdAt = isDemo ? now : (rec ? rec.createdAt : now);
  const expiresAt = isDemo ? now + 30 * 86400000 : (rec ? rec.expiresAt : now + 30 * 86400000);
  const daysLeft = Math.max(0, Math.ceil((expiresAt - now) / 86400000));
  reportRef.current = r;

  // Downloading the report/platform requires an active subscription:
  // $9.99 first week, then $29.99/month until cancelled.
  const sessionUser = getUser();
  const subEmail = (rec && rec.userEmail) || (sessionUser && sessionUser.email) || '';
  const sub = subEmail ? getSubscription(subEmail) : null;
  // A cancelled subscription keeps access until the end of the paid period.
  const hasAccess = !!(sub && sub.periodEnd > now);
  const introAvailable = subEmail ? !hasUsedIntro(subEmail) : true;
  const paywallHref = `${href('/checkout')}?plan=sub${subEmail ? `&email=${encodeURIComponent(subEmail)}` : ''}&next=${encodeURIComponent(`${href('/report')}/${id}`)}`;
  const handleDownload = () => {
    if (hasAccess) { window.print(); return; }
    setPayOpen(true);
  };

  const cite = (n) => <span className="cite"><Icon name="link" size={11} /> {n}</span>;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast(t('report.linkCopied'), 'ok');
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = window.location.href;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast(t('report.linkCopied'), 'ok'); } catch (err) { /* ignore */ }
      ta.remove();
    }
  };

  const goSection = (secId) => {
    const el = document.getElementById(SEC_ID(secId));
    if (!el) return;
    setActive(SEC_ID(secId));
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const ask = (raw) => {
    const q = String(raw || '').trim();
    if (!q) return;
    setMessages(prev => [...prev, { who: 'user', text: q }]);
    setChatInput('');
    setTyping(true);
    const delay = 650 + Math.min(900, q.length * 12);
    const tid = setTimeout(() => {
      setTyping(false);
      setMessages(prev => [...prev, { who: 'ai', text: chatAnswer(reportRef.current, q) }]);
    }, delay);
    chatTimersRef.current.push(tid);
  };

  const onChatSubmit = (e) => { e.preventDefault(); ask(chatInput); };

  const sevPill = (sev) => {
    const cls = sev === 'high' ? 'pill-danger' : sev === 'medium' ? 'pill-warn' : 'pill-muted';
    return <span className={`pill ${cls}`}>{t(`report.breach.${sev}`)}</span>;
  };
  const sentPill = (sent) => {
    const cls = sent === 'positive' ? 'pill-ok' : sent === 'adverse' ? 'pill-danger' : 'pill-muted';
    return <span className={`pill ${cls}`}>{t(`report.mentions.${sent}`)}</span>;
  };

  const navCount = (sid) => {
    if (sid === 'breach') return r.breaches.length;
    if (sid === 'footprint') return r.counts.platforms;
    if (sid === 'mentions') return r.mentions.length;
    if (sid === 'social') return r.profiles.length;
    return '';
  };

  const riskItems = r.riskSignals.map((sig, i) => {
    if (sig.key === 'breach') return <div key={i} className="risk-item"><Icon name="alert" size={17} /><span>{t('report.overview.riskBreach', { n: sig.n })}</span></div>;
    if (sig.key === 'personal') return <div key={i} className="risk-item"><Icon name="alert" size={17} /><span>{t('report.overview.riskPersonal')}</span></div>;
    if (sig.key === 'adverse') return <div key={i} className="risk-item danger"><Icon name="flag" size={17} /><span>{t('report.overview.riskAdverse', { n: sig.n })}</span></div>;
    if (sig.key === 'highMatch') return <div key={i} className="risk-item info"><Icon name="checkCircle" size={17} /><span>{t('report.overview.riskHighMatch', { n: sig.n, m: sig.m })}</span></div>;
    return null;
  });

  return (
    <>
      <section className="report-hero">
        <div className="container">
          {isDemo && <div className="report-sample-banner"><Icon name="info" size={14} /> {t('report.sampleBanner')}</div>}
          <div className="report-id">
            <span className="report-ava">{p.initials || initialsOf(p.name)}</span>
            <div>
              <h1>{r.email}</h1>
              <div className="report-id-meta">
                <span><Icon name="checkCircle" size={14} /> {t('report.verifiedMatch')} · {r.confidence}%</span>
                <span><Icon name="calendar" size={14} /> {t('report.generated', { date: fmtDate(createdAt) })}</span>
                <span><Icon name="clock" size={14} /> {daysLeft <= 0 ? t('report.expired') : t('report.expires', { days: daysLeft })}</span>
              </div>
            </div>
            <div className="report-actions">
              <button className="btn btn-ghost-light" type="button" id="btn-copy" onClick={copyLink}><Icon name="copy" size={16} /> {t('report.copyLink')}</button>
              <button className="btn btn-white" type="button" id="btn-print" onClick={handleDownload}><Icon name="download" size={16} /> {t('report.download')}</button>
            </div>
          </div>
          <div className="report-metrics">
            <div className="metric"><small>{t('report.quick.breaches')}</small><strong className={r.counts.breaches ? 'warn' : 'ok'}>{r.counts.breaches}</strong></div>
            <div className="metric"><small>{t('report.quick.platforms')}</small><strong>{r.counts.platforms}</strong></div>
            <div className="metric"><small>{t('report.quick.mentions')}</small><strong>{r.counts.mentions}</strong></div>
            <div className="metric"><small>{t('report.quick.adverse')}</small><strong className={r.counts.adverse ? 'danger' : 'ok'}>{r.counts.adverse ? t('report.quick.review') : t('report.quick.clear')}</strong></div>
            <div className="metric"><small>{t('report.quick.sanctions')}</small><strong className={r.sanctions.clear ? 'ok' : 'danger'} style={{ fontSize: 16, lineHeight: 1.7 }}>{r.sanctions.clear ? t('report.quick.clear') : t('report.quick.review')}</strong></div>
          </div>
        </div>
      </section>

      <section className="report-body">
        <div className="container">
          <div className="report-layout">
            <nav className="report-nav" id="report-nav" aria-label={t('report.title')}>
              {SECTIONS.map((sec, i) => {
                const n = navCount(sec.id);
                return (
                  <button key={sec.id} type="button" data-target={SEC_ID(sec.id)} className={active === SEC_ID(sec.id) ? 'active' : ''} onClick={() => goSection(sec.id)}>
                    <Icon name={sec.icon} size={17} /><span>{t(sec.key)}</span>
                    {n !== '' && <span className="nav-count">{n}</span>}
                  </button>
                );
              })}
              <div className="nav-expiry"><Icon name="clock" size={15} /><span>{t('report.expires', { days: daysLeft })}</span></div>
            </nav>

            <div className="report-content">
              {/* ---------------- Overview ---------------- */}
              <section className="r-section" id={SEC_ID('overview')}>
                <div className="r-section-head">
                  <span className="r-section-icon"><Icon name="activity" size={21} /></span>
                  <div><h2>{t('report.sec.overview')}</h2></div>
                  <span className="pill pill-ok"><Icon name="shieldCheck" size={13} /> {t('report.verifiedMatch')}</span>
                </div>
                <div className="ai-box">
                  <div className="ai-box-head"><Icon name="sparkles" size={15} /> {t('report.aiTag')}</div>
                  {r.exec.map((para, i) => <p key={i}>{para}<sup className="sup">{i + 1}</sup></p>)}
                </div>
                <div className="r-grid-2">
                  <div className="r-card">
                    <div className="r-sub"><Icon name="user" size={17} /> {t('report.overview.identity')} {cite(1)}</div>
                    <div className="kv-list">
                      <div className="kv"><span>{t('report.overview.fullName')}</span><strong>{p.name}</strong></div>
                      <div className="kv"><span>{t('report.overview.role')}</span><strong>{p.role}</strong></div>
                      <div className="kv"><span>{t('report.overview.org')}</span><strong>{p.company}</strong></div>
                      <div className="kv"><span>{t('report.overview.location')}</span><strong>{p.location}</strong></div>
                      <div className="kv"><span>{t('report.overview.email')}</span><strong>{r.email}</strong></div>
                      <div className="kv"><span>{t('report.overview.domain')}</span><strong>{p.domain}</strong></div>
                      <div className="kv"><span>{t('report.overview.type')}</span><strong>{t(p.emailType === 'work' ? 'report.overview.work' : 'report.overview.personal')}</strong></div>
                      <div className="kv"><span>{t('report.overview.match')}</span><strong>{r.confidence}%</strong></div>
                    </div>
                    <div className="conf-bar"><i style={{ width: `${r.confidence}%` }}></i></div>
                  </div>
                  <div className="r-card">
                    <div className="r-sub"><Icon name="eye" size={17} /> {t('report.scoreLabel')}</div>
                    <div className="score-row">
                      <div className="score-big" style={{ '--val': Math.round(r.score * 10) }}><span>{r.score}</span></div>
                      <p>{t('report.scoreHint')}</p>
                    </div>
                    <div className="r-sub" style={{ marginTop: 20 }}><Icon name="alert" size={17} /> {t('report.overview.riskTitle')}</div>
                    <div className="risk-list">
                      {riskItems.length ? riskItems : <div className="risk-item ok"><Icon name="checkCircle" size={17} /><span>{t('report.overview.riskNone')}</span></div>}
                    </div>
                  </div>
                </div>
                <div className="r-grid-2">
                  <div className="r-card">
                    <div className="r-sub"><Icon name="shieldCheck" size={17} /> {t('report.overview.sanctions')}</div>
                    <div className={`risk-item ${r.sanctions.clear ? 'ok' : 'danger'}`}>
                      <Icon name={r.sanctions.clear ? 'checkCircle' : 'alert'} size={17} />
                      <span>{t(r.sanctions.clear ? 'report.overview.sanctionsClear' : 'report.overview.sanctionsHit')}</span>
                    </div>
                    <div className="tag-row">{r.sanctions.lists.map(l => <span key={l} className="tag">{l}</span>)}</div>
                  </div>
                  <div className="r-card">
                    <div className="r-sub"><Icon name="globe" size={17} /> {t('report.overview.adverse')}</div>
                    <div className={`risk-item ${r.counts.adverse ? 'danger' : 'ok'}`}>
                      <Icon name={r.counts.adverse ? 'flag' : 'checkCircle'} size={17} />
                      <span>{r.counts.adverse ? t('report.overview.adverseReview', { n: r.counts.adverse }) : t('report.overview.adverseClear')}</span>
                    </div>
                    <div className="tag-row">
                      {r.mentions.length
                        ? r.mentions.slice(0, 3).map((m, i) => <span key={i} className="tag">{m.source}</span>)
                        : <span className="tag">{t('report.mentions.none')}</span>}
                    </div>
                  </div>
                </div>
                <div className="r-card" style={{ marginTop: 18 }}>
                  <div className="r-sub"><Icon name="sparkles" size={17} /> {t('report.overview.recommendation')} {cite(2)}</div>
                  <p className="r-muted" style={{ color: 'var(--ink-2)', fontSize: 15 }}>{r.recommendation}</p>
                </div>
                <div className="r-card" style={{ marginTop: 18 }}>
                  <div className="r-sub"><Icon name="link" size={17} /> {t('report.citations')} ({r.sources.length})</div>
                  <div className="source-list">
                    {r.sources.map(src => (
                      <a key={src.n} href={src.url} target="_blank" rel="noopener noreferrer">
                        <span className="n">{src.n}</span><span>{src.label}</span><Icon name="external" size={12} />
                      </a>
                    ))}
                  </div>
                </div>
              </section>

              {/* ---------------- Breach ---------------- */}
              <section className="r-section" id={SEC_ID('breach')}>
                <div className="r-section-head">
                  <span className="r-section-icon"><Icon name="shield" size={21} /></span>
                  <div><h2>{t('report.sec.breach')}</h2><p>{t('report.breach.sub')}</p></div>
                  <span className={`pill ${r.breaches.length ? 'pill-warn' : 'pill-ok'}`}>
                    {r.breaches.length ? t('report.breach.found', { n: r.breaches.length }) : t('report.quick.clear')}
                  </span>
                </div>
                {r.breaches.length ? (
                  <>
                    <div className="breach-list">
                      {r.breaches.map((b, i) => (
                        <div key={i} className="breach-card">
                          <div className="breach-head"><strong>{b.name}</strong>{sevPill(b.severity)}</div>
                          <div className="breach-meta">
                            <span><Icon name="calendar" size={14} /> {t('report.breach.date')}: {fmtDate(b.date, { month: 'short', year: 'numeric' })}</span>
                            <span><Icon name="users" size={14} /> {t('report.breach.accounts')}: {fmtNumber(b.accounts)}</span>
                          </div>
                          <div className="tag-row">
                            {b.classes.map((c, k) => <span key={k} className={`tag ${/pass/i.test(c) ? 'danger' : ''}`}>{c}</span>)}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="cite-demo" style={{ marginTop: 14 }}>{cite(4)} <span className="r-muted" style={{ fontSize: 12.5 }}>Have I Been Pwned</span></div>
                    <div className="r-card" style={{ marginTop: 18 }}>
                      <div className="r-sub"><Icon name="shieldCheck" size={17} /> {t('report.breach.adviceTitle')}</div>
                      <ul className="pv-list" style={{ margin: 0, gap: 11 }}>
                        {[1, 2, 3].map(n => <li key={n} style={{ fontSize: 14.5 }}><Icon name="checkCircle" size={18} /><span>{t(`report.breach.advice${n}`)}</span></li>)}
                      </ul>
                    </div>
                  </>
                ) : (
                  <div className="risk-item ok"><Icon name="checkCircle" size={17} /><span>{t('report.breach.none')}</span></div>
                )}
              </section>

              {/* ---------------- Footprint ---------------- */}
              <section className="r-section" id={SEC_ID('footprint')}>
                <div className="r-section-head">
                  <span className="r-section-icon"><Icon name="layers" size={21} /></span>
                  <div><h2>{t('report.sec.footprint')}</h2><p>{t('report.footprint.sub')}</p></div>
                  <span className="pill pill-info">{r.counts.platforms} {t('report.quick.platforms').toLowerCase()}</span>
                </div>
                <div className="platform-grid">
                  {r.platforms.map((pl, i) => (
                    <div key={i} className="platform-card">
                      <span className="platform-logo">{logoOf(pl.name)}</span>
                      <div>
                        <strong>{pl.name}</strong>
                        <small>{pl.category}{pl.registered && pl.since ? ` · ${pl.since}` : ''}</small>
                      </div>
                      <span className={`pill ${pl.registered ? 'pill-ok' : 'pill-muted'}`}>
                        <Icon name={pl.registered ? 'check' : 'x'} size={11} /> {t(pl.registered ? 'report.footprint.registered' : 'report.footprint.notFound')}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="cite-demo" style={{ marginTop: 14 }}>{cite(8)} <span className="r-muted" style={{ fontSize: 12.5 }}>Holehe-style registration checks · Gravatar</span></div>
                <div className="r-grid-2">
                  <div className="r-card">
                    <div className="r-sub"><Icon name="clock" size={17} /> {t('report.footprint.timeline')}</div>
                    <div className="timeline">
                      {r.timeline.map((tl, i) => <div key={i} className="tl-item"><strong>{tl.year}</strong><p>{tl.label}</p></div>)}
                    </div>
                  </div>
                  <div className="r-card">
                    <div className="r-sub"><Icon name="link" size={17} /> {t('report.footprint.publicProfiles')}</div>
                    <p className="r-muted" style={{ fontSize: 13.5, marginBottom: 12 }}>{t('report.footprint.profilesSub')}</p>
                    <div className="kv-list">
                      {r.profiles.map((pr, i) => (
                        <div key={i} className="kv">
                          <span>{pr.network}</span>
                          <strong><a href={pr.url} target="_blank" rel="noopener noreferrer">{pr.handle} <Icon name="external" size={12} /></a></strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* ---------------- Career ---------------- */}
              <section className="r-section" id={SEC_ID('career')}>
                <div className="r-section-head">
                  <span className="r-section-icon"><Icon name="briefcase" size={21} /></span>
                  <div><h2>{t('report.sec.career')}</h2><p>{t('report.career.sub')}</p></div>
                  <span className="pill pill-primary">{r.company.name}</span>
                </div>
                <div className="r-grid-2" style={{ marginTop: 0 }}>
                  <div className="r-card">
                    <div className="r-sub"><Icon name="user" size={17} /> {t('report.career.currentRole')}</div>
                    <div className="kv-list">
                      <div className="kv"><span>{t('report.career.currentRole')}</span><strong>{p.role}</strong></div>
                      <div className="kv"><span>{t('report.career.company')}</span><strong>{r.company.name}</strong></div>
                      <div className="kv"><span>{t('report.overview.location')}</span><strong>{p.location}</strong></div>
                    </div>
                    <div className="r-sub" style={{ marginTop: 22 }}><Icon name="briefcase" size={17} /> {t('report.career.experience')}</div>
                    <div className="timeline">
                      {r.career.roles.map((role, i) => (
                        <div key={i} className="tl-item">
                          <strong>{role.title} · {role.org}</strong>
                          <small>{role.period}</small>
                          <p>{role.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="r-card">
                      <div className="r-sub"><Icon name="building" size={17} /> {t('report.career.domainTitle')} {cite(2)}</div>
                      <div className="kv-list">
                        <div className="kv"><span>{t('report.career.domain')}</span><strong>{r.company.domain}</strong></div>
                        {r.company.website && (
                          <div className="kv">
                            <span>{t('report.career.website')}</span>
                            <strong><a href={r.company.website} target="_blank" rel="noopener noreferrer">{r.company.website.replace(/^https?:\/\//, '')} <Icon name="external" size={12} /></a></strong>
                          </div>
                        )}
                        <div className="kv"><span>{t('report.career.industry')}</span><strong>{r.company.industry}</strong></div>
                        <div className="kv"><span>{t('report.career.size')}</span><strong>{r.company.size}</strong></div>
                        <div className="kv"><span>{t('report.career.founded')}</span><strong>{r.company.founded}</strong></div>
                      </div>
                    </div>
                    <div className="r-card" style={{ marginTop: 16 }}>
                      <div className="r-sub"><Icon name="book" size={17} /> {t('report.career.education')}</div>
                      <div className="kv-list">
                        {r.career.education.map((e, i) => (
                          <div key={i} className="kv">
                            <span>{e.period}</span>
                            <strong>{e.degree}<br /><span style={{ fontWeight: 500, color: 'var(--muted)' }}>{e.school}</span></strong>
                          </div>
                        ))}
                      </div>
                      <div className="r-sub" style={{ marginTop: 20 }}><Icon name="star" size={17} /> {t('report.career.skills')}</div>
                      <div className="tag-row" style={{ marginTop: 0 }}>
                        {r.career.skills.map((sk, i) => <span key={i} className="tag">{sk}</span>)}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* ---------------- Mentions ---------------- */}
              <section className="r-section" id={SEC_ID('mentions')}>
                <div className="r-section-head">
                  <span className="r-section-icon"><Icon name="globe" size={21} /></span>
                  <div><h2>{t('report.sec.mentions')}</h2><p>{t('report.mentions.sub')}</p></div>
                  <span className={`pill ${r.counts.adverse ? 'pill-warn' : 'pill-ok'}`}>{r.counts.adverse ? t('report.quick.review') : t('report.quick.clear')}</span>
                </div>
                <div className={`risk-item ${r.counts.adverse ? 'danger' : 'ok'}`} style={{ marginBottom: 16 }}>
                  <Icon name={r.counts.adverse ? 'flag' : 'shieldCheck'} size={17} />
                  <span><strong>{t('report.mentions.adverseCheck')}:</strong> {r.counts.adverse ? t('report.mentions.review', { n: r.counts.adverse }) : t('report.mentions.clear')}</span>
                </div>
                {r.mentions.length ? (
                  <div className="mention-list">
                    {r.mentions.map((m, i) => (
                      <article key={i} className="mention-card">
                        <div className="mention-top"><strong>{m.source}</strong><span>·</span><span>{fmtDate(m.date)}</span>{sentPill(m.sentiment)}</div>
                        <h4>{m.title}</h4>
                        <p>{m.snippet}</p>
                        <a href={m.url} target="_blank" rel="noopener noreferrer">{t('report.mentions.open')} <Icon name="external" size={13} /></a>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="risk-item info"><Icon name="info" size={17} /><span>{t('report.mentions.none')}</span></div>
                )}
              </section>

              {/* ---------------- Social ---------------- */}
              <section className="r-section" id={SEC_ID('social')}>
                <div className="r-section-head">
                  <span className="r-section-icon"><Icon name="users" size={21} /></span>
                  <div><h2>{t('report.sec.social')}</h2><p>{t('report.social.sub')}</p></div>
                  <span className="pill pill-info">{r.profiles.length} {t('report.footprint.publicProfiles').toLowerCase()}</span>
                </div>
                {r.profiles.length ? (
                  <div className="social-grid">
                    {r.profiles.map((pr, i) => (
                      <div key={i} className="social-card">
                        <span className="platform-logo">{logoOf(pr.network)}</span>
                        <div className="sc-main">
                          <strong>{pr.network}</strong>
                          <a href={pr.url} target="_blank" rel="noopener noreferrer">{pr.handle} <Icon name="external" size={12} /></a>
                          <div className="r-muted" style={{ fontSize: 13, marginTop: 4 }}>
                            <strong style={{ color: 'var(--ink-2)', fontWeight: 600 }}>{t('report.social.topics')}:</strong> {pr.topics}
                          </div>
                        </div>
                        <div className="social-stats">
                          <div><strong>{fmtNumber(pr.followers)}</strong><small>{t('report.social.followers')}</small></div>
                          <div><strong>{pr.engagement}</strong><small>{t('report.social.engagement')}</small></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="risk-item info"><Icon name="info" size={17} /><span>{t('report.social.none')}</span></div>
                )}
              </section>

              {/* ---------------- Chat ---------------- */}
              <section className="r-section" id={SEC_ID('chat')}>
                <div className="r-section-head">
                  <span className="r-section-icon"><Icon name="chat" size={21} /></span>
                  <div><h2>{t('report.chat.title')}</h2><p>{t('report.chat.sub')}</p></div>
                </div>
                <div className="chat-shell">
                  <div className="chat-head"><span className="chat-dot"></span> {t('report.chat.title')} · {p.name}</div>
                  <div className="chat-log" id="chat-log" ref={chatLogRef}>
                    {messages.map((m, i) => <div key={i} className={`chat-msg ${m.who}`}>{m.text}</div>)}
                    {typing && (
                      <div className="chat-typing" aria-label={t('report.chat.thinking')}><i></i><i></i><i></i></div>
                    )}
                  </div>
                  <div className="chat-suggest" id="chat-suggest">
                    {[1, 2, 3, 4].map(n => {
                      const q = t(`report.chat.q${n}`);
                      return <button key={n} type="button" data-suggest={q} onClick={() => ask(q)}>{q}</button>;
                    })}
                  </div>
                  <form className="chat-form" id="chat-form" autoComplete="off" onSubmit={onChatSubmit}>
                    <input
                      id="chat-input"
                      type="text"
                      placeholder={t('report.chat.placeholder')}
                      aria-label={t('report.chat.placeholder')}
                      maxLength={400}
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                    />
                    <button className="btn btn-primary" type="submit" aria-label={t('report.chat.send')}><Icon name="send" size={17} /></button>
                  </form>
                </div>
                <p className="chat-disclaimer"><Icon name="info" size={14} /> <span>{t('report.chat.disclaimer')}</span></p>
              </section>

              <p className="report-foot-note">{t('report.footerNote')}</p>
            </div>
          </div>
        </div>
      </section>

      {payOpen && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setPayOpen(false); }}>
          <div className="modal paywall" role="dialog" aria-modal="true" aria-labelledby="paywall-title">
            <h3 id="paywall-title">{t('sub.locked.title')}</h3>
            <p>{t(introAvailable ? 'sub.locked.descIntro' : 'sub.locked.descMonthly')}</p>
            <div className="paywall-price">
              {introAvailable ? (
                <>
                  <strong>{money(SUB.introPrice)}</strong>
                  <span>{t('sub.intro.label')}</span>
                </>
              ) : (
                <>
                  <strong>{money(SUB.monthlyPrice)}</strong>
                  <span>/{t('common.month')}</span>
                </>
              )}
            </div>
            {introAvailable && <div className="paywall-then">{t('sub.intro.then', { price: money(SUB.monthlyPrice) })}</div>}
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setPayOpen(false)}>{t('sub.locked.notNow')}</button>
              <Link className="btn btn-grad" href={paywallHref} onClick={() => setPayOpen(false)}>
                {introAvailable
                  ? t('sub.locked.ctaIntro', { price: money(SUB.introPrice) })
                  : t('sub.locked.ctaMonthly', { price: money(SUB.monthlyPrice) })}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
