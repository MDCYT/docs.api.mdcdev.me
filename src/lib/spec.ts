import type { OpenApiSpec, Operation, PathItem, HttpMethod, Tag } from './types';
import enSnapshot from '../../spec/openapi.en.json';
import esSnapshot from '../../spec/openapi.es.json';

const SNAPSHOTS: Record<Lang, OpenApiSpec> = {
  en: enSnapshot as unknown as OpenApiSpec,
  es: esSnapshot as unknown as OpenApiSpec,
};

export type Lang = 'en' | 'es';
export const LANGS: Lang[] = ['en', 'es'];
export const BASE_URL = 'https://api.mdcdev.me';

const isSpec = (v: unknown): v is OpenApiSpec =>
  !!v && typeof v === 'object' && (v as OpenApiSpec).openapi === '3.1.0'
  && !!(v as OpenApiSpec).paths && typeof (v as OpenApiSpec).paths === 'object';

export async function getSpec(lang: Lang): Promise<OpenApiSpec> {
  // SPEC_SOURCE=snapshot previews spec changes before the API is deployed
  if (process.env.SPEC_SOURCE === 'snapshot') return SNAPSHOTS[lang];
  try {
    const res = await fetch(`${BASE_URL}/openapi.json?lang=${lang}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) {
      const json = await res.json();
      if (isSpec(json)) return json;
    }
  } catch {
    // fall through to the vendored snapshot
  }
  return SNAPSHOTS[lang];
}

export function specSync(lang: Lang): OpenApiSpec {
  return SNAPSHOTS[lang];
}

export const METHODS: HttpMethod[] = ['get', 'post', 'put', 'patch', 'delete'];

export interface OpEntry {
  method: HttpMethod;
  path: string;
  op: Operation;
  tag: Tag;
}

export function tagOps(spec: OpenApiSpec, tagName: string): OpEntry[] {
  const tag = spec.tags.find((t) => t.name === tagName);
  const out: OpEntry[] = [];
  for (const [path, item] of Object.entries(spec.paths)) {
    for (const method of METHODS) {
      const op = (item as PathItem)[method];
      if (op && op.tags?.includes(tagName)) out.push({ method, path, op, tag: tag! });
    }
  }
  return out;
}

export function allOps(spec: OpenApiSpec): OpEntry[] {
  const out: OpEntry[] = [];
  for (const [path, item] of Object.entries(spec.paths)) {
    for (const method of METHODS) {
      const op = (item as PathItem)[method];
      if (!op) continue;
      const tag = spec.tags.find((t) => op.tags?.includes(t.name));
      out.push({ method, path, op, tag: tag ?? spec.tags[0] });
    }
  }
  return out;
}

export function responseExample(op: Operation): unknown {
  const r = op.responses?.['200'] ?? Object.values(op.responses ?? {})[0];
  return r?.content?.['application/json']?.example;
}


/** Slug groups for the sidebar, in display order. */
export const NAV_GROUPS: { label: string; slugs: string[] }[] = [
  { label: 'Discord', slugs: ['discord', 'discord-v1'] },
  { label: 'GitHub', slugs: ['github'] },
  { label: 'Twitter', slugs: ['twitter'] },
  { label: 'Toyhouse', slugs: ['toyhouse'] },
  {
    label: 'Perú',
    slugs: ['peru', 'peru-igp', 'peru-indeci', 'peru-bomberos', 'peru-inei', 'peru-cameras', 'peru-bcrp', 'peru-holidays', 'peru-ubigeo', 'peru-senamhi', 'peru-mtc'],
  },
  { label: 'SUNAT', slugs: ['sunat'] },
  { label: 'PeruServer Trucky', slugs: ['peruserver-trucky'] },
  { label: 'Avatar generator', slugs: ['avatar-generator'] },
  { label: 'Meta', slugs: ['meta'] },
];
