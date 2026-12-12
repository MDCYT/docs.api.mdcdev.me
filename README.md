# docs.api.mdcdev.me

Bilingual (English/Spanish) documentation site for the [MDCDEV API](https://api.mdcdev.me), generated from its OpenAPI 3.1 document. Next.js 16 (App Router), TypeScript strict, plain CSS — no UI kit.

## Run

```bash
npm install
npm run dev      # dev server
npm run build    # production build
npm run start    # serve the build
```

## Data

Pages fetch `https://api.mdcdev.me/openapi.json?lang=en|es` at build/ISR time (`revalidate: 3600`). If the fetch fails or the response is not a valid spec, the vendored snapshots in `spec/openapi.{en,es}.json` are used.

```bash
npm run sync-spec   # regenerate snapshots (prefers ../api.mdcdev.me checkout, else live fetch)
SPEC_SOURCE=snapshot npm run build   # build from the snapshots only (preview spec changes before the API is deployed)
```

## Deploy

Vercel, Node >= 20. Build command `npm run build`, output default.

## Structure

- `src/app/[lang]/` — home, `[slug]` service pages, `errors`, `legal`, `policy`
- `src/components/` — sidebar/search/operation/try-it components
- `src/lib/spec.ts` — spec loading + operation helpers
- `src/lib/markdown.tsx` — tiny safe markdown renderer (no raw HTML)
- `src/i18n/` — UI strings per language
- `src/content/legal.ts` — ToS / policy text (en + es)
- `spec/` — vendored OpenAPI snapshots
