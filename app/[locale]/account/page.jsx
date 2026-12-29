import AccountView from '@/components/AccountView';
import { pageMetadata } from '@/lib/seo';
import { getDictionary, makeT } from '@/lib/i18n';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = makeT(getDictionary(locale));
  return pageMetadata(locale, { title: t('meta.account.title'), desc: t('account.sub'), rest: '/account', noindex: true });
}

export default function AccountPage() {
  return <AccountView />;
}
