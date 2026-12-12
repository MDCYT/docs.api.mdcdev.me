'use client';

import { useState } from 'react';
import type { Dict } from '../i18n';
import type { Parameter } from '../lib/types';

const BASE = 'https://api.mdcdev.me';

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
  const url = `${BASE}${fillPath(path, sample, params)}`;
  const m = method.toUpperCase();
  const snippets = {
    curl: `curl ${m === 'GET' ? '' : `-X ${m} `}-H "Accept: application/json" \\\n  "${url}"`,
    js: `const res = await fetch("${url}", {\n  method: "${m}",\n  headers: { Accept: "application/json" },\n});\nconst data = await res.json();`,
    py: `import requests\n\nres = requests.${method}("${url}", headers={"Accept": "application/json"})\ndata = res.json()`,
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
      <pre><code>{snippets[tab]}</code></pre>
    </div>
  );
}
