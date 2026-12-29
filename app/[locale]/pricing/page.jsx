import PricingView from '@/components/PricingView';
import { pageMetadata } from '@/lib/seo';
import { getDictionary, makeT } from '@/lib/i18n';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = makeT(getDictionary(locale));
  return pageMetadata(locale, { title: t('meta.pricing.title'), desc: t('pricing.sub'), rest: '/pricing' });
}

export default function PricingPage() {
  return <PricingView />;
}
