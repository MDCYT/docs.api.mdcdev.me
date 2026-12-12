import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getSpec, type Lang } from '../../../lib/spec';
import { getDict } from '../../../i18n';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== 'en' && lang !== 'es') notFound();
  return { title: getDict(lang as Lang).errors };
}

export default async function ErrorsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== 'en' && lang !== 'es') notFound();
  const dict = getDict(lang as Lang);
  const spec = await getSpec(lang as Lang);
  const codes = spec['x-error-codes'] ?? [];

  return (
    <>
      <h1>{dict.errors}</h1>
      <p className="desc"><code>{'{ "message": "...", "code": 10002 }'}</code></p>
      <div className="tbl-scroll">
      <table>
        <thead>
          <tr><th>{dict.code}</th><th>{dict.httpStatus}</th><th>{dict.message}</th></tr>
        </thead>
        <tbody>
          {codes.map((e) => (
            <tr key={e.code}>
              <td className="param-name">{e.code}</td>
              <td className={e.status < 400 ? 'status-ok status-chip' : 'status-err status-chip'}>{e.status}</td>
              <td className="desc">{e.message}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  );
}
