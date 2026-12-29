import '../globals.css';
import { notFound } from 'next/navigation';
import { LOCALE_CODES, isLocale, localeMeta, getDictionary } from '@/lib/i18n';
import { siteMetadata } from '@/lib/seo';
import { I18nProvider } from '@/components/I18nProvider';
import { ToastProvider } from '@/components/ToastProvider';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALE_CODES.map(locale => ({ locale }));
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b1220'
};

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return siteMetadata(locale);
}

export default async function LocaleLayout({ children, params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const meta = localeMeta(locale);
  const dict = getDictionary(locale);

  return (
    <html lang={locale} dir={meta.dir} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <a className="skip-link" href="#view">Skip to content</a>
        <div id="app">
          <I18nProvider locale={locale} dict={dict}>
            <ToastProvider>
              <Header />
              <main id="view" tabIndex={-1}>{children}</main>
              <Footer />
            </ToastProvider>
          </I18nProvider>
        </div>
      </body>
    </html>
  );
}
