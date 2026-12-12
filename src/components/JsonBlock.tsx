'use client';

import { useState } from 'react';
import type { Dict } from '../i18n';

function colorize(line: string): React.ReactNode {
  const m = /^(\s*)("(?:[^"\\]|\\.)*")(: ?)?(.*)$/.exec(line);
  if (!m) return line;
  const [, indent, key, colon, rest] = m;
  return (
    <>
      {indent}
      {colon ? <span style={{ color: 'var(--accent)' }}>{key}</span> : <span style={{ color: 'var(--ok)' }}>{key}</span>}
      {colon}
      {rest && <span style={{ color: /^[\d"-]/.test(rest.trim()) && !rest.trim().startsWith('"') ? '#6fcf97' : undefined }}>{rest}</span>}
    </>
  );
}

export function JsonBlock({ title, json, collapsed }: { title: string; json: string; collapsed?: boolean; dict?: Dict }) {
  const [open, setOpen] = useState(!collapsed);
  return (
    <div className="side-block">
      <div className="side-title">{title}</div>
      <pre className={!open ? 'collapsed-pre' : undefined}>
        <code>{json.split('\n').map((l, i) => <div key={i}>{colorize(l)}</div>)}</code>
      </pre>
      {collapsed && (
        <button type="button" className="expand-btn" onClick={() => setOpen((v) => !v)}>
          {open ? '− collapse' : '+ expand'}
        </button>
      )}
    </div>
  );
}
