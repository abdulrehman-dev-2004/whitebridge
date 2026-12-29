import AuthView from '@/components/AuthView';
import { pageMetadata } from '@/lib/seo';
import { getDictionary, makeT } from '@/lib/i18n';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = makeT(getDictionary(locale));
  return pageMetadata(locale, { title: t('meta.signin.title'), desc: t('auth.signinSub'), rest: '/login', noindex: true });
}

export default function LoginPage() {
  return <AuthView mode="signin" />;
}
