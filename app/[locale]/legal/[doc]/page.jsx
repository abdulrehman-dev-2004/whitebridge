import { notFound } from 'next/navigation';
import LegalView from '@/components/legal/LegalView';
import { pageMetadata } from '@/lib/seo';
import { getDictionary, makeT } from '@/lib/i18n';
import { DOCS } from '@/lib/legalContent';

const DOC_IDS = ['privacy', 'terms', 'cookies', 'trust'];

export function generateStaticParams() {
  return DOC_IDS.map(doc => ({ doc }));
}

export async function generateMetadata({ params }) {
  const { locale, doc } = await params;
  const t = makeT(getDictionary(locale));
  const key = DOCS[doc] ? doc : 'privacy';
  return pageMetadata(locale, {
    title: `${t(`legal.${key}.title`)} — ${t('common.brand')}`,
    desc: t('legal.langNote'),
    rest: `/legal/${key}`
  });
}

export default async function LegalPage({ params }) {
  const { doc } = await params;
  if (!DOCS[doc]) notFound();
  return <LegalView doc={doc} />;
}
