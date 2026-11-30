import { NextRequest, NextResponse } from 'next/server';

/**
 * Same-origin is the normal path (the clone is served from /aazhi by this
 * server). A short allowlist keeps local development possible without opening
 * the API to every website on the internet.
 */
const allowedOrigins = new Set(
  (process.env.AAZHI_ALLOWED_ORIGINS ||
    'http://localhost:4174,http://127.0.0.1:4174,http://localhost:3000,http://127.0.0.1:3000')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
);

export function middleware(req: NextRequest) {
  const origin = req.headers.get('origin');
  const sameOrigin = !origin || origin === req.nextUrl.origin;
  if (origin && !sameOrigin && !allowedOrigins.has(origin)) {
    return new NextResponse(JSON.stringify({ error: 'Origin not allowed' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, apikey, x-api-key, x-bb-api-key',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'Frame-Ancestors': "'none'",
    'Permissions-Policy': 'camera=(), microphone=(self), geolocation=(), payment=(), usb=()',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'Content-Security-Policy':
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https:; connect-src 'self' https://*.supabase.co https://backend.composio.dev https://api.browserbase.com https://generativelanguage.googleapis.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  };
  if (origin) headers['Access-Control-Allow-Origin'] = origin;

  if (req.method === 'OPTIONS') {
    headers['Access-Control-Max-Age'] = '86400';
    return new NextResponse(null, { status: 204, headers });
  }

  return NextResponse.next({ headers });
}

export const config = { matcher: ['/api/:path*', '/aazhi/:path*'] };
