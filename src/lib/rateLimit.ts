/**
 * Edge-compatible sliding-window API rate limiter for TaxHoss /api/v1/* and /api/mcp.
 *
 * - Uses Upstash Redis REST (if UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN are set)
 *   for globally consistent multi-POP counters.
 * - Automatically falls back to a bounded in-memory sliding-window store per runtime instance
 *   with zero external dependencies.
 */

export interface RateLimitPolicy {
  bucket: "authorize" | "write" | "standard" | "platform";
  limit: number;
  windowSeconds: number;
}

export interface RateLimitDecision {
  allowed: boolean;
  bucket: RateLimitPolicy["bucket"];
  limit: number;
  remaining: number;
  resetEpochSeconds: number;
  retryAfterSeconds: number;
  backend: "memory" | "upstash_redis";
}

const MAX_IN_MEMORY_KEYS = 5_000;

interface MemoryWindowEntry {
  timestamps: number[];
  expiresAtMs: number;
}

const memoryStore = new Map<string, MemoryWindowEntry>();

export function resetInMemoryRateLimitStore(): void {
  memoryStore.clear();
}

/**
 * Resolves the client IP from Vercel / reverse-proxy headers without logging or persisting PII.
 */
export function extractClientIp(headers: Headers): string {
  const vercelForwarded = headers.get("x-vercel-forwarded-for");
  if (vercelForwarded) {
    const first = vercelForwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown";
}

/**
 * Extracts a safe, non-secret caller key prefix if a TaxHoss platform Bearer key is supplied.
 */
export function extractPlatformKeyPrefix(headers: Headers): string | null {
  const auth = headers.get("authorization") ?? "";
  const match = auth.match(/^Bearer\s+(th_(?:test|live)_[A-Za-z0-9_-]{8,})/i);
  if (!match) return null;
  // Use only a short prefix (never the full secret) as a rate-limit bucket key
  return match[1].slice(0, 18);
}

/**
 * Selects the tiered rate-limit policy for an API request.
 * Returns null for exempt requests (CORS preflight OPTIONS, webhooks, internal workers).
 */
export function resolveRateLimitPolicy(
  pathname: string,
  method: string,
  hasPlatformKey: boolean
): RateLimitPolicy | null {
  if (method.toUpperCase() === "OPTIONS") {
    return null;
  }

  // Never throttle Stripe webhooks, internal MeF worker, or public status health checks
  if (
    pathname.startsWith("/api/webhooks/") ||
    pathname.startsWith("/api/internal/") ||
    pathname === "/api/status"
  ) {
    return null;
  }

  const isManagedApi =
    pathname === "/api/mcp" || pathname.startsWith("/api/v1/");
  if (!isManagedApi) {
    return null;
  }

  // Authenticated B2B platform keys receive a higher wholesale rate limit
  if (hasPlatformKey) {
    return {
      bucket: "platform",
      limit: 180,
      windowSeconds: 60,
    };
  }

  // Tightest limit on authorization endpoints (creates Stripe Checkout sessions & DB writes)
  if (
    pathname === "/api/v1/7004/authorize" ||
    pathname === "/api/v1/4868/authorize"
  ) {
    return {
      bucket: "authorize",
      limit: 15,
      windowSeconds: 60,
    };
  }

  // Medium limit on draft creation, PDF/JSON parsing, and MeF XML/ZIP generation
  if (
    pathname === "/api/v1/7004/draft" ||
    pathname === "/api/v1/4868/draft" ||
    pathname === "/api/v1/7004/parse" ||
    pathname === "/api/v1/4868/parse" ||
    pathname === "/api/v1/7004/xml" ||
    pathname === "/api/v1/4868/xml"
  ) {
    return {
      bucket: "write",
      limit: 30,
      windowSeconds: 60,
    };
  }

  // Standard limit for /api/mcp, stateless validators, status polling, and platform auth checks
  return {
    bucket: "standard",
    limit: 60,
    windowSeconds: 60,
  };
}

function pruneMemoryStoreIfNeeded(nowMs: number): void {
  if (memoryStore.size < MAX_IN_MEMORY_KEYS) return;
  for (const [k, entry] of memoryStore.entries()) {
    if (entry.expiresAtMs <= nowMs || entry.timestamps.length === 0) {
      memoryStore.delete(k);
    }
    if (memoryStore.size < MAX_IN_MEMORY_KEYS * 0.8) break;
  }
  // If still full, evict oldest insertion entries
  while (memoryStore.size >= MAX_IN_MEMORY_KEYS) {
    const oldestKey = memoryStore.keys().next().value;
    if (!oldestKey) break;
    memoryStore.delete(oldestKey);
  }
}

export function checkInMemoryRateLimit(
  key: string,
  policy: RateLimitPolicy,
  nowMs: number = Date.now()
): RateLimitDecision {
  const windowMs = policy.windowSeconds * 1000;
  const windowStartMs = nowMs - windowMs;

  pruneMemoryStoreIfNeeded(nowMs);

  const existing = memoryStore.get(key);
  const activeTimestamps = existing
    ? existing.timestamps.filter((ts) => ts > windowStartMs)
    : [];

  if (activeTimestamps.length >= policy.limit) {
    const oldestInWindow = activeTimestamps[0] ?? nowMs;
    const resetMs = oldestInWindow + windowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((resetMs - nowMs) / 1000));

    memoryStore.set(key, {
      timestamps: activeTimestamps,
      expiresAtMs: nowMs + windowMs,
    });

    return {
      allowed: false,
      bucket: policy.bucket,
      limit: policy.limit,
      remaining: 0,
      resetEpochSeconds: Math.ceil(resetMs / 1000),
      retryAfterSeconds,
      backend: "memory",
    };
  }

  activeTimestamps.push(nowMs);
  memoryStore.set(key, {
    timestamps: activeTimestamps,
    expiresAtMs: nowMs + windowMs,
  });

  const oldestInWindow = activeTimestamps[0] ?? nowMs;
  const resetMs = oldestInWindow + windowMs;

  return {
    allowed: true,
    bucket: policy.bucket,
    limit: policy.limit,
    remaining: Math.max(0, policy.limit - activeTimestamps.length),
    resetEpochSeconds: Math.ceil(resetMs / 1000),
    retryAfterSeconds: 0,
    backend: "memory",
  };
}

