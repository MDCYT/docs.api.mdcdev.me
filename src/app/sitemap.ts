import type { MetadataRoute } from 'next';
import { specSync } from '../lib/spec';

const BASE = 'https://docs.api.mdcdev.me';

export default function sitemap(): MetadataRoute.Sitemap {
  const slugs = specSync('en').tags.map((t) => t['x-slug']);
  const urls: MetadataRoute.Sitemap = [];
  for (const lang of ['en', 'es'] as const) {
    urls.push(
      { url: `${BASE}/${lang}`, alternates: { languages: { en: `${BASE}/en`, es: `${BASE}/es` } } },
      { url: `${BASE}/${lang}/errors` },
      { url: `${BASE}/${lang}/legal` },
      ...slugs.map((slug) => ({
        url: `${BASE}/${lang}/${slug}`,
        alternates: { languages: { en: `${BASE}/en/${slug}`, es: `${BASE}/es/${slug}` } },
      })),
    );
  }
  return urls;
}
