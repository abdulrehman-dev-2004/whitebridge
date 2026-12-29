import OptOutView from '@/components/OptOutView';
import { pageMetadata } from '@/lib/seo';
import { getDictionary, makeT } from '@/lib/i18n';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = makeT(getDictionary(locale));
  return pageMetadata(locale, { title: t('meta.optout.title'), desc: t('optout.sub'), rest: '/opt-out' });
}

export default function OptOutPage() {
  return <OptOutView />;
}
