import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getSpec, tagOps, responseExample, BASE_URL, type Lang } from '../../lib/spec';
import { getDict } from '../../i18n';
import { renderMarkdown } from '../../lib/markdown';
import { JsonBlock } from '../../components/JsonBlock';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== 'en' && lang !== 'es') notFound();
  const dict = getDict(lang as Lang);
  return {
    title: dict.home,
    alternates: { languages: { en: '/en', es: '/es' } },
  };
}

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== 'en' && lang !== 'es') notFound();
  const L = lang as Lang;
  const dict = getDict(L);
  const spec = await getSpec(L);

  const quickOp = Object.values(spec.paths['/v2/peru/feriados/next'] ?? {})[0];
  const quickExample = quickOp ? JSON.stringify(responseExample(quickOp), null, 2) : null;

  return (
    <>
      <h1>{spec.info.title}</h1>
      <p className="note mono">v{spec.info.version} · OpenAPI 3.1 · <a href={`${BASE_URL}/openapi.json`}>openapi.json</a></p>
      <div className="desc">{renderMarkdown(spec.info.description)}</div>

      <h2>{dict.quickstart}</h2>
      <div className="quickstart">
        <pre><code>curl {BASE_URL}/v2/peru/feriados/next</code></pre>
        {quickExample && <JsonBlock title={dict.response} json={quickExample} dict={dict} />}
      </div>

      <h2>{dict.baseUrl}</h2>
      <p><code>{BASE_URL}</code></p>
      <h3>{dict.formats}</h3>
      <div className="tbl-scroll">
        <table>
          <thead>
            <tr><th>{dict.format}</th><th>{dict.acceptValues}</th><th>{dict.default}</th></tr>
          </thead>
          <tbody>
            {(spec['x-response-formats'] ?? []).map((f) => (
              <tr key={f.name}>
                <td className="mono">{f.name}</td>
                <td className="mono desc">{f.mediaTypes.join(', ')}</td>
                <td>{f.default ? dict.default : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <pre><code>{`curl -H "Accept: application/yaml" ${BASE_URL}/v2/peru/feriados/next`}</code></pre>
      <p className="note">{dict.formatsNote}</p>
      <h3>{dict.limits}</h3>
      <p className="desc">{dict.limitsText}</p>
      <h3>{dict.errors}</h3>
      <p className="desc">
        {dict.errorShape} <a href={`/${L}/errors`}>{dict.errors}</a>.
      </p>

      <h2>{dict.services}</h2>
      <div className="tbl-scroll">
      <table className="svc-table">
        <thead>
          <tr><th>{dict.services}</th><th>#</th><th></th></tr>
        </thead>
        <tbody>
          {spec.tags.map((t) => (
            <tr key={t['x-slug']}>
              <td><a href={`/${L}/${t['x-slug']}`}>{t['x-displayName']}</a></td>
              <td className="param-meta">{tagOps(spec, t.name).length}</td>
              <td className="desc">{t.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  );
}
