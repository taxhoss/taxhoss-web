import assert from "node:assert/strict";
import test from "node:test";
import {
  buildRateLimitHeaders,
  checkApiRateLimit,
  extractClientIp,
  resetInMemoryRateLimitStore,
  resolveRateLimitPolicy,
} from "@/lib/rateLimit";

test("Rate-limit policy tiers cover /api/v1/* and /api/mcp while exempting webhooks, internal worker, and OPTIONS", () => {
  // Exempt routes & methods
  assert.equal(resolveRateLimitPolicy("/api/v1/7004/validate", "OPTIONS", false), null);
  assert.equal(resolveRateLimitPolicy("/api/webhooks/stripe", "POST", false), null);
  assert.equal(resolveRateLimitPolicy("/api/internal/mef/worker", "POST", false), null);
  assert.equal(resolveRateLimitPolicy("/api/status", "GET", false), null);

  // Authorize endpoints: tightest limit (15/min)
  const authPolicy = resolveRateLimitPolicy("/api/v1/7004/authorize", "POST", false);
  assert.equal(authPolicy?.bucket, "authorize");
  assert.equal(authPolicy?.limit, 15);

  const auth4868 = resolveRateLimitPolicy("/api/v1/4868/authorize", "POST", false);
  assert.equal(auth4868?.bucket, "authorize");
  assert.equal(auth4868?.limit, 15);

  // Write / heavy endpoints: 30/min
  assert.equal(resolveRateLimitPolicy("/api/v1/7004/draft", "POST", false)?.limit, 30);
  assert.equal(resolveRateLimitPolicy("/api/v1/4868/parse", "POST", false)?.limit, 30);
  assert.equal(resolveRateLimitPolicy("/api/v1/7004/xml", "POST", false)?.limit, 30);

  // Standard endpoints & MCP: 60/min
  assert.equal(resolveRateLimitPolicy("/api/mcp", "POST", false)?.limit, 60);
  assert.equal(resolveRateLimitPolicy("/api/v1/7004/validate", "POST", false)?.limit, 60);

  // Authenticated B2B platform keys: 180/min
  const platformPolicy = resolveRateLimitPolicy("/api/v1/7004/draft", "POST", true);
  assert.equal(platformPolicy?.bucket, "platform");
  assert.equal(platformPolicy?.limit, 180);
});

test("Sliding-window rate limiter enforces 429 threshold, emits Retry-After, and recovers after 60s", async () => {
  resetInMemoryRateLimitStore();
  const baseTime = 1_800_000_000_000;
  const headers = new Headers({ "x-vercel-forwarded-for": "203.0.113.42, 10.0.0.1" });
  assert.equal(extractClientIp(headers), "203.0.113.42");

  // 15 allowed requests on /api/v1/7004/authorize
  for (let i = 0; i < 15; i++) {
    const decision = await checkApiRateLimit({
      pathname: "/api/v1/7004/authorize",
      method: "POST",
      headers,
      nowMs: baseTime + i * 100,
    });
    assert.ok(decision);
    assert.equal(decision.allowed, true);
    assert.equal(decision.remaining, 15 - (i + 1));
  }

  // 16th request inside the 60s window is blocked
  const blocked = await checkApiRateLimit({
    pathname: "/api/v1/7004/authorize",
    method: "POST",
    headers,
    nowMs: baseTime + 5_000,
  });
  assert.ok(blocked);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.ok(blocked.retryAfterSeconds >= 50);

  const blockedHeaders = buildRateLimitHeaders(blocked);
  assert.equal(blockedHeaders["X-RateLimit-Limit"], "15");
  assert.equal(blockedHeaders["X-RateLimit-Remaining"], "0");
  assert.ok(Number(blockedHeaders["Retry-After"]) >= 50);

  // Different IP is unaffected
  const otherIp = await checkApiRateLimit({
    pathname: "/api/v1/7004/authorize",
    method: "POST",
    headers: new Headers({ "x-forwarded-for": "198.51.100.9" }),
    nowMs: baseTime + 5_000,
  });
  assert.equal(otherIp?.allowed, true);

  // After 61 seconds, original IP's sliding window clears cleanly
  const recovered = await checkApiRateLimit({
    pathname: "/api/v1/7004/authorize",
    method: "POST",
    headers,
    nowMs: baseTime + 62_000,
  });
  assert.equal(recovered?.allowed, true);
  assert.equal(recovered?.remaining, 14);
});
