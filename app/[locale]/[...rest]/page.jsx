import { notFound } from 'next/navigation';
import { getDictionary, makeT } from '@/lib/i18n';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = makeT(getDictionary(locale));
  return { title: { absolute: `404 — ${t('common.brand')}` }, robots: { index: false, follow: true } };
}

// Any unknown path under a locale renders the localized 404 page.
export default function CatchAll() {
  notFound();
}
