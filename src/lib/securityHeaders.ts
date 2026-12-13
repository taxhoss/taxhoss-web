/**
 * Canonical HTTP security header policy for TaxHoss.com (IRS Pub. 4557 defense-in-depth).
 * Imported by next.config.ts and verified by tests/security-headers.test.ts.
 */

export interface SecurityHeaderEntry {
  key: string;
  value: string;
}

/**
 * Strict Content-Security-Policy tailored for a zero-tracker, zero-cookie tax transmission hub:
 * - `connect-src 'self'` prevents browser-side exfiltration of EINs/SSNs to any external origin.
 * - `frame-ancestors 'none'` and `frame-src 'none'` prevent clickjacking and third-party iframes.
 * - `form-action 'self' https://checkout.stripe.com` locks form targets to TaxHoss & Stripe Checkout.
 */
export const TAXHOSS_CSP_DIRECTIVES = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://checkout.stripe.com",
  "upgrade-insecure-requests",
] as const;

export const TAXHOSS_CSP_HEADER = TAXHOSS_CSP_DIRECTIVES.join("; ");

export const GLOBAL_SECURITY_HEADERS: SecurityHeaderEntry[] = [
  { key: "Content-Security-Policy", value: TAXHOSS_CSP_HEADER },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];

/**
 * Extra-strict headers for ephemeral 30-minute hosted review & SSN routes (/7004/:token, /4868/:token):
 * - `Referrer-Policy: no-referrer` ensures the secret review token URL never leaks in Referer headers.
 * - `Cache-Control: no-store, no-cache, must-revalidate, private` prevents shared-browser/proxy caching.
 * - `X-Robots-Tag: noindex, nofollow, noarchive` prevents search-engine indexing or caching.
 */
export const SENSITIVE_TOKEN_ROUTE_HEADERS: SecurityHeaderEntry[] = [
  { key: "Referrer-Policy", value: "no-referrer" },
  {
    key: "Cache-Control",
    value: "no-store, no-cache, must-revalidate, private",
  },
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
];
