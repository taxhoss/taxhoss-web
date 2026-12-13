import crypto from "crypto";
import { NextRequest } from "next/server";
import { isDbPersistenceEnabled } from "@/lib/supabaseFilings";

export type PlatformKeyEnv = "test" | "live";
export type PlatformWebhookEvent =
  | "filing.paid"
  | "filing.transmitted"
  | "filing.accepted"
  | "filing.rejected"
  | "webhook.test";

export interface GeneratedPlatformApiKey {
  apiKey: string;
  keyPrefix: string;
  keyHash: string;
  env: PlatformKeyEnv;
}

export interface AuthenticatedPlatformOrg {
  org_id: string;
  org_name: string;
  env: PlatformKeyEnv;
  key_prefix: string;
  scopes: string[];
  credit_balance_usd: number;
  source: "supabase" | "dev_env";
}

export type PlatformAuthResult =
  | { ok: true; org: AuthenticatedPlatformOrg }
  | { ok: false; status: 401 | 403 | 503; code: string; message: string };

const API_KEY_REGEX = /^th_(test|live)_[a-f0-9]{32,64}$/;

export function hashPlatformApiKey(apiKey: string): string {
  return crypto.createHash("sha256").update(apiKey, "utf8").digest("hex");
}

/**
 * Generates a high-entropy scoped TaxHoss B2B API key (`th_test_...` or `th_live_...`).
 * Store ONLY `keyHash` and `keyPrefix` in Postgres; display `apiKey` once to the org admin.
 */
export function generatePlatformApiKey(
  env: PlatformKeyEnv
): GeneratedPlatformApiKey {
  const randomHex = crypto.randomBytes(24).toString("hex");
  const apiKey = `th_${env}_${randomHex}`;
  return {
    apiKey,
    keyPrefix: apiKey.slice(0, 14),
    keyHash: hashPlatformApiKey(apiKey),
    env,
  };
}

