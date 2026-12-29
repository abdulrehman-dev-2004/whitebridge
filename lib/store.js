// Demo persistence layer (localStorage). Replace with API calls when the backend is ready.
'use client';

const KEY = 'mailscope_state_v1';
export const REPORT_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

export const PLANS = {
  sub: { id: 'sub', price: 9.99, monthly: 29.99, type: 'sub', icon: 'zap' }
};
export const PROMOS = { SAVE30: 0.30, MAIL10: 0.10 };

/* Subscription model: $9.99 for the first week (once per account), then
   $29.99/month starting at the end of that week and every month after,
   until the user cancels. */
export const SUB = {
  introPrice: 9.99,
  monthlyPrice: 29.99,
  introMs: 7 * 24 * 60 * 60 * 1000
};

const fresh = () => ({
  users: {},
  session: null,
  credits: {},
  orders: [],
  reports: [],
  optOuts: [],
  subscriptions: {},
  introUsed: {}
});

let state = fresh();
let version = 0;
const listeners = new Set();

function load() {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = {
        ...fresh(),
        ...parsed,
        subscriptions: { ...(parsed.subscriptions || {}) },
        introUsed: { ...(parsed.introUsed || {}) }
      };
    }
  } catch (e) { state = fresh(); }
  purgeExpired();
  syncSubscriptions();
}

function persist() {
  if (typeof window === 'undefined') return;
  try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full / private mode */ }
}

function save() {
  persist();
  emit();
}

function emit() {
  version += 1;
  listeners.forEach(fn => { try { fn(); } catch (e) { /* ignore */ } });
}

function purgeExpired() {
  const now = Date.now();
  const before = state.reports.length;
  state.reports = state.reports.filter(r => r.expiresAt > now);
  if (state.reports.length !== before) {
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }
}

function onStorage(e) {
  if (e.key === KEY) { load(); emit(); }
}

/** Subscribe to store changes (used with React's useSyncExternalStore). */
export function subscribe(fn) {
  listeners.add(fn);
  if (listeners.size === 1 && typeof window !== 'undefined') window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(fn);
    if (listeners.size === 0 && typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
  };
}
export function getVersion() { return version; }
export function getServerVersion() { return 0; }

load();