async function checkUpstashRateLimit(
  key: string,
  policy: RateLimitPolicy,
  nowMs: number
): Promise<RateLimitDecision | null> {
  const restUrl = (process.env.UPSTASH_REDIS_REST_URL ?? "").trim();
  const restToken = (process.env.UPSTASH_REDIS_REST_TOKEN ?? "").trim();
  if (!restUrl || !restToken) return null;

  const windowSec = policy.windowSeconds;
  const windowBucket = Math.floor(nowMs / (windowSec * 1000));
  const redisKey = `taxhoss:rl:${key}:${windowBucket}`;
  const resetEpochSeconds = (windowBucket + 1) * windowSec;

  try {
    const res = await fetch(`${restUrl.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${restToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", redisKey],
        ["EXPIRE", redisKey, windowSec + 5],
      ]),
      cache: "no-store",
    });

    if (!res.ok) return null;
    const results = (await res.json()) as Array<{ result?: number }>;
    const count = Number(results?.[0]?.result ?? 0);
    if (!Number.isFinite(count) || count <= 0) return null;

    const allowed = count <= policy.limit;
    const retryAfterSeconds = allowed
      ? 0
      : Math.max(1, resetEpochSeconds - Math.floor(nowMs / 1000));

    return {
      allowed,
      bucket: policy.bucket,
      limit: policy.limit,
      remaining: Math.max(0, policy.limit - count),
      resetEpochSeconds,
      retryAfterSeconds,
      backend: "upstash_redis",
    };
  } catch {
    return null;
  }
}

export async function checkApiRateLimit(params: {
  pathname: string;
  method: string;
  headers: Headers;
  nowMs?: number;
}): Promise<RateLimitDecision | null> {
  const platformPrefix = extractPlatformKeyPrefix(params.headers);
  const policy = resolveRateLimitPolicy(
    params.pathname,
    params.method,
    Boolean(platformPrefix)
  );
  if (!policy) return null;

  const clientIp = extractClientIp(params.headers);
  const actor = platformPrefix ? `pk:${platformPrefix}` : `ip:${clientIp}`;
  const key = `${policy.bucket}:${actor}`;
  const nowMs = params.nowMs ?? Date.now();

  const distributed = await checkUpstashRateLimit(key, policy, nowMs);
  if (distributed) return distributed;

  return checkInMemoryRateLimit(key, policy, nowMs);
}

export function buildRateLimitHeaders(
  decision: RateLimitDecision
): Record<string, string> {
  const headers: Record<string, string> = {
    "X-RateLimit-Limit": String(decision.limit),
    "X-RateLimit-Remaining": String(decision.remaining),
    "X-RateLimit-Reset": String(decision.resetEpochSeconds),
    "X-RateLimit-Policy": `${decision.limit};w=60;bucket="${decision.bucket}"`,
  };
  if (!decision.allowed && decision.retryAfterSeconds > 0) {
    headers["Retry-After"] = String(decision.retryAfterSeconds);
  }
  return headers;
}
