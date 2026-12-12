'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Dict } from '../i18n';

export interface SearchItem {
  slug: string;
  operationId: string;
  method: string;
  path: string;
  summary: string;
  tag: string;
}

export function SearchBox({ lang, dict, items }: { lang: string; dict: Dict; items: SearchItem[] }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const show = useCallback(() => {
    setOpen(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if (e.key === '/' && !typing) { e.preventDefault(); show(); }
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); show(); }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [show]);

  const query = q.trim().toLowerCase();
  const results = query
    ? items.filter((i) => `${i.summary} ${i.path} ${i.operationId} ${i.tag} ${i.method}`.toLowerCase().includes(query)).slice(0, 15)
    : [];

  const go = (item: SearchItem) => {
    setOpen(false);
    setQ('');
    router.push(`/${lang}/${item.slug}#${item.operationId}`);
  };

  return (
    <>
      <button type="button" className="search-trigger" onClick={show} aria-haspopup="dialog">
        <span>{dict.searchPlaceholder}</span><kbd>/</kbd>
      </button>
      {open && (
        <div className="palette-overlay" onClick={() => setOpen(false)}>
          <div className="palette" role="dialog" aria-modal="true" aria-label="Search" onClick={(e) => e.stopPropagation()}>
            <input
              ref={inputRef}
              className="palette-input"
              type="search"
              placeholder={dict.searchPlaceholder}
              value={q}
              onChange={(e) => { setQ(e.target.value); setIdx(0); }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(i + 1, results.length - 1)); }
                if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
                if (e.key === 'Enter' && results[idx]) go(results[idx]);
              }}
            />
            <div className="palette-results" role="listbox">
              {query && results.length === 0 && <div className="palette-empty">—</div>}
              {results.map((r, i) => (
                <div
                  key={r.operationId}
                  role="option"
                  aria-selected={i === idx}
                  className={`palette-item${i === idx ? ' active' : ''}`}
                  onClick={() => go(r)}
                  onMouseMove={() => setIdx(i)}
                >
                  <span className="p-tag">{r.tag}</span>
                  <span className="p-path">
                    <span className={`method method-${r.method}`}>{r.method.toUpperCase()}</span> {r.path}
                  </span>
                  <span className="p-sum">{r.summary}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
