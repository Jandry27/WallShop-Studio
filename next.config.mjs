/** @type {import('next').NextConfig} */

// ─── HTTP Security Headers ────────────────────────────────────────────────────
// Applied to every response served by this Next.js app.
const securityHeaders = [
  // Force HTTPS for 1 year, include subdomains
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains; preload',
  },
  // Prevent your site from being embedded in iframes (clickjacking)
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  // Stop browsers from MIME-sniffing a response from the declared content-type
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  // Only send origin when navigating to HTTPS sites
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  // Disable browser features you don't need
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=(), payment=()',
  },
  // Enable XSS filter in older browsers
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block',
  },
  // Content Security Policy
  // - frame-ancestors 'none' → no iframes (stronger than X-Frame-Options)
  // - object-src 'none'      → no Flash / Java plugins
  // - base-uri 'self'        → prevent base tag injection attacks
  // - img-src https:         → allow Gumroad & all HTTPS images
  // - connect-src            → only our domain + Gumroad API
  // Note: unsafe-inline is required by Next.js internals (SSR hydration scripts)
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob: https:",
      "connect-src 'self' https://api.gumroad.com https://wallshop-studio.vercel.app",
      "media-src 'none'",
      "object-src 'none'",
      "frame-src 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      "base-uri 'self'",
      "upgrade-insecure-requests",
    ].join('; '),
  },
];

const nextConfig = {
  async headers() {
    return [
      {
        // Apply security headers to ALL routes
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
