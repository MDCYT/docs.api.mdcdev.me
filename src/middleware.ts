import { NextResponse, type NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const accept = req.headers.get('accept-language') ?? '';
  const lang = /(^|,)\s*es\b/i.test(accept) ? 'es' : 'en';
  return NextResponse.redirect(new URL(`/${lang}`, req.url));
}

export const config = { matcher: '/' };
