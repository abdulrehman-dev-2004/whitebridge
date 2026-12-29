# MailScope — Email reputation & footprint lookup (Next.js)

Production-styled frontend for the email-only people & reputation lookup app described in
`Email_Reputation_Lookup_Plan*.docx` (modelled on WhiteBridge.ai), built with **Next.js 16 (App Router) + React 19**
in plain JavaScript (no TypeScript).

The demo backend is a `localStorage` store + a deterministic mock report engine that can be swapped for real API
calls without touching the UI.

---

## Run it

```bash
npm install
npm run dev          # → http://localhost:3000
```

Production build:

```bash
npm run build
npm start            # → http://localhost:3000
```

Validate locale files (JSON + key parity + `{placeholders}`):

```bash
npm run check        # node scripts/check.mjs
```

Requirements: Node 20.9+ (developed on Node 26), npm.

---

## What's in the app

| Area | Route (locale-prefixed) | Highlights |
|---|---|---|
| Landing | `/{loc}` | Dark hero + email search, live report mock-up, 7-section feature grid, 4-step "how", audience cards, locked-preview block, pricing, FAQ accordion, CTA band |
| Pricing | `/{loc}/pricing` | Single subscription plan ($9.99 first week → $29.99/month), 4-step billing timeline, comparison list |
| Free teaser | `/{loc}/search?email=` | 7 sequential checks animating, revealed stat tiles, blurred rows, source chips, unlock card → checkout. Price reflects whether the account already used the $9.99 first week. Handles missing / invalid / opted-out emails |
| Checkout | `/{loc}/checkout?plan=sub&email=&next=` | Subscription checkout: $9.99 first week (once per account) or $29.99/month afterwards, Card / PayPal / Crypto tabs, live card formatting + validation, promo codes, order summary with discount, demo-payment notice. `next` returns to the originating report after payment |
| Scan | `/{loc}/scan?email=` | 9-step animated scan (~9 s) with progress bar, radar, terminal log, timer, skip button → saves report → opens it |
| Report | `/{loc}/report/:id` (`demo` = sample) | Sticky section nav with scroll-spy, 5 metrics, exposure score ring, AI executive summary, 7 sections (Overview, Breach exposure, Digital footprint, Career & company, Web & mentions, Social presence, AI chat), citations, expiry countdown (30 days), Copy link, Download PDF (print stylesheet). Downloading requires an active subscription — otherwise a paywall dialog links to checkout and returns to the report |
| Auth | `/{loc}/login`, `/{loc}/signup` | Demo accounts in `localStorage`, clear demo notice |
| Account | `/{loc}/account` | Subscription status (first week / monthly / cancelled), next payment date, cancel with confirmation and resume, member since, reports table with expiry, billing history (first week, monthly, auto-renewals), sign out |
| Opt-out | `/{loc}/opt-out` | Validated removal form with consent, reference number, success state; opted-out emails are blocked from searches and existing demo reports are purged |
| Legal | `/{loc}/legal/privacy\|terms\|cookies\|trust` | Sidebar layout, English body with locale note, GDPR/FCRA copy, internal links keep the active locale |
| 404 | anything else | Friendly localized not-found page inside the normal layout |

Locales: `en, es, fr, de, it, pt, nl, pl, ru, ar` (`ar` renders right-to-left).

### Demo shortcuts

- **Sample email:** `sarah.chen@northwindlabs.io` (also the `demo` sample report at `/{loc}/report/demo`).
- Other full personas: `marcus.reed@brightpathmedia.com`, `priya.nair@vertexanalytics.io`, `tom.becker@gmail.com`
  (personal mailbox). Any other valid email deterministically maps to a persona, with company/domain derived from the
  real domain.
- **Test card:** `4242 4242 4242 4242`, any expiry `MM / YY`, any 3–4 digit CVC, any name.
- **Promo codes:** `SAVE30` (−30 %), `MAIL10` (−10 %) — applied to today's charge.
- **Billing:** $9.99 for the first week (once per account), then $29.99/month automatically every month until cancelled. Cancelling keeps access until the end of the paid period; after that, restarting costs $29.99/month. Due charges are materialised into billing history whenever the app loads (`syncSubscriptions` in `lib/store.js`).
- Reports expire after **30 days**, cached raw results would live at most **24 hours** (`REPORT_TTL_MS`, `CACHE_TTL_MS`).

