import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  GLOBAL_SECURITY_HEADERS,
  SENSITIVE_TOKEN_ROUTE_HEADERS,
  TAXHOSS_CSP_HEADER,
  buildCspHeader,
  generateCspNonce,
} from "@/lib/securityHeaders";

test("Global HTTP security headers enforce strict nonce CSP (zero unsafe-inline in script-src), clickjacking, HSTS preload, and MIME protections", () => {
  const map = new Map(GLOBAL_SECURITY_HEADERS.map((h) => [h.key, h.value]));

  // Fallback CSP never allows 'unsafe-inline' in script-src
  const fallbackCsp = map.get("Content-Security-Policy") ?? "";
  assert.equal(fallbackCsp, TAXHOSS_CSP_HEADER);
  assert.match(fallbackCsp, /script-src 'self';/);
  assert.doesNotMatch(fallbackCsp, /script-src[^;]*'unsafe-inline'/);

  // Per-request nonce CSP uses cryptographic nonce + strict-dynamic (zero unsafe-inline)
  const nonce1 = generateCspNonce();
  const nonce2 = generateCspNonce();
  assert.notEqual(nonce1, nonce2);
  const nonceCsp = buildCspHeader(nonce1);
  assert.match(nonceCsp, /default-src 'self'/);
  assert.match(nonceCsp, new RegExp(`script-src 'self' 'nonce-${nonce1.replace(/[+/=]/g, "\\$&")}' 'strict-dynamic'`));
  assert.doesNotMatch(nonceCsp, /script-src[^;]*'unsafe-inline'/);
  assert.match(nonceCsp, /connect-src 'self'/); // Blocks exfiltration of SSNs/EINs to third-party origins
  assert.match(nonceCsp, /frame-ancestors 'none'/);
  assert.match(nonceCsp, /frame-src 'none'/);
  assert.match(nonceCsp, /object-src 'none'/);
  assert.match(nonceCsp, /form-action 'self' https:\/\/checkout\.stripe\.com/);
  assert.match(nonceCsp, /upgrade-insecure-requests/);

  // Core transport & browser protections
  assert.match(
    map.get("Strict-Transport-Security") ?? "",
    /max-age=63072000.*includeSubDomains.*preload/
  );
  assert.equal(map.get("X-Frame-Options"), "DENY");
  assert.equal(map.get("X-Content-Type-Options"), "nosniff");
  assert.equal(map.get("Referrer-Policy"), "strict-origin-when-cross-origin");
  assert.equal(map.get("Cross-Origin-Opener-Policy"), "same-origin");
  assert.match(map.get("Permissions-Policy") ?? "", /camera=\(\)/);
});

test("Sensitive /7004/:token and /4868/:token routes enforce no-referrer, no-store, and noindex", () => {
  const map = new Map(
    SENSITIVE_TOKEN_ROUTE_HEADERS.map((h) => [h.key, h.value])
  );
  assert.equal(map.get("Referrer-Policy"), "no-referrer");
  assert.match(map.get("Cache-Control") ?? "", /no-store/);
  assert.match(map.get("Cache-Control") ?? "", /private/);
  assert.match(map.get("X-Robots-Tag") ?? "", /noindex/);
  assert.match(map.get("X-Robots-Tag") ?? "", /noarchive/);
});

test("RFC 9116 /.well-known/security.txt exists with valid Contact, Policy, and Canonical fields", () => {
  const filePath = path.resolve(
    process.cwd(),
    "public",
    ".well-known",
    "security.txt"
  );
  const content = fs.readFileSync(filePath, "utf8");
  assert.match(content, /^Contact:\s+mailto:security@taxhoss\.com/m);
  assert.match(
    content,
    /^Policy:\s+https:\/\/www\.taxhoss\.com\/mef-security-and-privacy/m
  );
  assert.match(
    content,
    /^Canonical:\s+https:\/\/www\.taxhoss\.com\/\.well-known\/security\.txt/m
  );
  assert.match(content, /^Expires:\s+20\d{2}-/m);
});
