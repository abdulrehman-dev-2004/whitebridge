import HomeView from '@/components/home/HomeView';
import { pageMetadata } from '@/lib/seo';
import { getDictionary, makeT } from '@/lib/i18n';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = makeT(getDictionary(locale));
  return pageMetadata(locale, { title: t('meta.home.title'), desc: t('meta.home.desc'), rest: '' });
}

export default function HomePage() {
  return <HomeView />;
}