export function refreshState() { load(); emit(); }
export function uid(prefix = 'id') { return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`; }

/* ---- auth (demo only) ---- */
export function getUser() {
  const email = state.session;
  return email && state.users[email] ? state.users[email] : null;
}
export function signUp(name, email, pass) {
  email = email.trim().toLowerCase();
  if (state.users[email]) return { ok: false, error: 'exists' };
  const user = { name: name.trim() || prettyName(email), email, pass, createdAt: Date.now() };
  state.users[email] = user;
  state.session = email;
  if (state.credits[email] == null) state.credits[email] = 0;
  save();
  return { ok: true, user };
}
export function signIn(email, pass) {
  email = email.trim().toLowerCase();
  const user = state.users[email];
  if (!user) return { ok: false, error: 'notFound' };
  if (user.pass !== pass) return { ok: false, error: 'wrong' };
  state.session = email;
  save();
  return { ok: true, user };
}
export function signOut() {
  state.session = null;
  save();
}
function prettyName(email) {
  const local = String(email || '').split('@')[0].replace(/\+.*$/, '').replace(/\d+/g, ' ').replace(/[._-]+/g, ' ').trim();
  return local.replace(/\b\w/g, c => c.toUpperCase()) || 'Member';
}
export function ensureUserForCheckout(email) {
  email = email.trim().toLowerCase();
  if (!state.users[email]) {
    state.users[email] = { name: prettyName(email), email, pass: null, createdAt: Date.now() };
  }
  state.session = email;
  if (state.credits[email] == null) state.credits[email] = 0;
  save();
  return state.users[email];
}

/* ---- credits ---- */
export function getCredits(email) {
  if (!email) return 0;
  return state.credits[email] || 0;
}
export function addCredits(email, n) {
  state.credits[email] = (state.credits[email] || 0) + n;
  save();
  return state.credits[email];
}
export function consumeCredit(email) {
  if (!email) return false;
  const cur = state.credits[email] || 0;
  if (cur <= 0) return false;
  state.credits[email] = cur - 1;
  save();
  return true;
}

/* ---- orders ---- */
export function addOrder(order) {
  const full = { id: uid('ord'), status: 'paid', createdAt: Date.now(), ...order };
  state.orders.unshift(full);
  save();
  return full;
}
export function getOrders(email) {
  return state.orders.filter(o => o.userEmail === email).sort((a, b) => b.createdAt - a.createdAt);
}

/* ---- subscription: $9.99 first week → $29.99/month until cancelled ---- */
function addMonths(ts, n = 1) {
  const d = new Date(ts);
  const day = d.getDate();
  d.setMonth(d.getMonth() + n);
  if (d.getDate() < day) d.setDate(0); // clamp to the last day of the target month
  return d.getTime();
}

function chargeEntry(email, amount, kind, when, periodEnd) {
  state.orders.push({
    id: uid('ord'),
    userEmail: email,
    plan: 'sub',
    kind,
    planName: kind,
    amount: Number(Number(amount).toFixed(2)),
    discount: 0,
    promo: '',
    automatic: kind === 'conversion' || kind === 'renewal',
    status: 'paid',
    createdAt: when,
    periodEnd
  });
}

/**
 * Materialises any subscription charges that fell due since the last visit:
 *  - end of the $9.99 first week  → $29.99 charge, switches to monthly billing
 *  - each monthly period end      → $29.99 charge, until cancelled
 * Cancelled subscriptions are never charged again; access simply ends at periodEnd.
 */
function syncSubscriptions() {
  if (typeof window === 'undefined') return;
  const now = Date.now();
  let changed = false;
  Object.keys(state.subscriptions).forEach(email => {
    const sub = state.subscriptions[email];
    if (!sub) return;
    let guard = 0;
    while (sub.status === 'active' && sub.periodEnd <= now && guard < 120) {
      guard += 1;
      const chargeAt = sub.periodEnd;
      const nextStart = sub.periodEnd;
      const nextEnd = addMonths(nextStart, 1);
      const kind = sub.phase === 'intro' ? 'conversion' : 'renewal';
      chargeEntry(email, sub.nextAmount, kind, chargeAt, nextEnd);
      sub.phase = 'monthly';
      sub.periodStart = nextStart;
      sub.periodEnd = nextEnd;
      sub.price = sub.nextAmount;
      changed = true;
    }
  });
  if (changed) {
    state.orders.sort((a, b) => b.createdAt - a.createdAt);
    persist();
  }
}

export function hasUsedIntro(email) {
  if (!email) return false;
  const e = normalizeEmail(email);
  return Boolean(state.introUsed[e] || (state.subscriptions[e] && state.subscriptions[e].introUsedAt));
}

/** Returns the subscription for `email` with computed `active` / `expired` flags, or null. */
export function getSubscription(email) {
  if (!email) return null;
  const e = normalizeEmail(email);
  syncSubscriptions();
  const sub = state.subscriptions[e];
  if (!sub) return null;
  const now = Date.now();
  const expired = sub.periodEnd <= now;
  return {
    ...sub,
    expired,
    active: sub.status === 'active' && !expired,
    accessEndsAt: sub.periodEnd,
    nextAmount: sub.status === 'active' ? sub.nextAmount : 0
  };
}

/**
 * Starts (or restarts) the subscription for `email`.
 * First purchase ever: $9.99 for 7 days, then $29.99/month.
 * After the first week has been used: $29.99/month right away.
 */
export function startSubscription(email, opts = {}) {
  const e = normalizeEmail(email);
  if (!e) return null;
  syncSubscriptions();
  const now = Date.now();
  const existing = state.subscriptions[e];
  if (existing && existing.status === 'active' && existing.periodEnd > now) {
    return { sub: getSubscription(e), intro: existing.phase === 'intro', already: true };
  }
  const intro = !hasUsedIntro(e);
  const price = intro ? SUB.introPrice : SUB.monthlyPrice;
  const periodEnd = intro ? now + SUB.introMs : addMonths(now, 1);
  const amount = opts.amount != null ? opts.amount : price;
  const sub = {
    status: 'active',
    phase: intro ? 'intro' : 'monthly',
    startedAt: now,
    periodStart: now,
    periodEnd,
    price,
    nextAmount: SUB.monthlyPrice,
    introUsedAt: intro ? now : (state.introUsed[e] || null),
    cancelledAt: null
  };
  state.subscriptions[e] = sub;
  if (intro) state.introUsed[e] = now;
  const order = {
    id: uid('ord'),
    userEmail: e,
    plan: 'sub',
    kind: intro ? 'intro' : 'monthly',
    planName: intro ? 'intro' : 'monthly',
    amount: Number(amount.toFixed(2)),
    discount: Number((opts.discount || 0).toFixed(2)),
    promo: opts.promo || '',
    automatic: false,
    status: 'paid',
    createdAt: now
  };
  state.orders.unshift(order);
  save();
  return { sub: getSubscription(e), order, intro, already: false };
}

/** Cancels auto-renewal. Access stays until the end of the paid period. */
export function cancelSubscription(email) {
  const e = normalizeEmail(email);
  syncSubscriptions();
  const sub = state.subscriptions[e];
  if (!sub) return null;
  const now = Date.now();
  if (sub.periodEnd <= now) return getSubscription(e);
  sub.status = 'cancelled';
  sub.cancelledAt = now;
  sub.nextAmount = 0;
  save();
  return getSubscription(e);
}

/** Re-activates a cancelled subscription if its paid period has not ended yet. */
export function resumeSubscription(email) {
  const e = normalizeEmail(email);
  syncSubscriptions();
  const sub = state.subscriptions[e];
  if (!sub) return null;
  const now = Date.now();
  if (sub.periodEnd <= now) return startSubscription(e)?.sub || null;
  if (sub.status === 'cancelled') {
    sub.status = 'active';
    sub.cancelledAt = null;
    sub.nextAmount = SUB.monthlyPrice;
    save();
  }
  return getSubscription(e);
}

/* ---- reports ---- */
export function addReport(report) {
  const now = Date.now();
  const full = {
    id: uid('rep'),
    createdAt: now,
    expiresAt: now + REPORT_TTL_MS,
    ...report
  };
  state.reports.unshift(full);
  save();
  return full;
}
export function getReport(id) {
  purgeExpired();
  return state.reports.find(r => r.id === id) || null;
}
export function getReports(email) {
  purgeExpired();
  return state.reports.filter(r => r.userEmail === email);
}

/* ---- opt-out ---- */
export function normalizeEmail(e) { return String(e || '').trim().toLowerCase(); }
export function isOptedOut(email) {
  const e = normalizeEmail(email);
  return state.optOuts.some(o => o.email === e);
}
export function getOptOut(email) {
  const e = normalizeEmail(email);
  return state.optOuts.find(o => o.email === e) || null;
}
export function addOptOut(email, reason = '') {
  const e = normalizeEmail(email);
  const existing = state.optOuts.find(o => o.email === e);
  if (existing) return { existing: true, ref: existing.ref };
  const ref = 'OPT-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  const entry = { email: e, reason, ref, createdAt: Date.now() };
  state.optOuts.push(entry);
  // Purge any existing reports for this email in the demo store
  state.reports = state.reports.filter(r => r.email !== e);
  save();
  return { existing: false, ref };
}
export function getOptOuts() { return state.optOuts.slice(); }
