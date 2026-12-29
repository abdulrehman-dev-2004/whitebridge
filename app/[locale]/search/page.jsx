import SearchView from '@/components/search/SearchView';
import { pageMetadata } from '@/lib/seo';
import { getDictionary, makeT } from '@/lib/i18n';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = makeT(getDictionary(locale));
  return pageMetadata(locale, { title: t('meta.search.title'), desc: t('search.lockedDesc'), alternates: false, noindex: true });
}

export default async function SearchPage({ searchParams }) {
  const sp = await searchParams;
  const email = typeof sp?.email === 'string' ? sp.email : '';
  return <SearchView email={email} />;
}
