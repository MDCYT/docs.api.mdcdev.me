import { notFound } from 'next/navigation';
import { specSync, NAV_GROUPS, allOps, tagOps } from '../../lib/spec';
import { getDict } from '../../i18n';
import { NavShell, type NavGroupData } from '../../components/NavShell';
import type { SearchItem } from '../../components/SearchBox';
import type { Lang } from '../../lib/spec';

export function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'es' }];
}

export default async function LangLayout({ children, params }: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (lang !== 'en' && lang !== 'es') notFound();
  const L = lang as Lang;
  const dict = getDict(L);
  const spec = specSync(L);

  const ops = allOps(spec);
  const searchIndex: SearchItem[] = ops.map(({ method, path, op, tag }) => ({
    slug: tag['x-slug'],
    operationId: op.operationId,
    method,
    path,
    summary: op.summary,
    tag: tag['x-displayName'],
  }));

  // Services not listed in NAV_GROUPS still show up, each as its own group before Meta
  const grouped = new Set(NAV_GROUPS.flatMap((g) => g.slugs));
  const extraGroups = spec.tags
    .filter((t) => !grouped.has(t['x-slug']))
    .map((t) => ({ label: t['x-displayName'] ?? t.name, slugs: [t['x-slug']] }));
  const groups = [...NAV_GROUPS.slice(0, -1), ...extraGroups, ...NAV_GROUPS.slice(-1)];

  const navGroups: NavGroupData[] = groups.map((g) => ({
    label: g.label,
    tags: g.slugs
      .map((s) => spec.tags.find((t) => t['x-slug'] === s))
      .filter((t): t is NonNullable<typeof t> => Boolean(t))
      .map((t) => ({
        slug: t['x-slug'],
        name: t.name,
        displayName: t['x-displayName'],
        legacy: t.name.includes('legacy'),
        ops: tagOps(spec, t.name).map(({ method, op }) => ({
          operationId: op.operationId,
          method,
          summary: op.summary,
        })),
      })),
  })).filter((g) => g.tags.length > 0);

  return (
    <div className="shell">
      <NavShell lang={L} dict={dict} searchIndex={searchIndex} navGroups={navGroups} />
      <main className="main" id="main">
        <div className="content">{children}</div>
      </main>
    </div>
  );
}
