import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDict } from '../../../i18n';
import { renderMarkdown } from '../../../lib/markdown';
import { legalEn, legalEs } from '../../../content/legal';
import type { Lang } from '../../../lib/spec';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== 'en' && lang !== 'es') notFound();
  return { title: getDict(lang as Lang).legal };
}

export default async function LegalPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== 'en' && lang !== 'es') notFound();
  const md = (lang as Lang) === 'es' ? legalEs : legalEn;
  return <article className="desc">{renderMarkdown(md)}</article>;
}
