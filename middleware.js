import { NextResponse } from 'next/server';
import { match } from '@formatjs/intl-localematcher';
import Negotiator from 'negotiator';

const locales = ['en', 'es'];
const defaultLocale = 'en';

// ─── Bot / Scanner blocklist ──────────────────────────────────────────────────
// Block known scraper & vulnerability scanner user-agents
const BLOCKED_UA_PATTERNS = [
  /^curl\//i,
  /python-requests/i,
  /python-urllib/i,
  /scrapy/i,
  /^wget\//i,
  /go-http-client/i,
  /libwww-perl/i,
  /masscan/i,
  /nikto/i,
  /sqlmap/i,
  /dirbuster/i,
  /nuclei/i,
  /zgrab/i,
  /nmap/i,
  /acunetix/i,
  /burpsuite/i,
  /semrushbot/i,
  /ahrefsbot/i,
  /dotbot/i,
  /mj12bot/i,
];

// ─── Suspicious path patterns ─────────────────────────────────────────────────
// Block probing for common server vulnerabilities and file leaks
const SUSPICIOUS_PATH = /\.(php|asp|aspx|cgi|env|git|sql|bak|config|xml|yaml|yml|sh|bash|log|ini|htaccess|htpasswd|DS_Store)$/i;
const SUSPICIOUS_PATHS_EXACT = new Set([
  '/wp-admin', '/wp-login.php', '/admin', '/administrator',
  '/.env', '/.git', '/config', '/server-status', '/phpinfo.php',
  '/xmlrpc.php', '/shell.php', '/eval.php',
]);

// ─── In-memory rate limiter ───────────────────────────────────────────────────
// Best-effort per serverless instance. Stops naive bots / scrapers.
// For production-grade rate limiting across all instances → use Upstash Redis.
const rateLimitStore = new Map();

const WINDOW_MS = 60_000;          // 1 minute window
const MAX_PAGE_REQUESTS = 80;      // normal pages: 80 req/min per IP
const MAX_API_REQUESTS  = 10;      // API routes:   10 req/min per IP

function checkRateLimit(ip, maxRequests) {
  const now = Date.now();
  let entry = rateLimitStore.get(ip);

  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + WINDOW_MS };
  }

  entry.count++;
  rateLimitStore.set(ip, entry);

  // Garbage-collect old entries when store grows too large
  if (rateLimitStore.size > 10_000) {
    for (const [key, val] of rateLimitStore) {
      if (now > val.resetAt) rateLimitStore.delete(key);
    }
  }

  return {
    allowed:    entry.count <= maxRequests,
    remaining:  Math.max(0, maxRequests - entry.count),
    resetAt:    entry.resetAt,
  };
}

// ─── Locale detection ─────────────────────────────────────────────────────────
function getLocale(request) {
  const headers = { 'accept-language': request.headers.get('accept-language') || '' };
  const languages = new Negotiator({ headers }).languages();
  try {
    return match(languages, locales, defaultLocale);
  } catch {
    return defaultLocale;
  }
}

// ─── Middleware ───────────────────────────────────────────────────────────────
export function middleware(request) {
  const { pathname } = request.nextUrl;

  // ── 1. Block malicious / scanner user-agents ──────────────────────────────
  const ua = request.headers.get('user-agent') || '';
  if (BLOCKED_UA_PATTERNS.some(p => p.test(ua))) {
    return new NextResponse('Forbidden', { status: 403 });
  }

  // ── 2. Block probing for known vulnerable paths ───────────────────────────
  if (
    SUSPICIOUS_PATH.test(pathname) ||
    SUSPICIOUS_PATHS_EXACT.has(pathname.toLowerCase())
  ) {
    return new NextResponse('Not Found', { status: 404 });
  }

  // ── 3. Rate limiting per IP ───────────────────────────────────────────────
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown';

  const isApiRoute   = pathname.startsWith('/api');
  const maxRequests  = isApiRoute ? MAX_API_REQUESTS : MAX_PAGE_REQUESTS;
  const { allowed, remaining, resetAt } = checkRateLimit(
    `${ip}:${isApiRoute ? 'api' : 'page'}`,
    maxRequests
  );

  if (!allowed) {
    return new NextResponse(
      JSON.stringify({ error: 'Too Many Requests' }),
      {
        status: 429,
        headers: {
          'Content-Type':          'application/json',
          'Retry-After':           String(Math.ceil((resetAt - Date.now()) / 1000)),
          'X-RateLimit-Limit':     String(maxRequests),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset':     String(Math.ceil(resetAt / 1000)),
        },
      }
    );
  }

  // ── 4. i18n redirect (original logic) ────────────────────────────────────
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  // Skip static files and API routes for locale redirect
  const isStaticOrApi =
    pathname.match(/\.(png|jpg|jpeg|gif|svg|ico|webp|woff|woff2|ttf)$/) ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next');

  if (pathnameHasLocale || isStaticOrApi) {
    const response = NextResponse.next();
    response.headers.set('X-RateLimit-Remaining', String(remaining));
    return response;
  }

  const locale = getLocale(request);
  request.nextUrl.pathname = `/${locale}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  matcher: [
    // Run on all paths except Next.js internals and static assets
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
