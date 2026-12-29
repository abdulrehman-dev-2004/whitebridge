import AuthView from '@/components/AuthView';
import { pageMetadata } from '@/lib/seo';
import { getDictionary, makeT } from '@/lib/i18n';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = makeT(getDictionary(locale));
  return pageMetadata(locale, { title: t('meta.signup.title'), desc: t('auth.signupSub'), rest: '/signup', noindex: true });
}

export default function SignupPage() {
  return <AuthView mode="signup" />;
}
