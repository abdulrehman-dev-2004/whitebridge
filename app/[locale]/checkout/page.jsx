import CheckoutView from '@/components/checkout/CheckoutView';
import { pageMetadata } from '@/lib/seo';
import { getDictionary, makeT } from '@/lib/i18n';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = makeT(getDictionary(locale));
  return pageMetadata(locale, { title: t('meta.checkout.title'), desc: t('checkout.sub'), alternates: false, noindex: true });
}

export default async function CheckoutPage({ searchParams }) {
  const sp = await searchParams;
  const plan = typeof sp?.plan === 'string' ? sp.plan : 'sub';
  const email = typeof sp?.email === 'string' ? sp.email : '';
  const next = typeof sp?.next === 'string' ? sp.next : '';
  return <CheckoutView planParam={plan} emailParam={email} nextParam={next} />;
}
