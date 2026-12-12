'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SearchBox, type SearchItem } from './SearchBox';
import type { Dict } from '../i18n';

export interface NavTagEntry {
  slug: string;
  name: string;
  displayName: string;
  legacy: boolean;
  ops: { operationId: string; method: string; summary: string }[];
}
export interface NavGroupData { label: string; tags: NavTagEntry[] }

export function NavShell({ lang, dict, searchIndex, navGroups }: {
  lang: string;
  dict: Dict;
  searchIndex: SearchItem[];
  navGroups: NavGroupData[];
}) {
  const [open, setOpen] = useState(false);
  const [activeOp, setActiveOp] = useState<string | null>(null);
  const pathname = usePathname();
  const enPath = pathname.replace(/^\/(en|es)/, '/en');
  const esPath = pathname.replace(/^\/(en|es)/, '/es');
  const currentSlug = /^\/(?:en|es)\/([^/]+)/.exec(pathname)?.[1] ?? null;

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('section.op[id]'));
    if (sections.length === 0) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActiveOp(e.target.id);
    }, { rootMargin: '0px 0px -70% 0px' });
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [pathname]);

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <header className="topbar">
        <button className="tab-btn" aria-label="Menu" onClick={() => setOpen(true)}>≡</button>
        <span className="brand-name">{dict.siteName} <span className="brand-tag">{dict.siteTag}</span></span>
      </header>
      {open && <button className="drawer-backdrop" aria-label="Close" onClick={() => setOpen(false)} />}
      <aside className={`sidebar${open ? ' open' : ''}`} aria-label="Navigation">
        <div className="brand">
          <Link href={`/${lang}`} className="brand-name">{dict.siteName}</Link>
          <span className="brand-tag">{dict.siteTag}</span>
        </div>
        <div className="lang-switch" role="navigation" aria-label="Language">
          <Link href={enPath} className={lang === 'en' ? 'active' : ''}>EN</Link>
          <Link href={esPath} className={lang === 'es' ? 'active' : ''}>ES</Link>
        </div>
        <div className="search-wrap">
          <SearchBox lang={lang} dict={dict} items={searchIndex} />
        </div>
        <nav className="nav" onClick={() => setOpen(false)}>
          <Link href={`/${lang}`} className={`nav-link${pathname === `/${lang}` ? ' active' : ''}`}>{dict.home}</Link>
          {navGroups.map((g) => (
            <div key={g.label}>
              {g.tags.length > 1 && <div className="nav-group-label">{g.label}</div>}
              {g.tags.map((t) => (
                <div key={t.slug} className={`nav-tag${t.legacy ? ' legacy' : ''}`}>
                  <a href={`/${lang}/${t.slug}`} className={currentSlug === t.slug ? 'active' : ''}>{t.displayName}</a>
                  {currentSlug === t.slug && t.ops.length > 0 && (
                    <ul className="nav-ops">
                      {t.ops.map((o) => (
                        <li key={o.operationId}>
                          <a href={`/${lang}/${t.slug}#${o.operationId}`}
                            className={activeOp === o.operationId ? 'active' : ''}>
                            <span className={`op-m method-${o.method}`}>{o.method.toUpperCase()}</span>{o.summary}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          ))}
          <div className="nav-group-label">{dict.siteName}</div>
          <Link href={`/${lang}/errors`} className={`nav-link${pathname.endsWith('/errors') ? ' active' : ''}`}>{dict.errors}</Link>
          <Link href={`/${lang}/legal`} className={`nav-link${pathname.endsWith('/legal') ? ' active' : ''}`}>{dict.legal}</Link>
        </nav>
      </aside>
    </>
  );
}
