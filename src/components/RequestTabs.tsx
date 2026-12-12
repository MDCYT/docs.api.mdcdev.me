'use client';

import { useState } from 'react';
import type { Dict } from '../i18n';
import type { Parameter } from '../lib/types';

const BASE = 'https://api.mdcdev.me';
const FORMATS = { JSON: 'application/json', XML: 'application/xml', YAML: 'application/yaml', text: 'text/plain' } as const;

function fillPath(path: string, sample: string | undefined, params: Parameter[]): string {
  let p = sample ?? path;
  for (const param of params) {
    if (param.in === 'path') {
      const val = param.schema?.enum?.[0] ?? param.schema?.default ?? `{${param.name}}`;
      p = p.replace(`{${param.name}}`, String(val));
    }
  }
  return p;
}

export function RequestTabs({ method, path, sample, params, dict }: {
  method: string;
  path: string;
  sample?: string;
  params: Parameter[];
  dict: Dict;
}) {
  const [tab, setTab] = useState<'curl' | 'js' | 'py'>('curl');
  const [format, setFormat] = useState<keyof typeof FORMATS>('JSON');
  const accept = FORMATS[format];
  const url = `${BASE}${fillPath(path, sample, params)}`;
  const m = method.toUpperCase();
  const read = format === 'JSON' ? 'res.json()' : 'res.text()';
  const snippets = {
    curl: `curl ${m === 'GET' ? '' : `-X ${m} `}-H "Accept: ${accept}" \\\n  "${url}"`,
    js: `const res = await fetch("${url}", {\n  method: "${m}",\n  headers: { Accept: "${accept}" },\n});\nconst data = await ${read};`,
    py: `import requests\n\nres = requests.${method}("${url}", headers={"Accept": "${accept}"})\ndata = ${format === 'JSON' ? 'res.json()' : 'res.text'}`,
  };
  return (
    <div className="side-block">
      <div className="tabs" role="tablist" aria-label={dict.request}>
        {(['curl', 'js', 'py'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t}
            className={`tab-btn${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
            {t === 'curl' ? 'cURL' : t === 'js' ? 'fetch' : 'python'}
          </button>
        ))}
      </div>
      <div className="fmt-row">
        {(Object.keys(FORMATS) as (keyof typeof FORMATS)[]).map((f) => (
          <button key={f} type="button" className={`fmt-btn${format === f ? ' active' : ''}`}
            onClick={() => setFormat(f)}>{f}</button>
        ))}
      </div>
      <pre><code>{snippets[tab]}</code></pre>
    </div>
  );
}
