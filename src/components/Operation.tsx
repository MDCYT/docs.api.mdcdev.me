import type { Parameter, ApiResponse } from '../lib/types';
import type { OpEntry } from '../lib/spec';
import { responseExample, isAdmin } from '../lib/spec';
import { renderMarkdown } from '../lib/markdown';
import type { Dict } from '../i18n';
import { JsonBlock } from './JsonBlock';
import { RequestTabs } from './RequestTabs';
import { TryIt } from './TryIt';

function PathText({ path }: { path: string }) {
  const parts = path.split(/(\{[^}]+\})/g);
  return (
    <span className="op-path">
      {parts.map((p, i) => (p.startsWith('{') ? <span key={i} className="path-param">{p}</span> : p))}
    </span>
  );
}

function statusClass(code: string) {
  return /^2/.test(code) ? 'status-chip status-ok' : 'status-chip status-err';
}

function TypeChips({ p, dict }: { p: Parameter; dict: Dict }) {
  const s = p.schema ?? {};
  const chips: string[] = [s.format ? `${s.type ?? 'string'}(${s.format})` : (s.type ?? 'string')];
  if (s.enum) chips.push(`enum: ${s.enum.join(' | ')}`);
  if (s.pattern) chips.push(`pattern: ${s.pattern}`);
  if (s.minimum !== undefined) chips.push(`min ${s.minimum}`);
  if (s.maximum !== undefined) chips.push(`max ${s.maximum}`);
  if (s.minLength !== undefined) chips.push(`len ≥ ${s.minLength}`);
  if (s.maxLength !== undefined) chips.push(`len ≤ ${s.maxLength}`);
  if (s.default !== undefined) chips.push(`${dict.default}: ${JSON.stringify(s.default)}`);
  return <>{chips.map((c) => <span key={c} className="type-chip">{c}</span>)}</>;
}

export function OperationSection({ entry, dict, lang }: { entry: OpEntry; dict: Dict; lang: string }) {
  const { op, method, path } = entry;
  const example = responseExample(op);
  const exampleStr = example === undefined ? null : JSON.stringify(example, null, 2);
  const long = (exampleStr?.length ?? 0) > 1200;
  const admin = isAdmin(op);
  const params = op.parameters ?? [];

  return (
    <section className="op" id={op.operationId} aria-labelledby={`h-${op.operationId}`}>
      <div className="op-head">
        <span className={`method method-${method}`}>{method.toUpperCase()}</span>
        <PathText path={path} />
        {op.deprecated && <span className="badge badge-depr">{dict.deprecated}</span>}
        {admin && <span className="badge badge-admin">{dict.adminOnly}</span>}
      </div>
      <div className="op-cols">
        <div>
          <h3 id={`h-${op.operationId}`}>{op.summary}</h3>
          <div className="desc">{renderMarkdown(op.description)}</div>
          <h4>{dict.params}</h4>
          {params.length === 0 ? <p className="note">{dict.noParams}</p> : (
            <div className="tbl-scroll">
              <table>
                <thead>
                  <tr><th>{dict.name}</th><th>{dict.in}</th><th>{dict.type}</th><th></th></tr>
                </thead>
                <tbody>
                  {params.map((p: Parameter) => (
                    <tr key={`${p.in}-${p.name}`}>
                      <td>
                        <span className="param-name">{p.name}</span>{' '}
                        <span className="param-req">{p.required ? dict.required : dict.optional}</span>
                      </td>
                      <td className="param-meta in-cell">{p.in}</td>
                      <td><TypeChips p={p} dict={dict} /></td>
                      <td className="desc">{p.description ? renderMarkdown(p.description) : null}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <h4>{dict.responses}</h4>
          <div className="tbl-scroll">
            <table>
              <tbody>
                {Object.entries(op.responses ?? {}).map(([code, r]: [string, ApiResponse]) => (
                  <tr key={code}>
                    <td className={statusClass(code)}>{code}</td>
                    <td className="desc">{renderMarkdown(typeof r.description === 'string' ? r.description : '')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="op-side">
          <RequestTabs method={method} path={path} sample={op['x-sample']?.path} params={params} dict={dict} />
          {exampleStr && (
            <JsonBlock title={dict.response} json={exampleStr} collapsed={long} dict={dict} />
          )}
          {method === 'get' && (
            <TryIt path={path} sample={op['x-sample']?.path} params={params} admin={admin} dict={dict} lang={lang} />
          )}
        </div>
      </div>
    </section>
  );
}
