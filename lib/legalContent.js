// Legal document content (English — kept in English for legal accuracy across locales)
export const DOCS = {
  privacy: {
    sections: [
      {
        id: 'overview',
        h: '1. Overview',
        html: `<p>MailScope ("we", "us") provides an email-first people and reputation lookup service. This policy explains which personal data we process, why we process it, where it comes from and the rights you have. It applies to visitors, customers and to individuals whose email address appears in a generated report.</p>
        <p>MailScope is the controller for the personal data described here. Contact us about privacy at <a href="mailto:privacy@mailscope.example">privacy@mailscope.example</a>.</p>`
      },
      {
        id: 'data-we-process',
        h: '2. Data we process',
        html: `<ul>
          <li><strong>Account &amp; billing data</strong> — email address, name, hashed password, plan and payment metadata (we never store full card numbers; payments are handled by our merchant of record).</li>
          <li><strong>Search &amp; report data</strong> — the email address you search, the report generated for it, and your language/locale preference.</li>
          <li><strong>Usage &amp; technical data</strong> — IP address, device and browser information, pages viewed, used for security, rate limiting and product analytics.</li>
          <li><strong>Communications</strong> — emails you send to support or privacy contacts.</li>
        </ul>`
      },
      {
        id: 'lawful-basis',
        h: '3. Why we are allowed to process it',
        html: `<ul>
          <li><strong>Contract</strong> — to create your account, deliver reports you purchase and provide customer support.</li>
          <li><strong>Legitimate interests</strong> — to prevent abuse and fraud, secure the service, improve our product and produce reports about publicly available information. We balance these interests against your rights and offer an easy opt-out.</li>
          <li><strong>Legal obligations</strong> — tax, accounting and lawful requests from authorities.</li>
          <li><strong>Consent</strong> — where required (for example, optional marketing or analytics cookies).</li>
        </ul>`
      },
      {
        id: 'sources',
        h: '4. Where report data comes from',
        html: `<p>Reports combine licensed and publicly available sources, including identity and career data providers, domain intelligence providers, public avatar profiles, breach-notification indexes, public sanctions and PEP watchlists, public web and news search results, and best-effort account-registration checks. We do not access private accounts, bypass logins or use stolen data sets.</p>
        <p>Data is processed by sub-processors only as needed to run the service: <em>People Data Labs, Hunter.io, Gravatar, Have I Been Pwned, OpenSanctions, search API providers, our cloud hosting, email delivery and payment providers, and our AI model provider.</em> A current list is available on request.</p>`
      },
      {
        id: 'retention',
        h: '5. Retention',
        html: `<ul>
          <li>Generated reports are accessible for <strong>30 days</strong> and are then deleted automatically.</li>
          <li>Raw provider results used to build a report are cached for no longer than <strong>24 hours</strong>.</li>
          <li>Account and billing records are kept while your account is active and for as long as tax and accounting law requires.</li>
          <li>Opt-out entries are kept indefinitely so that we can honour your request.</li>
        </ul>`
      },
      {
        id: 'rights',
        h: '6. Your rights',
        html: `<p>Depending on where you live (for example under the GDPR or CCPA/CPRA), you may have the right to: access the personal data we hold about you; correct inaccurate data; request erasure; restrict or object to processing; data portability; and withdraw consent at any time. You also have the right to lodge a complaint with your local data protection authority.</p>
        <p>If you want your email address removed from MailScope, use our <a href="/en/opt-out">opt-out &amp; data removal form</a> or email <a href="mailto:privacy@mailscope.example">privacy@mailscope.example</a>. We respond within 30 days.</p>
        <div class="callout">MailScope is not a consumer reporting agency. Our reports may not be used for employment, credit, insurance, housing, tenant screening or any other eligibility decision.</div>`
      },
      {
        id: 'security',
        h: '7. Security &amp; international transfers',
        html: `<p>We use encryption in transit, access controls, rate limiting and the principle of least privilege. Where personal data is transferred outside your country, we rely on appropriate safeguards such as standard contractual clauses. No system is perfectly secure, and we cannot guarantee absolute security of data transmitted over the internet.</p>`
      },
      {
        id: 'contact',
        h: '8. Contact',
        html: `<p>Questions or requests: <a href="mailto:privacy@mailscope.example">privacy@mailscope.example</a>. We aim to reply within 30 days and will tell you if we need more time.</p>`
      }
    ]
  },

  terms: {
    sections: [
      {
        id: 'acceptance',
        h: '1. Acceptance of these terms',
        html: `<p>By accessing MailScope or purchasing a report you agree to these Terms of Service. If you do not agree, do not use the service. You must be at least 18 years old and legally able to enter into this agreement.</p>`
      },
      {
        id: 'service',
        h: '2. The service',
        html: `<p>MailScope produces an automated report that summarises publicly available and licensed information connected to an email address — such as breach exposure, linked accounts, professional signals and public mentions. Reports are generated in minutes, remain viewable for 30 days and are then deleted.</p>
        <p>We may modify, suspend or discontinue features at any time. We do not guarantee that any specific data source, section or field will be available for every email address.</p>`
      },
      {
        id: 'not-consumer-report',
        h: '3. Not a consumer report — permitted use',
        html: `<p>MailScope is <strong>not</strong> a consumer reporting agency under the Fair Credit Reporting Act or any similar law. Reports may not be used to determine eligibility for: employment, promotion, credit, insurance, housing or tenancy, education, healthcare or any other regulated purpose. You agree not to use the service for stalking, harassment, doxing, discrimination, identity theft or any unlawful activity.</p>
        <div class="callout">Reports describe public information as recorded by third parties. Public data can be incomplete or outdated, and AI summarisation can introduce errors. Always verify important facts against the cited sources before acting.</div>`
      },
      {
        id: 'accounts',
        h: '4. Accounts &amp; acceptable use',
        html: `<p>You are responsible for keeping your login credentials confidential and for all activity under your account. You agree not to: scrape or resell reports; attempt to bypass payment, rate limits or access controls; run automated bulk lookups; upload malicious code; impersonate others; or use the service to violate the privacy rights of others.</p>`
      },
      {
        id: 'payments',
        h: '5. Prices, credits, subscriptions &amp; refunds',
        html: `<ul>
          <li>Prices are shown at checkout in USD and are subject to change; taxes/VAT are determined by our merchant of record based on your location.</li>
          <li><strong>Credits</strong> unlock one full report each and expire 30 days after purchase. Subscription plans renew automatically each billing period until cancelled and include the number of reports shown at checkout.</li>
          <li>You can cancel a subscription at any time from your account; cancellation stops future renewals and access continues to the end of the paid period.</li>
          <li><strong>Private customers in the EU/UK</strong> have a 30-day right of withdrawal. Outside that, if a report is materially inaccurate or fails to generate, contact support within 7 days for a re-run or refund.</li>
        </ul>`
      },
      {
        id: 'ai',
        h: '6. AI-generated content',
        html: `<p>Reports include AI-written summaries and an AI chat feature. AI outputs may be inaccurate, incomplete or misinterpreted. They are provided for information only and are not legal, financial or professional advice. You are responsible for decisions you make based on a report.</p>`
      },
      {
        id: 'ip',
        h: '7. Intellectual property',
        html: `<p>The MailScope name, interface, design, software and report format are owned by MailScope or its licensors. You may view, share and download reports you purchased for personal or internal business use. Reselling reports or using them as the subject of a commercial transaction is prohibited. Third-party trademarks belong to their respective owners and their use does not imply endorsement.</p>`
      },
      {
        id: 'liability',
        h: '8. Limitation of liability',
        html: `<p>To the fullest extent permitted by law, MailScope is not liable for indirect, incidental or consequential damages, or for decisions made in reliance on a report. Our total liability for any claim relating to the service is limited to the amount you paid us in the 12 months before the claim. Nothing in these terms limits liability that cannot be limited by law.</p>`
      },
      {
        id: 'termination',
        h: '9. Suspension &amp; termination',
        html: `<p>We may suspend or close accounts that breach these terms or create legal or security risk. You may stop using the service and delete your account at any time by contacting us.</p>`
      },
      {
        id: 'law',
        h: '10. Governing law &amp; changes',
        html: `<p>These terms are governed by the laws of the Republic of Lithuania, without prejudice to mandatory consumer protections in your country of residence. We will give at least 14 days' notice by email before material changes take effect. Questions: <a href="mailto:support@mailscope.example">support@mailscope.example</a>.</p>`
      }
    ]
  },

  cookies: {
    sections: [
      {
        id: 'what',
        h: '1. What are cookies?',
        html: `<p>Cookies and similar technologies (local storage, pixels) are small pieces of data stored on your device. They let a website remember your choices and understand how it is used. Certain features of MailScope work without cookies, but your language preference and signed-in state rely on browser storage.</p>`
      },
      {
        id: 'types',
        h: '2. Categories we use',
        html: `<ul>
          <li><strong>Essential</strong> — required for the service to work: security, fraud prevention, load balancing, remembering your session and language.</li>
          <li><strong>Preferences</strong> — remember settings such as your language or display choices.</li>
          <li><strong>Analytics</strong> — aggregated statistics about how visitors use the site so we can improve it.</li>
          <li><strong>Marketing</strong> — optional, used only with consent to measure advertising and show relevant offers.</li>
        </ul>`
      },
      {
        id: 'manage',
        h: '3. Managing cookies',
        html: `<p>You can accept, reject or delete cookies through your browser settings and clear local storage at any time. Blocking essential storage may prevent sign-in or checkout from working. In the European Economic Area and UK we ask for consent before placing non-essential cookies.</p>`
      },
      {
        id: 'third',
        h: '4. Third-party tools',
        html: `<p>We may use privacy-respecting analytics and payment providers that set their own cookies on checkout pages. We do not sell personal data. More detail about processing is in our <a href="/en/legal/privacy">privacy policy</a>.</p>`
      }
    ]
  },

  trust: {
    sections: [
      {
        id: 'how',
        h: 'How MailScope works',
        html: `<p><strong>MailScope is developed by MailScope, a company that turns scattered online information into clear, structured insights.</strong> We provide on-demand summaries of publicly available online data to help people understand what exists about an email address on the open internet.</p>
        <p>MailScope functions like a search engine. It looks only at publicly visible information, gathers links and creates a readable overview. Some results include AI-generated interpretations, and because online data can change or be incomplete, output may not always be accurate.</p>`
      },
      {
        id: 'steps',
        h: 'Three steps',
        html: `<p><strong>1 — Collecting public sources.</strong> We locate publicly available information from licensed data providers, public indexes and the open web.</p>
        <p><strong>2 — Linking the data.</strong> We group the public records we found and attach a confidence score. No decisions are made at this point.</p>
        <p><strong>3 — Turning it into a report.</strong> AI reads the gathered data and prepares a simple summary so you do not have to sift through multiple pages yourself.</p>`
      },
      {
        id: 'not-store',
        h: 'What we never do',
        html: `<ul>
          <li>We never access private accounts, bypass logins or purchase stolen data.</li>
          <li>We do not score people for credit, employment, insurance or housing decisions.</li>
          <li>We do not sell your personal data.</li>
          <li>We do not provide reports for email addresses on our opt-out list.</li>
        </ul>`
      },
      {
        id: 'retention',
        h: 'Data retention',
        html: `<p>Generated reports are kept for <strong>30 days</strong> so you can reopen them without paying again, then deleted automatically. Raw provider results in our cache live for no more than <strong>24 hours</strong>. To delete a report sooner, or to remove an email from future searches, use the <a href="/en/opt-out">opt-out form</a> or contact <a href="mailto:privacy@mailscope.example">privacy@mailscope.example</a>.</p>`
      },
      {
        id: 'fcra',
        h: 'Not a consumer reporting agency',
        html: `<p>MailScope is <strong>not a consumer reporting agency</strong> as defined by the Fair Credit Reporting Act (FCRA). The information in our reports cannot be used for decisions related to employment, housing, credit, insurance or any other legally regulated "permitted purpose".</p>
        <p>This notice is published because direct notification to every data subject would involve disproportionate effort due to the large number of individuals and the lack of direct contact details. We have assessed reasonable alternatives and chosen this public notice.</p>`
      },
      {
        id: 'rights',
        h: 'Your rights',
        html: `<p>We process personal data in line with the General Data Protection Regulation (GDPR). You have the right to access, rectify, erase, restrict or object to processing, and to lodge a complaint with your local supervisory authority. Categories of data we process about users include identification and contact details, technical and usage data, and communications. See our <a href="/en/legal/privacy">privacy policy</a> for details.</p>`
      }
    ]
  }
};
