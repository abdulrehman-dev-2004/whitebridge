'use client';
// Full scan progress page (runs after payment, then opens the report)
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '../Icon';
import { useI18n } from '../I18nProvider';
import { useToast } from '../ToastProvider';
import { peek, buildReport, normalizeEmail } from '@/lib/mock';
import { addReport, getUser } from '@/lib/store';

const STEP_KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const STEP_MS = [620, 1050, 850, 620, 900, 1100, 700, 950, 1250];
const freshSteps = () => STEP_KEYS.map(() => ({ st: 'pending', time: '' }));

export default function ScanView({ email: rawEmail }) {
  const { t, locale, href } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const email = normalizeEmail(rawEmail || '');
  const p = peek(email || 'x@x.io');

  const [steps, setSteps] = useState(freshSteps);
  const [logs, setLogs] = useState([]);
  const [elapsed, setElapsed] = useState(0);
  const [ready, setReady] = useState(false);

  const timersRef = useRef([]);
  const t0Ref = useRef(0);
  const finishedRef = useRef(false);
  const cancelledRef = useRef(false);
  const readyRef = useRef(false);

  const addTimer = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };

  const complete = useCallback(() => {
    if (finishedRef.current || cancelledRef.current) return;
    finishedRef.current = true;
    const now = ((performance.now() - t0Ref.current) / 1000).toFixed(1);
    setSteps(prev => prev.map(s => ({ st: 'done', time: s.time || `${now}s` })));
    setLogs(STEP_KEYS);
    readyRef.current = true;
    setReady(true);
    const data = buildReport(email, { locale });
    const rec = addReport({ email, userEmail: getUser()?.email || null, data });
    addTimer(() => {
      if (cancelledRef.current) return;
      router.replace(`${href('/report')}/${rec.id}`);
    }, 900);
  }, [email, locale, router, href]);

  useEffect(() => {
    if (!email) {
      router.replace(href('/'));
      return undefined;
    }
    cancelledRef.current = false;
    finishedRef.current = false;
    readyRef.current = false;
    t0Ref.current = performance.now();
    setSteps(freshSteps());
    setLogs([]);
    setElapsed(0);
    setReady(false);

    const tick = () => {
      if (cancelledRef.current || finishedRef.current) return;
      setElapsed((performance.now() - t0Ref.current) / 1000);
      addTimer(tick, 100);
    };
    tick();

    let idx = 0;
    const runStep = () => {
      if (cancelledRef.current || finishedRef.current) return;
      if (idx >= STEP_KEYS.length) { complete(); return; }
      const i = idx;
      setSteps(prev => prev.map((s, n) => (n === i ? { ...s, st: 'active' } : s)));
      addTimer(() => {
        if (cancelledRef.current || finishedRef.current) return;
        const time = `${((performance.now() - t0Ref.current) / 1000).toFixed(1)}s`;
        setSteps(prev => prev.map((s, n) => (n === i ? { st: 'done', time } : s)));
        setLogs(prev => [...prev, i].slice(-5));
        idx += 1;
        runStep();
      }, STEP_MS[i] || 800);
    };
    runStep();

    return () => {
      cancelledRef.current = true;
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, [email, complete, router, href]);

  const doneCount = steps.filter(s => s.st === 'done').length;
  const pct = Math.round((doneCount / STEP_KEYS.length) * 100);

  // Skip: fast-forward to the end.
  const skip = () => {
    if (finishedRef.current) return;
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    complete();
  };

  const logLine = (i) => {
    switch (i) {
      case 0: return <><span className="dim">[validator]</span> MX records found · syntax ok · not suppressed</>;
      case 1: return <><span className="dim">[pdl]</span> 200 OK · identity match <span className="ok">{p.confidence}%</span></>;
      case 2: return (
        <>
          <span className="dim">[hunter]</span>{' '}
          {p.companyName
            ? <>domain {p.domain} · org <span className="ok">{p.companyName}</span></>
            : <><span className="warn">personal mailbox</span> · no company domain</>}
        </>
      );
      case 3: return <><span className="dim">[gravatar]</span> public profile checked · linked accounts resolved</>;
      case 4: return <><span className="dim">[hibp]</span> {p.counts.breaches} breach{p.counts.breaches === 1 ? '' : 'es'} <span className="warn">found</span> · classes extracted</>;
      case 5: return <><span className="dim">[search]</span> {p.counts.mentions} mentions · {p.counts.adverse} adverse · sources cited</>;
      case 6: return <><span className="dim">[opensanctions]</span> <span className="ok">0 matches</span> across 5 watchlists</>;
      case 7: return <><span className="dim">[holehe]</span> {p.counts.platforms} platforms matched · confidence scored</>;
      case 8: return <><span className="dim">[ai]</span> <span className="ok">report drafted</span> · 7 sections · {p.counts.sources} citations</>;
      default: return null;
    }
  };

  return (
    <section className="scan-section">
      <div className="container">
        <div className="scan-wrap">
          <div className="scan-main">
            <div className="scan-top">
              <div className="radar"><Icon name="radar" size={28} /></div>
              <div>
                <h2>{t('scan.title')}</h2>
                <p>{t('scan.sub', { email })}</p>
              </div>
            </div>
            <div className="scan-progress-row"><span>{t('scan.progress')}</span><strong id="scan-pct">{pct}%</strong></div>
            <div className="scan-bar"><div className="scan-bar-fill" id="scan-fill" style={{ width: `${pct}%` }}></div></div>
            <ul className="scan-steps" id="scan-steps">
              {STEP_KEYS.map((n, idx) => {
                const s = steps[idx];
                return (
                  <li key={n} className={`scan-step${s.st === 'active' ? ' active' : s.st === 'done' ? ' done' : ''}`} data-step={n}>
                    <span className="st-ic">
                      {s.st === 'done' ? <Icon name="check" size={13} /> : s.st === 'active' ? <span className="mini-spin"></span> : <Icon name="clock" size={13} />}
                    </span>
                    <span>{t(`scan.step${n}`)}</span>
                    <span className="st-time">{s.time}</span>
                  </li>
                );
              })}
            </ul>
            <div className="scan-log" id="scan-log" aria-live="off">
              {logs.map((i, k) => <div key={`${i}-${k}`}>{logLine(i)}</div>)}
            </div>
            <div className={`scan-ready${ready ? ' show' : ''}`} id="scan-ready">
              <Icon name="checkCircle" size={20} /> <span>{t('scan.ready')}</span>
            </div>
            <div className="scan-foot">
              <small><Icon name="clock" size={14} /> {t('scan.elapsed')}: <span id="scan-timer" style={{ fontFamily: 'var(--font-mono)' }}>{elapsed.toFixed(1)}s</span></small>
              <small><Icon name="info" size={14} /> {t('scan.closeHint')}</small>
              <button type="button" className="link-btn" id="scan-skip" style={{ fontSize: 12.5 }} onClick={skip}>{t('scan.skip')}</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
