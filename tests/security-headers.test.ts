import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  GLOBAL_SECURITY_HEADERS,
  SENSITIVE_TOKEN_ROUTE_HEADERS,
  TAXHOSS_CSP_HEADER,
} from "@/lib/securityHeaders";

test("Global HTTP security headers enforce CSP, clickjacking, HSTS preload, and MIME protections", () => {
  const map = new Map(GLOBAL_SECURITY_HEADERS.map((h) => [h.key, h.value]));

  // CSP invariants
  const csp = map.get("Content-Security-Policy") ?? "";
  assert.equal(csp, TAXHOSS_CSP_HEADER);
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /connect-src 'self'/); // Blocks exfiltration of SSNs/EINs to third-party origins
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /frame-src 'none'/);
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /form-action 'self' https:\/\/checkout\.stripe\.com/);
  assert.match(csp, /upgrade-insecure-requests/);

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
