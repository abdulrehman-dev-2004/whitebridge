import { redirect } from 'next/navigation';
import ScanView from '@/components/scan/ScanView';
import { pageMetadata } from '@/lib/seo';
import { getDictionary, makeT } from '@/lib/i18n';
import { isValidEmail, normalizeEmail } from '@/lib/mock';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = makeT(getDictionary(locale));
  return pageMetadata(locale, { title: t('meta.scan.title'), desc: t('scan.sub', { email: '' }), alternates: false, noindex: true });
}

export default async function ScanPage({ params, searchParams }) {
  const { locale } = await params;
  const sp = await searchParams;
  const email = normalizeEmail(typeof sp?.email === 'string' ? sp.email : '');
  if (!email || !isValidEmail(email)) redirect(`/${locale}`);
  return <ScanView email={email} />;
}
