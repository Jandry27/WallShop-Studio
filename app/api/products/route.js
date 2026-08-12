import { NextResponse } from 'next/server';

// ─── Allowed origins ──────────────────────────────────────────────────────────
// Only these origins can call /api/products from a browser.
// SSR calls (no origin header) are always allowed since they come from the server.
const ALLOWED_ORIGINS = new Set([
  'https://wallshop-studio.vercel.app',
  // Local development
  'http://localhost:3000',
  'http://localhost:3001',
]);

function isOriginAllowed(request) {
  const origin  = request.headers.get('origin');
  const referer = request.headers.get('referer');

  // No origin = server-side request (Next.js SSR / revalidation) → always allow
  if (!origin && !referer) return true;

  // Check Origin header (set by browsers on cross-origin XHR / fetch)
  if (origin) return ALLOWED_ORIGINS.has(origin);

  // Fallback: check Referer header
  if (referer) {
    return [...ALLOWED_ORIGINS].some(allowed => referer.startsWith(allowed));
  }

  return false;
}

// ─── CORS headers ─────────────────────────────────────────────────────────────
function corsHeaders(origin) {
  if (!origin || !ALLOWED_ORIGINS.has(origin)) return {};
  return {
    'Access-Control-Allow-Origin':  origin,
    'Access-Control-Allow-Methods': 'GET',
    'Access-Control-Max-Age':       '86400',
  };
}

// ─── GET /api/products ────────────────────────────────────────────────────────
export async function GET(request) {

  // ── 1. Origin validation ──────────────────────────────────────────────────
  if (!isOriginAllowed(request)) {
    return NextResponse.json(
      { error: 'Forbidden' },
      { status: 403 }
    );
  }

  // ── 2. Check token exists (never expose the actual token in errors) ────────
  const GUMROAD_ACCESS_TOKEN = process.env.GUMROAD_ACCESS_TOKEN;
  if (!GUMROAD_ACCESS_TOKEN) {
    console.error('[api/products] GUMROAD_ACCESS_TOKEN is not set.');
    return NextResponse.json({ error: 'Service unavailable' }, { status: 503 });
  }

  // ── 3. Fetch from Gumroad (server-side — token never reaches the browser) ──
  try {
    const res = await fetch('https://api.gumroad.com/v2/products', {
      headers: { 'Authorization': `Bearer ${GUMROAD_ACCESS_TOKEN}` },
      // Cache at the CDN edge for 60 s, serve stale for up to 5 min while revalidating
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      console.error(`[api/products] Gumroad responded with status ${res.status}`);
      return NextResponse.json({ error: 'Service unavailable' }, { status: 503 });
    }

    const data = await res.json();

    if (!data.success) {
      // Never forward Gumroad's internal error message to the client
      console.error('[api/products] Gumroad error:', data.message);
      return NextResponse.json({ error: 'Service unavailable' }, { status: 503 });
    }

    // ── 4. Shape the response — expose only what the front-end needs ──────────
    // Never leak internal Gumroad IDs, tokens, webhook secrets, etc.
    const products = data.products.map(p => ({
      id:         p.id,
      title:      p.name,
      price:      p.price / 100,   // Gumroad stores in cents
      imageThumb: p.preview_url || p.thumbnail_url,
      buyUrl:     p.short_url,
      category:   'Colección',
    }));

    const origin = request.headers.get('origin');
    const response = NextResponse.json(
      { products },
      {
        headers: {
          // Cache at the CDN edge
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
          ...corsHeaders(origin),
        },
      }
    );

    return response;

  } catch (error) {
    // Log internally but NEVER expose stack traces to the client
    console.error('[api/products] Unexpected error:', error.message);
    return NextResponse.json({ error: 'Service unavailable' }, { status: 503 });
  }
}

// ─── Reject all other HTTP methods ────────────────────────────────────────────
export async function POST()   { return _methodNotAllowed(); }
export async function PUT()    { return _methodNotAllowed(); }
export async function PATCH()  { return _methodNotAllowed(); }
export async function DELETE() { return _methodNotAllowed(); }

function _methodNotAllowed() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405, headers: { Allow: 'GET' } }
  );
}
