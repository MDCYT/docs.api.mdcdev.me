import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getSpec, specSync, tagOps, type Lang } from '../../../lib/spec';
import { getDict } from '../../../i18n';
import { renderMarkdown } from '../../../lib/markdown';
import { OperationSection } from '../../../components/Operation';

export const revalidate = 3600;

export function generateStaticParams() {
  const slugs = specSync('en').tags.map((t) => t['x-slug']);
  return ['en', 'es'].flatMap((lang) => slugs.map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const tag = specSync(lang as Lang).tags.find((t) => t['x-slug'] === slug);
  if (!tag) return {};
  return {
    title: tag['x-displayName'],
    description: tag.description,
    alternates: { languages: { en: `/en/${slug}`, es: `/es/${slug}` } },
  };
}

export default async function ServicePage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (lang !== 'en' && lang !== 'es') notFound();
  const L = lang as Lang;
  const dict = getDict(L);
  const spec = await getSpec(L);
  const tag = spec.tags.find((t) => t['x-slug'] === slug);
  if (!tag) notFound();
  const ops = tagOps(spec, tag.name);

  return (
    <>
      <h1>{tag['x-displayName']}</h1>
      <div className="desc">{renderMarkdown(tag.description)}</div>
      {tag.name.includes('legacy') && <div className="legacy-note">{dict.deprecated}</div>}
      {ops.map((entry) => (
        <OperationSection key={`${entry.method} ${entry.path}`} entry={entry} dict={dict} lang={L} />
      ))}
    </>
  );
}
