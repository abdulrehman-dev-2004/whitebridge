import ReportView from '@/components/report/ReportView';
import { pageMetadata } from '@/lib/seo';
import { getDictionary, makeT } from '@/lib/i18n';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = makeT(getDictionary(locale));
  return pageMetadata(locale, { title: t('meta.report.title'), desc: t('report.footerNote'), alternates: false, noindex: true });
}

export default async function ReportPage({ params }) {
  const { id } = await params;
  return <ReportView id={decodeURIComponent(id)} />;
}
