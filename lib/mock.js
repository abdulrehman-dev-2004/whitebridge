// ============================================================================
// Mock data engine — deterministically generates a plausible report for any
// email so the frontend can be demoed end-to-end. Swap `peek()` / `buildReport()`
// for real API calls (or a Laravel JSON endpoint) when the backend is ready.
// ============================================================================
export const DEMO_EMAIL = 'sarah.chen@northwindlabs.io';
const FREE_DOMAINS = ['gmail.com', 'googlemail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'live.com', 'icloud.com', 'me.com', 'proton.me', 'protonmail.com', 'aol.com', 'gmx.com', 'mail.com', 'yandex.com'];
const FREE_MAILBOX_LABEL = { 'gmail.com': 'Google Gmail', 'googlemail.com': 'Google Gmail', 'yahoo.com': 'Yahoo Mail', 'outlook.com': 'Microsoft Outlook', 'hotmail.com': 'Microsoft Outlook', 'live.com': 'Microsoft Outlook', 'icloud.com': 'Apple iCloud Mail', 'proton.me': 'Proton Mail', 'protonmail.com': 'Proton Mail' };

export function normalizeEmail(e) { return String(e || '').trim().toLowerCase(); }
export function isValidEmail(e) { return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(normalizeEmail(e)); }
export function emailDomain(e) { return normalizeEmail(e).split('@')[1] || ''; }
export function isFreeDomain(domain) { return FREE_DOMAINS.includes(domain); }
export function titleCase(s) { return String(s || '').replace(/[._-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).trim(); }
export function nameFromEmail(email) {
  const local = normalizeEmail(email).split('@')[0] || 'user';
  const cleaned = local.replace(/\+.*$/, '').replace(/\d+/g, ' ').trim();
  return titleCase(cleaned) || 'Unknown';
}
export function initialsOf(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return ((parts[0][0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}
export function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return Math.abs(h);
}

// ---------------------------------------------------------------------------
// Personas (fictional demo data)
// ---------------------------------------------------------------------------
const PERSONAS = [
  {
    email: 'sarah.chen@northwindlabs.io',
    name: 'Sarah Chen', role: 'Senior Product Designer', company: 'Northwind Labs', location: 'San Francisco, CA',
    score: 6.8, confidence: 92,
    exec: [
      'Sarah Chen is a Senior Product Designer at Northwind Labs in San Francisco, with a public professional presence spanning accessible product design, design systems and community mentorship. Her email address appears in 3 known data breaches — including Canva (2019) and Dropbox (2012) — but none since 2021. Public records connect her to 9 platforms, including LinkedIn, Figma, Dribbble and GitHub, and to 5 web mentions across design publications and conference pages.',
      'No sanctions, watchlist or adverse media matches were found. Overall exposure is moderate: the main risk comes from legacy breach data rather than current public activity.'
    ],
    recommendation: 'Suitable for a personal privacy review. Prioritise rotating reused passwords and enabling two-factor authentication on the accounts tied to the breached services. The public footprint is a normal, healthy professional presence — nothing in this report suggests misrepresentation.',
    breaches: [
      { name: 'Canva', date: '2019-05-24', accounts: 137000000, classes: ['Email addresses', 'Names', 'Passwords (hashed)', 'Usernames'], severity: 'high' },
      { name: 'Dropbox', date: '2012-07-01', accounts: 68000000, classes: ['Email addresses', 'Passwords (hashed)'], severity: 'medium' },
      { name: 'LinkedIn (scrape)', date: '2021-06-22', accounts: 700000000, classes: ['Email addresses', 'Job titles', 'Phone numbers'], severity: 'medium' }
    ],
    platforms: [
      { name: 'LinkedIn', category: 'Professional', registered: true, confidence: 'high', since: '2018' },
      { name: 'Figma', category: 'Design', registered: true, confidence: 'high', since: '2020' },
      { name: 'Dribbble', category: 'Portfolio', registered: true, confidence: 'high', since: '2019' },
      { name: 'GitHub', category: 'Developer', registered: true, confidence: 'medium', since: '2021' },
      { name: 'Notion', category: 'Productivity', registered: true, confidence: 'medium', since: '2020' },
      { name: 'Canva', category: 'Design', registered: true, confidence: 'high', since: '2019' },
      { name: 'Dropbox', category: 'Cloud storage', registered: true, confidence: 'high', since: '2014' },
      { name: 'Spotify', category: 'Music', registered: true, confidence: 'low', since: '2017' },
      { name: 'Trello', category: 'Productivity', registered: true, confidence: 'medium', since: '2021' },
      { name: 'Behance', category: 'Portfolio', registered: false, confidence: 'high', since: '' }
    ],
    profiles: [
      { network: 'LinkedIn', handle: 'in/sarah-chen-design', url: 'https://www.linkedin.com/in/sarah-chen-design', followers: 2480, engagement: '3.6%', topics: 'Accessible design · Design systems · Design mentorship' },
      { network: 'Dribbble', handle: 'sarahchen', url: 'https://dribbble.com/sarahchen', followers: 1240, engagement: '2.1%', topics: 'Product UI · Case studies' },
      { network: 'GitHub', handle: 'sarahchen', url: 'https://github.com/sarahchen', followers: 184, engagement: '—', topics: 'Design tokens · Accessibility tooling' }
    ],
    career: {
      roles: [
        { title: 'Senior Product Designer', org: 'Northwind Labs', period: '2023 – Present', desc: 'Leads design for the accessibility platform and owns the design system used by four product squads.' },
        { title: 'Product Designer', org: 'Fieldwork Collective', period: '2020 – 2023', desc: 'Shipped B2B analytics interfaces and ran the company’s first company-wide accessibility audit.' },
        { title: 'Junior Designer', org: 'Studio Halcyon', period: '2018 – 2020', desc: 'Brand and marketing design for early-stage SaaS clients.' }
      ],
      education: [{ school: 'California College of the Arts', degree: 'B.A. Interaction Design', period: '2014 – 2018' }],
      skills: ['Design Systems', 'Accessibility (WCAG)', 'User Research', 'Prototyping', 'Figma']
    },
    company: { name: 'Northwind Labs', domain: 'northwindlabs.io', industry: 'B2B software · Design tooling', size: '51–200 employees', founded: '2016', website: 'https://northwindlabs.example' },
    mentions: [
      { title: 'Designing for everyone: how Northwind Labs rebuilt its contrast system', source: 'Design Weekly', date: '2026-09-14', sentiment: 'positive', snippet: 'Sarah Chen walks through the audit that took Northwind’s product from failing contrast checks to a WCAG 2.2 AA baseline.', url: 'https://designweekly.example/northwind-contrast' },
      { title: 'Speaker lineup announced for A11y Summit 2026', source: 'A11y Summit', date: '2026-06-02', sentiment: 'neutral', snippet: 'Sarah Chen (Northwind Labs) joins the lineup with a talk on design tokens and accessible theming.', url: 'https://a11ysummit.example/speakers' },
      { title: 'Q&A: Sarah Chen on the quiet craft of design systems', source: 'Prototype Magazine', date: '2025-11-20', sentiment: 'positive', snippet: 'We spoke with the Northwind Labs designer about documentation, governance and getting engineers to love tokens.', url: 'https://prototypemag.example/q-and-a' },
      { title: 'Northwind Labs open-sources its contrast checker', source: 'DevTools Digest', date: '2025-04-08', sentiment: 'neutral', snippet: 'The release was led by staff designer Sarah Chen and is already used by several accessibility teams.', url: 'https://devtoolsdigest.example/northwind-contrast-checker' },
      { title: 'Community workshop: auditing your product for keyboard users', source: 'Bay Area Design Collective', date: '2024-10-12', sentiment: 'positive', snippet: 'Hosted by Sarah Chen, this hands-on session covered focus order, traps and testing with real users.', url: 'https://badesigncollective.example/events/keyboard-audit' }
    ],
    timeline: [
      { year: '2014', label: 'Dropbox account created (linked to this email)', verified: true },
      { year: '2017', label: 'Spotify account created', verified: true },
      { year: '2018', label: 'LinkedIn profile created', verified: true },
      { year: '2019', label: 'Canva & Dribbble accounts created', verified: true },
      { year: '2021', label: 'GitHub account created', verified: true }
    ]
  },
  {
    email: 'marcus.reed@brightpathmedia.com',
    name: 'Marcus Reed', role: 'Marketing Director', company: 'Brightpath Media', location: 'Austin, TX',
    score: 7.6, confidence: 88,
    exec: [
      'Marcus Reed is Marketing Director at Brightpath Media in Austin, Texas, where he leads demand generation and brand strategy for B2B clients. His email appears in 4 known data breaches (Adobe 2013, MySpace 2008, LinkedIn 2021 and Apollo.io 2024). Public sources link the address to 9 platforms and to 5 web mentions, including one negative local news report about lead-generation practices at his agency.',
      'No sanctions or watchlist matches were found. The public record aligns with his stated role (88% match). The main risks are repeated credential exposure across old breaches and one adverse media item worth reading in context.'
    ],
    recommendation: 'Review the 2024 Apollo.io breach in particular, since it exposed company and phone data. The adverse mention concerns agency practices rather than a personal finding — open the source and judge it in context before drawing conclusions.',
    breaches: [
      { name: 'Adobe', date: '2013-10-04', accounts: 153000000, classes: ['Email addresses', 'Password hints', 'Encrypted passwords', 'Usernames'], severity: 'high' },
      { name: 'MySpace', date: '2008-01-01', accounts: 360000000, classes: ['Email addresses', 'Passwords', 'Usernames'], severity: 'medium' },
      { name: 'LinkedIn (scrape)', date: '2021-06-22', accounts: 700000000, classes: ['Email addresses', 'Job titles', 'Phone numbers'], severity: 'medium' },
      { name: 'Apollo.io', date: '2024-09-05', accounts: 126000000, classes: ['Email addresses', 'Company data', 'Phone numbers'], severity: 'medium' }
    ],
    platforms: [
      { name: 'LinkedIn', category: 'Professional', registered: true, confidence: 'high', since: '2012' },
      { name: 'X (Twitter)', category: 'Social', registered: true, confidence: 'high', since: '2015' },
      { name: 'Facebook', category: 'Social', registered: true, confidence: 'medium', since: '2009' },
      { name: 'Instagram', category: 'Social', registered: true, confidence: 'medium', since: '2016' },
      { name: 'HubSpot', category: 'Marketing', registered: true, confidence: 'high', since: '2019' },
      { name: 'Apollo.io', category: 'Sales', registered: true, confidence: 'high', since: '2022' },
      { name: 'Canva', category: 'Design', registered: true, confidence: 'medium', since: '2018' },
      { name: 'Adobe', category: 'Creative', registered: true, confidence: 'high', since: '2013' },
      { name: 'Spotify', category: 'Music', registered: true, confidence: 'low', since: '2014' },
      { name: 'GitHub', category: 'Developer', registered: false, confidence: 'high', since: '' }
    ],
    profiles: [
      { network: 'LinkedIn', handle: 'in/marcus-reed-growth', url: 'https://www.linkedin.com/in/marcus-reed-growth', followers: 4120, engagement: '2.8%', topics: 'B2B growth · Demand generation · Brand strategy' },
      { network: 'X (Twitter)', handle: 'marcusreed_ads', url: 'https://x.com/marcusreed_ads', followers: 1860, engagement: '1.4%', topics: 'Marketing · Advertising · Austin events' }
    ],
    career: {
      roles: [
        { title: 'Marketing Director', org: 'Brightpath Media', period: '2022 – Present', desc: 'Owns demand generation and brand strategy for a portfolio of B2B SaaS clients.' },
        { title: 'Senior Marketing Manager', org: 'Tandem Growth Co.', period: '2019 – 2022', desc: 'Managed paid acquisition and lifecycle campaigns across North America.' },
        { title: 'Marketing Manager', org: 'Lumen Digital', period: '2016 – 2019', desc: 'Ran content and SEO programmes for retail and technology clients.' }
      ],
      education: [{ school: 'University of Texas at Austin', degree: 'B.B.A. Marketing', period: '2012 – 2016' }],
      skills: ['Demand Generation', 'Paid Media', 'Brand Strategy', 'Marketing Analytics', 'SEO']
    },
    company: { name: 'Brightpath Media', domain: 'brightpathmedia.com', industry: 'Marketing & advertising agency', size: '11–50 employees', founded: '2015', website: 'https://brightpathmedia.example' },
    mentions: [
      { title: 'Brightpath Media names Marcus Reed marketing director', source: 'Austin Business Ledger', date: '2022-03-10', sentiment: 'positive', snippet: 'The Austin agency promoted Reed to lead its growing demand-generation practice.', url: 'https://austinledger.example/brightpath-reed' },
      { title: 'Brightpath wins regional B2B campaign of the year', source: 'Lone Star Marketing Awards', date: '2024-05-21', sentiment: 'positive', snippet: 'Judges praised the agency’s account-based campaign for a mid-market software client.', url: 'https://lonestarmarketingawards.example/2024-winners' },
      { title: 'Complaints surface over Brightpath Media’s lead-generation texts', source: 'Austin Business Ledger', date: '2025-08-19', sentiment: 'adverse', snippet: 'Several recipients say they were contacted without consent; the agency says vendors handle its outreach lists.', url: 'https://austinledger.example/brightpath-lead-gen-complaints' },
      { title: 'Five questions for Austin’s fast-growing agency scene', source: 'Capital City Business Journal', date: '2025-01-14', sentiment: 'neutral', snippet: 'Marcus Reed on balancing performance marketing with brand building.', url: 'https://capitalcitybj.example/austin-agencies' },
      { title: 'Podcast: the messy middle of B2B attribution', source: 'Growth Notes Podcast', date: '2024-11-02', sentiment: 'neutral', snippet: 'Reed discusses attribution models that actually survive a sales cycle.', url: 'https://growthnotes.example/ep-142' }
    ],
    timeline: [
      { year: '2008', label: 'MySpace account created', verified: true },
      { year: '2012', label: 'LinkedIn profile created', verified: true },
      { year: '2013', label: 'Adobe account created', verified: true },
      { year: '2019', label: 'HubSpot account created', verified: true },
      { year: '2022', label: 'Apollo.io account created', verified: true }
    ]
  },
  {
    email: 'priya.nair@vertexanalytics.io',
    name: 'Priya Nair', role: 'Staff Data Engineer', company: 'Vertex Analytics', location: 'London, UK',
    score: 4.2, confidence: 95,
    exec: [
      'Priya Nair is a Staff Data Engineer at Vertex Analytics in London, with a consistent public footprint across LinkedIn, GitHub and technical community sites. Her email appears in 2 historical breaches (Dropbox 2012, MyFitnessPal 2018) and is registered on 9 platforms.',
      'No adverse media, sanctions or watchlist matches were found, and the public record aligns closely with the professional profile (95% identity match). Overall exposure is low.'
    ],
    recommendation: 'Low-risk profile. A quick hygiene pass is enough: confirm the old Dropbox and MyFitnessPal passwords are no longer used anywhere, and keep two-factor authentication enabled on GitHub and LinkedIn.',
    breaches: [
      { name: 'Dropbox', date: '2012-07-01', accounts: 68000000, classes: ['Email addresses', 'Passwords (hashed)'], severity: 'medium' },
      { name: 'MyFitnessPal', date: '2018-02-01', accounts: 144000000, classes: ['Email addresses', 'Passwords (SHA-1)', 'Usernames'], severity: 'medium' }
    ],
    platforms: [
      { name: 'LinkedIn', category: 'Professional', registered: true, confidence: 'high', since: '2014' },
      { name: 'GitHub', category: 'Developer', registered: true, confidence: 'high', since: '2016' },
      { name: 'Stack Overflow', category: 'Developer', registered: true, confidence: 'high', since: '2017' },
      { name: 'Kaggle', category: 'Data science', registered: true, confidence: 'high', since: '2019' },
      { name: 'Notion', category: 'Productivity', registered: true, confidence: 'medium', since: '2021' },
      { name: 'Figma', category: 'Design', registered: true, confidence: 'low', since: '2022' },
      { name: 'Spotify', category: 'Music', registered: true, confidence: 'low', since: '2015' },
      { name: 'Duolingo', category: 'Learning', registered: true, confidence: 'low', since: '2020' },
      { name: 'Medium', category: 'Publishing', registered: true, confidence: 'medium', since: '2021' },
      { name: 'TikTok', category: 'Social', registered: false, confidence: 'high', since: '' }
    ],
    profiles: [
      { network: 'LinkedIn', handle: 'in/priya-nair-data', url: 'https://www.linkedin.com/in/priya-nair-data', followers: 3210, engagement: '4.1%', topics: 'Data modelling · dbt · Analytics engineering' },
      { network: 'GitHub', handle: 'priyanair', url: 'https://github.com/priyanair', followers: 640, engagement: '—', topics: 'dbt packages · Airflow operators' },
      { network: 'Kaggle', handle: 'priyanair', url: 'https://www.kaggle.com/priyanair', followers: 410, engagement: '—', topics: 'Tabular ML · Forecasting' }
    ],
    career: {
      roles: [
        { title: 'Staff Data Engineer', org: 'Vertex Analytics', period: '2021 – Present', desc: 'Leads the analytics platform team; designed the migration to a layered dbt + Snowflake warehouse.' },
        { title: 'Senior Data Engineer', org: 'Meridian Cloud', period: '2018 – 2021', desc: 'Built streaming ingestion pipelines and internal data quality tooling.' },
        { title: 'Data Analyst', org: 'Kestrel Retail Group', period: '2016 – 2018', desc: 'Delivered forecasting and assortment dashboards for 400+ stores.' }
      ],
      education: [
        { school: 'Imperial College London', degree: 'M.Sc. Data Science', period: '2015 – 2016' },
        { school: 'University of Manchester', degree: 'B.Sc. Computer Science', period: '2012 – 2015' }
      ],
      skills: ['Python', 'dbt', 'Airflow', 'Snowflake', 'Data Modelling']
    },
    company: { name: 'Vertex Analytics', domain: 'vertexanalytics.io', industry: 'Data & analytics consultancy', size: '201–500 employees', founded: '2012', website: 'https://vertexanalytics.example' },
    mentions: [
      { title: 'Scaling dbt at Vertex Analytics: 2,000 models and counting', source: 'The Data Dispatch', date: '2026-02-18', sentiment: 'positive', snippet: 'Priya Nair explains how the team keeps build times under ten minutes with sensible incremental strategies.', url: 'https://datadispatch.example/vertex-dbt-scale' },
      { title: 'London Analytics Meetup — March line-up', source: 'London Analytics Meetup', date: '2026-03-04', sentiment: 'neutral', snippet: 'Staff data engineer Priya Nair presents “Designing data contracts people actually read”.', url: 'https://ldnanalytics.example/meetup-march' },
      { title: 'Open-source release: airflow-contract-checks', source: 'GitHub Trending · Data', date: '2025-07-22', sentiment: 'positive', snippet: 'A small library by Priya Nair that fails Airflow tasks early when upstream data contracts break.', url: 'https://ossweekly.example/airflow-contract-checks' }
    ],
    timeline: [
      { year: '2012', label: 'Dropbox account created', verified: true },
      { year: '2014', label: 'LinkedIn profile created', verified: true },
      { year: '2016', label: 'GitHub account created', verified: true },
      { year: '2018', label: 'MyFitnessPal account created', verified: true },
      { year: '2021', label: 'Notion & Medium accounts created', verified: true }
    ]
  },
  {
    email: 'tom.becker@gmail.com',
    name: 'Tom Becker', role: 'Freelance Photographer & Content Creator', company: 'Self-employed', location: 'Portland, OR',
    score: 8.4, confidence: 84,
    exec: [
      'Tom Becker is a freelance photographer in Portland, Oregon, operating through a personal Gmail address. Because the address is a personal mailbox rather than a company domain, it links to a wider set of consumer accounts (9 platforms) and appears in 5 historical breaches, the most recent being Canva (2019) and LinkedIn (2021).',
      'Public mentions include local gallery features and one consumer complaint thread about delayed print orders. No sanctions or watchlist matches were found. Match confidence is 84% because a common consumer email can attract look-alike records.'
    ],
    recommendation: 'Worth a careful read. The breach list is long because the same personal address has been used for consumer services for over a decade — change reused passwords on high-value accounts first. Read the complaint thread in context; it is a single unresolved commercial dispute, not a regulatory finding.',
    breaches: [
      { name: 'MySpace', date: '2008-01-01', accounts: 360000000, classes: ['Email addresses', 'Passwords', 'Usernames'], severity: 'low' },
      { name: 'Dropbox', date: '2012-07-01', accounts: 68000000, classes: ['Email addresses', 'Passwords (hashed)'], severity: 'medium' },
      { name: 'Adobe', date: '2013-10-04', accounts: 153000000, classes: ['Email addresses', 'Password hints', 'Encrypted passwords', 'Usernames'], severity: 'high' },
      { name: 'Canva', date: '2019-05-24', accounts: 137000000, classes: ['Email addresses', 'Names', 'Passwords (hashed)', 'Usernames'], severity: 'high' },
      { name: 'LinkedIn (scrape)', date: '2021-06-22', accounts: 700000000, classes: ['Email addresses', 'Job titles', 'Phone numbers'], severity: 'medium' }
    ],
    platforms: [
      { name: 'Instagram', category: 'Social', registered: true, confidence: 'high', since: '2014' },
      { name: 'Behance', category: 'Portfolio', registered: true, confidence: 'high', since: '2015' },
      { name: 'Flickr', category: 'Photography', registered: true, confidence: 'high', since: '2013' },
      { name: 'Pinterest', category: 'Social', registered: true, confidence: 'medium', since: '2014' },
      { name: 'Etsy', category: 'Marketplace', registered: true, confidence: 'medium', since: '2018' },
      { name: 'Gumroad', category: 'Marketplace', registered: true, confidence: 'medium', since: '2021' },
      { name: 'Spotify', category: 'Music', registered: true, confidence: 'low', since: '2015' },
      { name: 'Reddit', category: 'Community', registered: true, confidence: 'low', since: '2016' },
      { name: 'Discord', category: 'Community', registered: true, confidence: 'low', since: '2020' },
      { name: 'GitHub', category: 'Developer', registered: false, confidence: 'high', since: '' }
    ],
    profiles: [
      { network: 'Instagram', handle: 'tombecker.frames', url: 'https://www.instagram.com/tombecker.frames', followers: 12400, engagement: '5.2%', topics: 'Film photography · Pacific Northwest landscapes · Weddings' },
      { network: 'Behance', handle: 'tombecker', url: 'https://www.behance.net/tombecker', followers: 3100, engagement: '—', topics: 'Editorial · Product photography' },
      { network: 'Flickr', handle: 'tombeckerphoto', url: 'https://www.flickr.com/photos/tombeckerphoto', followers: 980, engagement: '—', topics: '35mm film · Street photography' }
    ],
    career: {
      roles: [
        { title: 'Freelance Photographer & Content Creator', org: 'Self-employed', period: '2019 – Present', desc: 'Wedding, editorial and product photography for clients across Oregon and Washington.' },
        { title: 'Photo Editor', org: 'Cascade Creative Studio', period: '2016 – 2019', desc: 'Edited campaigns for outdoor and lifestyle brands; ran the studio’s digital asset library.' },
        { title: 'Sales Associate', org: 'Ridgeline Outdoor Co.', period: '2013 – 2016', desc: 'Part-time retail role while completing a photography degree.' }
      ],
      education: [{ school: 'Pacific Northwest College of Art', degree: 'B.F.A. Photography', period: '2009 – 2013' }],
      skills: ['Editorial Photography', 'Lightroom', 'Studio Lighting', 'Retouching', 'Content Strategy']
    },
    company: { name: 'Self-employed', domain: 'gmail.com', industry: 'Personal mailbox (free provider)', size: '—', founded: '—', website: '' },
    mentions: [
      { title: 'Through the lens: five Portland photographers to watch', source: 'Willamette Arts Quarterly', date: '2025-09-30', sentiment: 'positive', snippet: 'Tom Becker’s moody film work captures the coast in a way that feels both nostalgic and immediate.', url: 'https://willamettearts.example/five-portland-photographers' },
      { title: '“Rainlight” — group exhibition at the Alberta Street Gallery', source: 'Alberta Street Gallery', date: '2025-04-12', sentiment: 'neutral', snippet: 'Featured artists include Tom Becker, Naomi Ito and Luis Cervantes.', url: 'https://albertastreetgallery.example/rainlight' },
      { title: 'Consumer complaints: delayed print orders from local photography studio', source: 'Consumer Watch PDX', date: '2024-11-03', sentiment: 'adverse', snippet: 'Three buyers say canvas prints took more than four months to arrive; the photographer points to supplier backlogs.', url: 'https://consumerwatchpdx.example/delayed-print-orders' },
      { title: 'Behind the prints: how a local photographer ships nationwide', source: 'Portland Maker Journal', date: '2024-06-15', sentiment: 'neutral', snippet: 'Tom Becker explains his print-on-demand workflow and why he still proofs every colour himself.', url: 'https://makermag.example/tom-becker-workflow' }
    ],
    timeline: [
      { year: '2008', label: 'MySpace account created', verified: true },
      { year: '2013', label: 'Flickr account created', verified: true },
      { year: '2014', label: 'Instagram & Pinterest accounts created', verified: true },
      { year: '2018', label: 'Etsy shop registered', verified: true },
      { year: '2021', label: 'Gumroad account created', verified: true }
    ]
  }
];

function pickPersona(email) {
  const e = normalizeEmail(email);
  const exact = PERSONAS.find(p => p.email === e);
  if (exact) return exact;
  return PERSONAS[hashStr(e) % PERSONAS.length];
}

function domainFromEmail(email) {
  const domain = emailDomain(email);
  const label = domain.split('.')[0] || 'company';
  return { domain, companyName: titleCase(label), isFree: isFreeDomain(domain) };
}

// ---------------------------------------------------------------------------
// peek(): lightweight free "preliminary scan" data (counts only)
// ---------------------------------------------------------------------------
export function peek(email) {
  const e = normalizeEmail(email);
  const p = pickPersona(e);
  const { domain, companyName, isFree } = domainFromEmail(e);
  const registered = p.platforms.filter(x => x.registered).length;
  const adverse = p.mentions.filter(m => m.sentiment === 'adverse').length;
  const sources = [
    { key: 'pdl', ok: true },
    { key: 'hunter', ok: !isFree },
    { key: 'gravatar', ok: p.profiles.length > 0 },
    { key: 'hibp', ok: p.breaches.length > 0 },
    { key: 'sanctions', ok: true },
    { key: 'web', ok: p.mentions.length > 0 }
  ];
  const found = sources.filter(s => s.ok).length;
  const total = p.breaches.length + registered + p.mentions.length + 3;
  return {
    email: e,
    personaName: p.name,
    firstName: p.name.split(' ')[0],
    lastName: p.name.split(' ').slice(1).join(' '),
    companyName: isFree ? null : companyName,
    domain,
    isFree,
    counts: {
      breaches: p.breaches.length,
      platforms: registered,
      mentions: p.mentions.length,
      adverse,
      sources: total,
      categories: found
    },
    flagged: {
      breaches: p.breaches.slice(0, 3).map(b => ({ name: b.name, date: b.date, severity: b.severity })),
      platforms: p.platforms.filter(x => x.registered).slice(0, 4).map(x => x.name)
    },
    confidence: p.confidence,
    sources
  };
}

// ---------------------------------------------------------------------------
// buildReport(): the full paid report
// ---------------------------------------------------------------------------
export function buildReport(email, opts = {}) {
  const e = normalizeEmail(email);
  const p = pickPersona(e);
  const { domain, companyName, isFree } = domainFromEmail(e);
  const emailType = isFree ? 'personal' : 'work';
  const company = { ...p.company };
  const roles = p.career.roles.map(r => ({ ...r }));
  if (!isFree && domain !== p.company.domain) {
    company.name = companyName;
    company.domain = domain;
    company.industry = 'Organization at ' + domain;
    company.website = 'https://' + domain;
    roles[0].org = companyName;
  } else {
    company.domain = domain;
  }
  const registeredPlatforms = p.platforms.filter(x => x.registered).length;
  const adverse = p.mentions.filter(m => m.sentiment === 'adverse').length;
  const totalSources = p.breaches.length + registeredPlatforms + p.mentions.length + 4;
  const sources = [
    { n: 1, label: 'People Data Labs — identity & career graph', url: 'https://www.peopledatalabs.com' },
    { n: 2, label: 'Hunter.io — domain intelligence', url: 'https://hunter.io' },
    { n: 3, label: 'Gravatar — public profile', url: 'https://gravatar.com' },
    { n: 4, label: 'Have I Been Pwned — breach index', url: 'https://haveibeenpwned.com' },
    { n: 5, label: 'OpenSanctions — watchlists', url: 'https://www.opensanctions.org' },
    ...p.mentions.map((m, i) => ({ n: 6 + i, label: `${m.source} — ${m.title}`, url: m.url }))
  ];
  const riskSignals = [];
  if (p.breaches.length) riskSignals.push({ type: p.breaches.length >= 4 ? 'warn' : 'warn', key: 'breach', n: p.breaches.length });
  if (emailType === 'personal') riskSignals.push({ type: 'warn', key: 'personal' });
  if (adverse) riskSignals.push({ type: 'danger', key: 'adverse', n: adverse });
  riskSignals.push({ type: 'info', key: 'highMatch', n: p.confidence, m: Math.max(4, Math.round(p.confidence / 9)) });

  return {
    email: e,
    locale: opts.locale || 'en',
    createdAt: opts.createdAt || Date.now(),
    sample: !!opts.sample,
    confidence: p.confidence,
    score: p.score,
    person: {
      name: p.name,
      initials: initialsOf(p.name),
      role: p.role,
      company: company.name,
      location: p.location,
      domain,
      emailType
    },
    company,
    counts: {
      breaches: p.breaches.length,
      platforms: registeredPlatforms,
      mentions: p.mentions.length,
      adverse,
      sources: totalSources
    },
    riskSignals,
    exec: p.exec,
    recommendation: p.recommendation,
    breaches: p.breaches,
    platforms: p.platforms,
    profiles: p.profiles,
    career: { roles, education: p.career.education, skills: p.career.skills },
    mentions: p.mentions,
    timeline: p.timeline,
    sanctions: { clear: true, lists: ['OFAC SDN', 'EU Consolidated', 'UN Security Council', 'UK HMT', 'PEP registry'] },
    sources
  };
}

export function demoReport() {
  const rep = buildReport(DEMO_EMAIL, { sample: true });
  rep.createdAt = Date.now();
  return rep;
}

// ---------------------------------------------------------------------------
// Chat with report (rule-based mock)
// ---------------------------------------------------------------------------
export function chatAnswer(r, message) {
  const q = String(message || '').toLowerCase();
  const p = r.person;
  const has = (...words) => words.some(w => q.includes(w));

  if (has('breach', 'leak', 'password', 'pwned', 'hacked', 'data exposure')) {
    if (!r.breaches.length) return `Good news — this email does not appear in any known breach in Have I Been Pwned. Still, keep unique passwords and two-factor authentication on your main accounts.`;
    const top = r.breaches.slice().sort((a, b) => (b.severity === 'high') - (a.severity === 'high'))[0];
    const list = r.breaches.map(b => `• ${b.name} (${new Date(b.date).getFullYear()}) — ${b.classes.slice(0, 3).join(', ')}`).join('\n');
    return `This email appears in ${r.breaches.length} breach${r.breaches.length > 1 ? 'es' : ''}:\n${list}\n\nWhat to do: change any reused password (start with ${top.name}), turn on two-factor authentication for email and cloud accounts, and treat messages quoting leaked details as phishing.`;
  }
  if (has('identity', 'verify', 'real', 'match', 'confiden', 'who is', 'accurate')) {
    return `Identity match confidence is ${r.confidence}% (${r.confidence >= 90 ? 'high' : 'moderate'}). The profile resolves to ${p.name}, ${p.role} at ${p.company} in ${p.location}. Evidence comes from the professional profile graph, the email domain (${p.domain}) and ${r.profiles.length} public profile${r.profiles.length > 1 ? 's' : ''}. ${r.confidence >= 90 ? 'The record is internally consistent.' : 'With a moderately common address, treat look-alike records with care — open the cited sources to confirm.'}`;
  }
  if (has('platform', 'account', 'registered', 'sign up', 'signed up', 'which sites', 'where is')) {
    const on = r.platforms.filter(x => x.registered).map(x => x.name);
    return `This email is linked to ${on.length} platforms: ${on.join(', ')}. Highest-confidence registrations are ${r.platforms.filter(x => x.registered && x.confidence === 'high').map(x => x.name).slice(0, 4).join(', ')}. Lower-confidence matches are inferred from registration checks and may be false positives.`;
  }
  if (has('career', 'job', 'work', 'company', 'employ', 'role', 'education', 'school', 'experience')) {
    const roles = r.career.roles.map(x => `• ${x.title} — ${x.org} (${x.period})`).join('\n');
    return `Career snapshot for ${p.name}:\n${roles}\n\nCompany: ${r.company.name} (${r.company.domain}) — ${r.company.industry}, ${r.company.size}. Education: ${r.career.education.map(e => `${e.degree}, ${e.school}`).join('; ')}.`;
  }
  if (has('mention', 'news', 'web', 'press', 'adverse', 'media', 'article', 'negative', 'complaint')) {
    if (!r.mentions.length) return 'No public web or news mentions were matched to this identity.';
    const adv = r.mentions.filter(m => m.sentiment === 'adverse');
    return `${r.mentions.length} public mention${r.mentions.length > 1 ? 's were' : ' was'} matched: ${r.mentions.filter(m => m.sentiment !== 'adverse').length} neutral or positive and ${adv.length} adverse. ${adv.length ? `The adverse item to read in context is “${adv[0].title}” (${adv[0].source}). It concerns a specific dispute — open the source before relying on it.` : 'No adverse media records were found.'}`;
  }
  if (has('sanction', 'watchlist', 'pep', 'ofac', 'political')) {
    return `Sanctions & PEP screening is clear: no matches across ${r.sanctions.lists.length} lists (${r.sanctions.lists.join(', ')}).`;
  }
  if (has('risk', 'summary', 'summarize', 'summarise', 'overall', 'safe', 'trust', 'should i')) {
    const top = [];
    if (r.breaches.length) top.push(`${r.breaches.length} data breach${r.breaches.length > 1 ? 'es' : ''} (most severe: ${r.breaches.find(b => b.severity === 'high')?.name || r.breaches[0].name})`);
    if (r.counts.adverse) top.push(`${r.counts.adverse} adverse media mention`);
    if (p.emailType === 'personal') top.push('a personal mailbox tied to consumer accounts');
    return `Main risks for this email:\n${top.map(x => '• ' + x).join('\n') || '• None significant'}\n\nExposure score: ${r.score}/10. Identity match: ${r.confidence}%. Sanctions/PEP: clear. Recommendation: ${r.recommendation}`;
  }
  if (has('score', 'exposure')) {
    return `The exposure score is ${r.score}/10 — ${r.score >= 7 ? 'high: a lot of this person’s data is publicly visible.' : r.score >= 5 ? 'moderate: mostly legacy breach data and normal public profiles.' : 'low: the public footprint is small and consistent.'} It is driven by ${r.breaches.length} breach record${r.breaches.length === 1 ? '' : 's'}, ${r.counts.platforms} registered platforms and ${r.counts.mentions} public mentions.`;
  }
  if (has('email', 'domain', 'who owns', 'mailbox')) {
    return `${r.email} is a ${p.emailType === 'work' ? `work address on ${p.domain}` : `personal address on ${p.domain}`}. Domain intelligence: ${r.company.industry}${r.company.website ? ' · ' + r.company.website : ''}.`;
  }
  return `Based on this report: ${p.name} is a ${p.role} at ${p.company} with an identity match of ${r.confidence}%. The email appears in ${r.breaches.length} breach${r.breaches.length === 1 ? '' : 'es'} and is linked to ${r.counts.platforms} platforms. Ask me about risks, breaches, accounts, career, mentions or sanctions.`;
}