---

## Project structure

```
package.json                 next / react / react-dom + scripts (dev, build, start, check)
next.config.mjs              Next config
jsconfig.json                `@/*` → project root path alias
proxy.js                     Next 16 proxy (middleware): redirects /path → /{locale}/path
app/
  globals.css                design system + every page + RTL logical properties + print/PDF styles
  icon.svg                   favicon (gradient mail mark)
  [locale]/
    layout.jsx               root layout: <html lang dir>, fonts, providers, Header/Footer
    page.jsx                 home            → components/home/HomeView
    pricing/page.jsx         pricing         → components/PricingView
    search/page.jsx          teaser          → components/search/SearchView
    checkout/page.jsx        checkout        → components/checkout/CheckoutView
    scan/page.jsx            scan            → components/scan/ScanView
    report/[id]/page.jsx     report / demo   → components/report/ReportView
    login/page.jsx           sign in         → components/AuthView
    signup/page.jsx          sign up         → components/AuthView
    account/page.jsx         account         → components/AccountView
    opt-out/page.jsx         opt-out         → components/OptOutView
    legal/[doc]/page.jsx     legal docs      → components/legal/LegalView
    not-found.jsx            404 (inside the locale layout)
    [...rest]/page.jsx       catch-all → notFound()
components/
  Icon.jsx                   inline SVG icon set (48 icons)
  I18nProvider.jsx           client i18n context: t(), fmtDate(), fmtNumber(), href(), locale, rtl
  ToastProvider.jsx          toast queue + useToast()
  Reveal.jsx                 IntersectionObserver scroll-reveal wrapper
  Header.jsx / Footer.jsx    shell (locale switcher, account avatar, mobile menu)
  PricingCards.jsx           PlanCard + PricingGrid
  NotFoundView.jsx, AuthView.jsx, AccountView.jsx, OptOutView.jsx, PricingView.jsx
  home/HomeView.jsx
  search/SearchView.jsx
  checkout/CheckoutView.jsx
  scan/ScanView.jsx
  report/ReportView.jsx
  legal/LegalView.jsx
lib/
  locales.js                 locale list, cookie/storage keys, isRTL() (edge-safe)
  i18n.js                    dictionary loading/merging, makeT(), fmtDate(), fmtNumber(), lp()
  seo.js                     metadata + hreflang alternates helpers
  store.js                   demo persistence (localStorage key mailscope_state_v1)
  useStore.js                useSyncExternalStore hook for store changes
  useHydrated.js             post-hydration flag for localStorage-backed UI
  mock.js                    deterministic personas, peek(email), buildReport(email), demoReport(), chatAnswer()
  format.js                  money(), logoOf()
  legalContent.js            English legal document bodies
lang/{en,es,fr,de,it,pt,nl,pl,ru,ar}.json   500 UI strings each (ar = RTL)
scripts/check.mjs            locale parity / placeholder validation
```

### Rendering model

- Every route is a **server component** under `app/[locale]/...`. It awaits `params` / `searchParams`, exports
  `generateMetadata` (title, description, canonical + `hreflang` alternates for indexable pages, `noindex` for
  private flows) and renders a `'use client'` view component from `components/`.
- The root layout (`app/[locale]/layout.jsx`) sets `<html lang dir>`, loads the Google Fonts (Inter, Plus Jakarta
  Sans, JetBrains Mono), merges the locale dictionary over English and provides `I18nProvider` + `ToastProvider`.
  `generateStaticParams` prerenders the 10 locales; legal docs are prerendered per locale.
- Views that read `localStorage` (report, account, scan, header avatar) render their data only after mount
  (`useHydrated`), so server HTML and the first client render always match. The store exposes a version counter via
  `useStore()` so components re-render on sign-in, subscription and billing changes, etc.
- Client navigation uses `next/link` and `useRouter`; switching language swaps the locale prefix while keeping path,
  query and hash, and stores the choice in the `mailscope_locale` cookie (read by `proxy.js`) and `localStorage`.

### Routing

- URLs are locale-prefixed: `/en/...`, `/es/...`, … `/ar/...`. A non-prefixed URL is redirected by `proxy.js` to the
  locale saved in the `mailscope_locale` cookie, else the first matching `Accept-Language`, else `en`.
- `<html lang dir>` is set per locale (`ar` → `rtl`). The CSS uses logical properties, so the header, grids, cards,
  chat and report hero mirror correctly in RTL.
- `hreflang` alternates + canonical are emitted for indexable pages (home, pricing, legal, opt-out, auth pages).
  Report, search, checkout and scan pages are `noindex`.
- In-page anchors like `/{loc}#search` focus the hero input; `/{loc}#how`, `#inside`, `#pricing`, `#faq` scroll to
  their sections.

---

## Localization

- `lang/en.json` is the source of truth (500 flat keys). `lang/{code}.json` files override it; missing keys fall back
  to English. Placeholders use `{name}` syntax and are interpolated by `t('key', { name })`.
- To add a locale: add `{ code, label, dir }` to `LOCALES` in `lib/locales.js`, create `lang/{code}.json` (same keys
  as `en.json`), import it in `lib/i18n.js` (`DICTS`), and run `npm run check`.
- Legal page bodies (`lib/legalContent.js`) are intentionally English-only, with a note shown on each page
  (`legal.langNote`).

---

## Swapping the demo layer for a real backend (e.g. Laravel)

The UI talks to the backend through two modules only:

| Module | What to replace | Suggested API |
|---|---|---|
| `lib/store.js` | `signUp`, `signIn`, `signOut`, `getUser`, `getSubscription`, `hasUsedIntro`, `startSubscription`, `cancelSubscription`, `resumeSubscription`, `getOrders`, `addReport`, `getReport`, `getReports`, `isOptedOut`, `addOptOut` | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/me`, `GET /api/subscription`, `POST /api/subscription` (start), `POST /api/subscription/cancel`, `POST /api/subscription/resume`, `GET /api/reports`, `GET /api/reports/{id}`, `GET /api/orders`, `POST /api/opt-out` |
| `lib/mock.js` | `peek(email)` → teaser counts/flags/sources; `buildReport(email, {locale})` → full report object; `chatAnswer(report, msg)` → string | `POST /api/scan/preview` → `{ counts, flagged, sources, confidence, companyName }`; `POST /api/reports` (after payment) → full report object; `POST /api/reports/{id}/chat` → `{ answer }` |

Checkout is currently a simulated 1.4 s "payment" (`components/checkout/CheckoutView.jsx` → `ensureUserForCheckout`,
`startSubscription`, then `/scan?email=` or the `next` report URL). With a real backend, redirect to your PSP (Stripe
Checkout / Billing with a 7-day trial or intro coupon, then a $29.99/month recurring price) and activate the
subscription on the success webhook/return URL; `syncSubscriptions` in `lib/store.js` is only the demo stand-in for
those recurring charges. The scan page (`components/scan/ScanView.jsx`) simulates progress and saves the report —
replace its `complete()` with the `POST /api/reports` response.

Report object shape (what `ReportView` renders) is documented by the personas in `lib/mock.js`: `email`, `person
{name, role, company, location, domain, emailType, initials}`, `score`, `confidence`, `exec[]`, `recommendation`,
`riskSignals[]`, `counts {breaches, platforms, mentions, adverse, sources}`, `breaches[]`, `platforms[]`, `profiles[]`,
`timeline[]`, `career {roles[], education[], skills[]}`, `company {name, domain, website, industry, size, founded}`,
`mentions[]`, `sanctions {clear, lists[]}`, `sources[]`.

To host behind Laravel: either run `next build` and proxy to `next start`, or keep the Next app as the frontend and
point its fetch calls at the Laravel API routes above (replace the store/mock modules). Set `NEXT_PUBLIC_SITE_URL`
in the environment to the public origin so canonical / hreflang URLs are absolute in metadata.

---

## Notes

- Passwords are stored in plain text in `localStorage` **for the demo only** — replace with hashed credentials
  server-side.
- The report's **Download PDF** uses the browser print dialog (`window.print()`) with a dedicated `@media print`
  stylesheet (report content only, expanded sections, page-break rules).
- Reports are encoded in `localStorage`; there is no tracking, analytics or external request other than the Google
  Fonts stylesheet.