function getSupabaseHeaders(): { baseUrl: string; headers: Record<string, string> } {
  const url = (process.env.SUPABASE_URL ?? "").replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    apikey: key,
  };
  if (key.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${key}`;
  }
  return { baseUrl: `${url}/rest/v1`, headers };
}

/**
 * Verifies an `Authorization: Bearer th_test_...` or `th_live_...` header.
 * Supports Supabase `platform_api_keys` when DB persistence is enabled, plus an
 * optional `TAXHOSS_DEV_PLATFORM_KEY` for local/CI integration testing.
 */
export async function verifyPlatformBearerAuth(
  request: NextRequest
): Promise<PlatformAuthResult> {
  const header = request.headers.get("authorization") ?? "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  const rawKey = match ? match[1].trim() : "";

  if (!rawKey) {
    return {
      ok: false,
      status: 401,
      code: "MISSING_API_KEY",
      message:
        "Missing Authorization: Bearer th_test_... (or th_live_...) header.",
    };
  }

  if (!API_KEY_REGEX.test(rawKey)) {
    return {
      ok: false,
      status: 401,
      code: "INVALID_API_KEY_FORMAT",
      message: "API key must match TaxHoss format 'th_test_...' or 'th_live_...'.",
    };
  }

  // Optional dev/CI key fallback (constant-time comparison)
  const devKey = (process.env.TAXHOSS_DEV_PLATFORM_KEY ?? "").trim();
  if (devKey) {
    const a = Buffer.from(rawKey, "utf8");
    const b = Buffer.from(devKey, "utf8");
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      const env: PlatformKeyEnv = rawKey.startsWith("th_live_") ? "live" : "test";
      return {
        ok: true,
        org: {
          org_id: "org_dev_sandbox",
          org_name: "TaxHoss Dev Platform",
          env,
          key_prefix: rawKey.slice(0, 14),
          scopes: ["7004:write", "4868:write", "status:read", "webhooks:write"],
          credit_balance_usd: 900.0,
          source: "dev_env",
        },
      };
    }
  }

  if (!isDbPersistenceEnabled()) {
    return {
      ok: false,
      status: 401,
      code: "INVALID_API_KEY",
      message:
        "API key not recognized. Self-serve B2B platform API keys activate once Supabase persistence is enabled.",
    };
  }

  try {
    const keyHash = hashPlatformApiKey(rawKey);
    const { baseUrl, headers } = getSupabaseHeaders();
    const keyRes = await fetch(
      `${baseUrl}/platform_api_keys?key_hash=eq.${encodeURIComponent(keyHash)}&revoked_at=is.null&select=org_id,key_prefix,env,scopes&limit=1`,
      { headers, cache: "no-store" }
    );
    if (!keyRes.ok) {
      return {
        ok: false,
        status: 503,
        code: "AUTH_BACKEND_UNAVAILABLE",
        message: "Could not verify platform API key right now.",
      };
    }

    const keys = (await keyRes.json()) as Array<{
      org_id: string;
      key_prefix: string;
      env: PlatformKeyEnv;
      scopes: string[];
    }>;
    const foundKey = keys[0];
    if (!foundKey) {
      return {
        ok: false,
        status: 401,
        code: "INVALID_API_KEY",
        message: "API key is invalid or has been revoked.",
      };
    }

    const orgRes = await fetch(
      `${baseUrl}/platform_orgs?org_id=eq.${encodeURIComponent(foundKey.org_id)}&select=org_id,name,credit_balance_usd,status&limit=1`,
      { headers, cache: "no-store" }
    );
    const orgs = (await orgRes.json()) as Array<{
      org_id: string;
      name: string;
      credit_balance_usd: number;
      status: string;
    }>;
    const org = orgs[0];
    if (!org || org.status !== "active") {
      return {
        ok: false,
        status: 403,
        code: "ORG_SUSPENDED",
        message: "Platform organization is suspended or inactive.",
      };
    }

    // Fire-and-forget last_used_at stamp
    void fetch(
      `${baseUrl}/platform_api_keys?key_hash=eq.${encodeURIComponent(keyHash)}`,
      {
        method: "PATCH",
        headers: { ...headers, Prefer: "return=minimal" },
        body: JSON.stringify({ last_used_at: new Date().toISOString() }),
      }
    );

    return {
      ok: true,
      org: {
        org_id: org.org_id,
        org_name: org.name,
        env: foundKey.env,
        key_prefix: foundKey.key_prefix,
        scopes: Array.isArray(foundKey.scopes) ? foundKey.scopes : [],
        credit_balance_usd: Number(org.credit_balance_usd),
        source: "supabase",
      },
    };
  } catch {
    return {
      ok: false,
      status: 503,
      code: "AUTH_BACKEND_ERROR",
      message: "Temporary error verifying API key.",
    };
  }
}

/**
 * Signs an outbound TaxHoss webhook payload using HMAC-SHA256:
 * Header format: `X-TaxHoss-Signature: t=<unix_seconds>,v1=<hex_hmac_sha256>`
 */
export function signTaxHossWebhook(
  rawBody: string,
  signingSecret: string,
  timestampSec: number = Math.floor(Date.now() / 1000)
): { header: string; timestamp: number; signature: string } {
  const signature = crypto
    .createHmac("sha256", signingSecret)
    .update(`${timestampSec}.${rawBody}`, "utf8")
    .digest("hex");
  return {
    header: `t=${timestampSec},v1=${signature}`,
    timestamp: timestampSec,
    signature,
  };
}

/**
 * Verifies an `X-TaxHoss-Signature` webhook header with constant-time comparison
 * and replay tolerance (default 300 seconds).
 */
export function verifyTaxHossWebhook(
  rawBody: string,
  signatureHeader: string | null,
  signingSecret: string,
  toleranceSeconds: number = 300
): { ok: true; timestamp: number } | { ok: false; reason: string } {
  if (!signatureHeader || !signingSecret) {
    return { ok: false, reason: "Missing X-TaxHoss-Signature header or secret." };
  }

  let tsStr = "";
  let sigHex = "";
  for (const part of signatureHeader.split(",").map((s) => s.trim())) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx);
    const v = part.slice(idx + 1);
    if (k === "t") tsStr = v;
    if (k === "v1") sigHex = v;
  }

  const ts = Number(tsStr);
  if (!Number.isFinite(ts) || !/^[a-f0-9]{64}$/i.test(sigHex)) {
    return { ok: false, reason: "Malformed X-TaxHoss-Signature header." };
  }

  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - ts) > toleranceSeconds) {
    return { ok: false, reason: "Webhook timestamp outside replay tolerance." };
  }

  const expected = signTaxHossWebhook(rawBody, signingSecret, ts).signature;
  const a = Buffer.from(sigHex, "hex");
  const b = Buffer.from(expected, "hex");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, reason: "Signature mismatch." };
  }

  return { ok: true, timestamp: ts };
}

/**
 * Dispatches an HMAC-signed JSON webhook event to a registered B2B HTTPS endpoint.
 */
export async function dispatchPlatformWebhook(params: {
  targetUrl: string;
  signingSecret: string;
  event: PlatformWebhookEvent;
  filingId: string;
  data: Record<string, unknown>;
}): Promise<{
  ok: boolean;
  deliveryId: string;
  httpStatus?: number;
  signatureHeader: string;
  error?: string;
}> {
  const deliveryId = `whd_${crypto.randomBytes(10).toString("hex")}`;
  const payload = JSON.stringify({
    id: deliveryId,
    event: params.event,
    created_at: new Date().toISOString(),
    filing_id: params.filingId,
    data: params.data,
  });
  const signed = signTaxHossWebhook(payload, params.signingSecret);

  try {
    const url = new URL(params.targetUrl);
    if (url.protocol !== "https:") {
      return {
        ok: false,
        deliveryId,
        signatureHeader: signed.header,
        error: "Webhook target_url must use https://.",
      };
    }

    const res = await fetch(url.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-TaxHoss-Event": params.event,
        "X-TaxHoss-Delivery-Id": deliveryId,
        "X-TaxHoss-Signature": signed.header,
        "User-Agent": "TaxHoss-Webhooks/1.0",
      },
      body: payload,
      signal: AbortSignal.timeout(10_000),
    });

    return {
      ok: res.ok,
      deliveryId,
      httpStatus: res.status,
      signatureHeader: signed.header,
      error: res.ok ? undefined : `Endpoint returned HTTP ${res.status}`,
    };
  } catch (err) {
    return {
      ok: false,
      deliveryId,
      signatureHeader: signed.header,
      error: err instanceof Error ? err.message : "Webhook delivery failed.",
    };
  }
}
