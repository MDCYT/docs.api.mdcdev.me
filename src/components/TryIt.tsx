'use client';

import { useMemo, useState } from 'react';
import type { Dict } from '../i18n';
import type { Parameter } from '../lib/types';

const BASE = 'https://api.mdcdev.me';
const FORMATS = { JSON: 'application/json', XML: 'application/xml', YAML: 'application/yaml', text: 'text/plain' } as const;

interface Result { status: number; ms: number; headers: [string, string][]; body: string; contentType: string; }

export function TryIt({ path, sample, params, dict }: {
  path: string;
  sample?: string;
  params: Parameter[];
  dict: Dict;
  lang: string;
}) {
  const initial = useMemo(() => {
    const vals: Record<string, string> = {};
    const sampleUrl = sample ? new URL(`${BASE}${sample}`) : null;
    for (const p of params) {
      if (p.in === 'path' && sampleUrl) {
        const segs = path.split('/');
        const i = segs.indexOf(`{${p.name}}`);
        vals[p.name] = i >= 0 ? (sampleUrl.pathname.split('/')[i] ?? '') : '';
      } else if (p.in === 'query' && sampleUrl) {
        vals[p.name] = sampleUrl.searchParams.get(p.name) ?? '';
      } else {
        vals[p.name] = String(p.schema?.default ?? '');
      }
    }
    return vals;
  }, [path, sample, params]);

  const [vals, setVals] = useState(initial);
  const [format, setFormat] = useState<keyof typeof FORMATS>('JSON');
  const missing = params.filter((p) => p.in === 'path' && p.required !== false && !(vals[p.name] ?? '').trim());
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Result | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const run = async () => {
    setBusy(true); setErr(null); setRes(null);
    let url = path;
    const query = new URLSearchParams();
    for (const p of params) {
      const v = vals[p.name] ?? '';
      if (p.in === 'path') url = url.replace(`{${p.name}}`, encodeURIComponent(v));
      else if (p.in === 'query' && v !== '') query.set(p.name, v);
    }
    const qs = query.toString();
    const t0 = performance.now();
    try {
      const r = await fetch(`${BASE}${url}${qs ? `?${qs}` : ''}`, { headers: { Accept: FORMATS[format] } });
      const ms = Math.round(performance.now() - t0);
      const ct = r.headers.get('content-type') ?? '';
      const headers: [string, string][] = ['ratelimit-limit', 'ratelimit-remaining', 'ratelimit-reset', 'retry-after']
        .map((h) => [h, r.headers.get(h) ?? ''] as [string, string]).filter(([, v]) => v);
      const body = ct.includes('image') ? URL.createObjectURL(await r.blob()) : await r.text();
      setRes({ status: r.status, ms, headers, body, contentType: ct });
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    }
    setBusy(false);
  };

  return (
    <div className="side-block tryit">
      <div className="side-title">{dict.tryIt}</div>
      <div style={{ padding: '0.6rem 0.8rem' }}>
        <div className="fmt-row">
          {(Object.keys(FORMATS) as (keyof typeof FORMATS)[]).map((f) => (
            <button key={f} type="button" className={`fmt-btn${format === f ? ' active' : ''}`}
              onClick={() => setFormat(f)}>{f}</button>
          ))}
        </div>
        {params.map((p) => (
          <div key={`${p.in}-${p.name}`}>
            <label htmlFor={`t-${p.name}`}>{p.name} ({p.in})</label>
            <input id={`t-${p.name}`} value={vals[p.name] ?? ''}
              onChange={(e) => setVals((v) => ({ ...v, [p.name]: e.target.value }))} />
          </div>
        ))}
        {missing.length > 0 && <div className="param-meta" style={{ marginBottom: '0.4rem' }}>{dict.fillRequired}</div>}
        <button type="button" className="send-btn" disabled={busy || missing.length > 0} onClick={run}>
          {busy ? dict.sending : dict.send}
        </button>
      </div>
      {err && <div className="try-result status-err">fetch error: {err}</div>}
      {res && (
        <div className="try-result">
          <div>
            <span className={res.status < 400 ? 'status-ok status-chip' : 'status-err status-chip'}>{res.status}</span>
            {' '}<span className="param-meta">{dict.time}: {res.ms}ms</span>
          </div>
          {res.headers.map(([k, v]) => <div key={k} className="param-meta">{k}: {v}</div>)}
          {res.contentType.includes('image')
            /* eslint-disable-next-line @next/next/no-img-element -- dynamic blob URL */
            ? <img src={res.body} alt="response" />
            : <pre style={{ maxHeight: 280, margin: '0.5rem 0 0' }}><code>{pretty(res.body)}</code></pre>}
        </div>
      )}
    </div>
  );
}

function pretty(body: string): string {
  try { return JSON.stringify(JSON.parse(body), null, 2).slice(0, 20000); }
  catch { return body.slice(0, 20000); }
}
