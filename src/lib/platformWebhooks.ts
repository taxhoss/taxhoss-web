import crypto from "crypto";
import {
  PlatformWebhookEvent,
  dispatchPlatformWebhook,
} from "@/lib/platformAuth";
import {
  decryptFromPgBytea,
  encryptToPgBytea,
  isDbPersistenceEnabled,
} from "@/lib/supabaseFilings";

export const SUBSCRIBABLE_WEBHOOK_EVENTS: PlatformWebhookEvent[] = [
  "filing.paid",
  "filing.transmitted",
  "filing.accepted",
  "filing.rejected",
];

const SUBSCRIBABLE_SET = new Set<string>(SUBSCRIBABLE_WEBHOOK_EVENTS);

function getSupabaseRestConfig(): {
  baseUrl: string;
  headers: Record<string, string>;
} {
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
 * Validates an outbound B2B webhook destination URL against strict SSRF & TLS rules:
 * - Must use `https://`
 * - Rejects localhost, private RFC 1918 IPv4, link-local/cloud metadata (169.254.x.x),
 *   IPv6 loopback/ULA, and `.local` / `.internal` hostnames.
 */
export function validateWebhookTargetUrl(
  rawUrl: string
): { ok: true; normalizedUrl: string } | { ok: false; reason: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 1024) {
    return { ok: false, reason: "target_url must be a valid HTTPS URL (max 1024 chars)." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, reason: "target_url is not a valid URL." };
  }

  if (parsed.protocol !== "https:") {
    return { ok: false, reason: "Webhook target_url must use https://." };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, reason: "Webhook target_url must not include embedded credentials." };
  }

  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    !host ||
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".home.arpa")
  ) {
    return { ok: false, reason: "Webhook target_url cannot point to a local or internal hostname." };
  }

  // Block raw IPv6 private/loopback/link-local addresses
  if (host.includes(":")) {
    if (
      host === "::1" ||
      host === "::" ||
      host.startsWith("fc") ||
      host.startsWith("fd") ||
      host.startsWith("fe80") ||
      host.startsWith("::ffff:127.") ||
      host.startsWith("::ffff:10.") ||
      host.startsWith("::ffff:192.168.") ||
      host.startsWith("::ffff:169.254.")
    ) {
      return { ok: false, reason: "Webhook target_url cannot point to a private IPv6 address." };
    }
  }

  // Block raw IPv4 loopback, private RFC 1918, link-local / cloud metadata, and CGNAT ranges
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      a >= 224
    ) {
      return {
        ok: false,
        reason: "Webhook target_url cannot point to a private, loopback, or metadata IPv4 address.",
      };
    }
  }

  return { ok: true, normalizedUrl: parsed.toString() };
}

export function normalizeSubscribedEvents(raw: unknown): PlatformWebhookEvent[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return ["filing.paid", "filing.transmitted", "filing.accepted", "filing.rejected"];
  }
  const unique = new Set<PlatformWebhookEvent>();
  for (const item of raw) {
    if (typeof item === "string" && SUBSCRIBABLE_SET.has(item.trim())) {
      unique.add(item.trim() as PlatformWebhookEvent);
    }
  }
  return Array.from(unique);
}

export interface PlatformWebhookSummary {
  webhook_id: string;
  target_url: string;
  events: string[];
  active: boolean;
  created_at: string;
}

export interface WebhookDeliveryLogRow {
  delivery_id: string;
  webhook_id: string;
  filing_id: string | null;
  event_type: string;
  http_status: number | null;
  delivered: boolean;
  error_message: string | null;
  attempted_at: string;
}

export async function registerPlatformWebhookInDb(params: {
  orgId: string;
  targetUrl: string;
  events?: PlatformWebhookEvent[];
}): Promise<{
  webhook_id: string;
  target_url: string;
  events: PlatformWebhookEvent[];
  signing_secret: string;
}> {
  const urlCheck = validateWebhookTargetUrl(params.targetUrl);
  if (!urlCheck.ok) {
    throw new Error(urlCheck.reason);
  }
  if (!isDbPersistenceEnabled()) {
    throw new Error("Database persistence is not enabled on this server.");
  }

  const webhookId = `wh_${crypto.randomBytes(10).toString("hex")}`;
  const signingSecret = `whsec_th_${crypto.randomBytes(24).toString("hex")}`;
  const events =
    params.events && params.events.length > 0
      ? params.events
      : [...SUBSCRIBABLE_WEBHOOK_EVENTS];

  const { baseUrl, headers } = getSupabaseRestConfig();
  const res = await fetch(`${baseUrl}/platform_webhooks`, {
    method: "POST",
    headers: { ...headers, Prefer: "return=minimal" },
    body: JSON.stringify({
      webhook_id: webhookId,
      org_id: params.orgId,
      target_url: urlCheck.normalizedUrl,
      encrypted_signing_secret: encryptToPgBytea(signingSecret),
      events,
      active: true,
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(
      `Supabase platform_webhooks insert failed (${res.status}): ${detail}`
    );
  }

  return {
    webhook_id: webhookId,
    target_url: urlCheck.normalizedUrl,
    events,
    signing_secret: signingSecret,
  };
}

export async function listPlatformWebhooksFromDb(orgId: string): Promise<{
  webhooks: PlatformWebhookSummary[];
  recent_deliveries: WebhookDeliveryLogRow[];
}> {
  if (!isDbPersistenceEnabled()) {
    return { webhooks: [], recent_deliveries: [] };
  }
  const { baseUrl, headers } = getSupabaseRestConfig();

  const whRes = await fetch(
    `${baseUrl}/platform_webhooks?org_id=eq.${encodeURIComponent(orgId)}&order=created_at.desc&select=webhook_id,target_url,events,active,created_at`,
    { headers, cache: "no-store" }
  );
  if (!whRes.ok) {
    return { webhooks: [], recent_deliveries: [] };
  }
  const webhooks = (await whRes.json()) as PlatformWebhookSummary[];
  if (webhooks.length === 0) {
    return { webhooks: [], recent_deliveries: [] };
  }

  const idsCsv = webhooks.map((w) => w.webhook_id).join(",");
  const delRes = await fetch(
    `${baseUrl}/webhook_deliveries?webhook_id=in.(${encodeURIComponent(idsCsv)})&order=attempted_at.desc&limit=25&select=delivery_id,webhook_id,filing_id,event_type,http_status,delivered,error_message,attempted_at`,
    { headers, cache: "no-store" }
  );
  const recentDeliveries = delRes.ok
    ? ((await delRes.json()) as WebhookDeliveryLogRow[])
    : [];

  return { webhooks, recent_deliveries: recentDeliveries };
}

export async function deletePlatformWebhookInDb(
  orgId: string,
  webhookId: string
): Promise<boolean> {
  if (!isDbPersistenceEnabled()) return false;
  const { baseUrl, headers } = getSupabaseRestConfig();
  const res = await fetch(
    `${baseUrl}/platform_webhooks?org_id=eq.${encodeURIComponent(orgId)}&webhook_id=eq.${encodeURIComponent(webhookId)}`,
    {
      method: "DELETE",
      headers: { ...headers, Prefer: "return=representation" },
    }
  );
  if (!res.ok) return false;
  const rows = (await res.json()) as unknown[];
  return rows.length > 0;
}

async function recordWebhookDeliveryInDb(params: {
  deliveryId: string;
  webhookId: string;
  filingId: string | null;
  eventType: PlatformWebhookEvent;
  httpStatus?: number;
  delivered: boolean;
  errorMessage?: string;
}): Promise<void> {
  if (!isDbPersistenceEnabled()) return;
  try {
    const { baseUrl, headers } = getSupabaseRestConfig();
    await fetch(`${baseUrl}/webhook_deliveries`, {
      method: "POST",
      headers: { ...headers, Prefer: "return=minimal" },
      body: JSON.stringify({
        delivery_id: params.deliveryId,
        webhook_id: params.webhookId,
        filing_id: params.filingId,
        event_type: params.eventType,
        http_status: params.httpStatus ?? null,
        delivered: params.delivered,
        error_message: params.errorMessage
          ? params.errorMessage.slice(0, 300)
          : null,
        attempted_at: new Date().toISOString(),
      }),
    });
  } catch {
    // Non-fatal audit log write failure
  }
}

async function resolveOrgIdForFiling(filingId: string): Promise<string | null> {
  if (!isDbPersistenceEnabled()) return null;
  try {
    const { baseUrl, headers } = getSupabaseRestConfig();
    const res = await fetch(
      `${baseUrl}/filings?filing_id=eq.${encodeURIComponent(filingId)}&select=platform_org_id&limit=1`,
      { headers, cache: "no-store" }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{ platform_org_id?: string | null }>;
    return rows[0]?.platform_org_id ?? null;
  } catch {
    return null;
  }
}

export interface WebhookDispatchSummary {
  org_id: string | null;
  matched: number;
  delivered: number;
  failed: number;
  deliveries: Array<{
    webhook_id: string;
    delivery_id: string;
    delivered: boolean;
    http_status?: number;
    error?: string;
  }>;
}

/**
 * Fans out an HMAC-SHA256 signed TaxHoss webhook event to all active `platform_webhooks`
 * registered for a filing's B2B organization and logs every attempt to `webhook_deliveries`.
 * Never throws; safe to call directly from Stripe webhooks and MeF worker batches.
 */
export async function emitPlatformFilingWebhook(params: {
  orgId?: string | null;
  filingId: string;
  formNumber: "7004" | "4868";
  event: PlatformWebhookEvent;
  webhookIdFilter?: string;
  data: Record<string, unknown>;
}): Promise<WebhookDispatchSummary> {
  const empty: WebhookDispatchSummary = {
    org_id: params.orgId ?? null,
    matched: 0,
    delivered: 0,
    failed: 0,
    deliveries: [],
  };

  if (!isDbPersistenceEnabled()) return empty;

  const orgId = params.orgId ?? (await resolveOrgIdForFiling(params.filingId));
  if (!orgId) return empty;

  try {
    const { baseUrl, headers } = getSupabaseRestConfig();
    const filter = params.webhookIdFilter
      ? `&webhook_id=eq.${encodeURIComponent(params.webhookIdFilter)}`
      : "";
    const res = await fetch(
      `${baseUrl}/platform_webhooks?org_id=eq.${encodeURIComponent(orgId)}&active=eq.true${filter}&select=webhook_id,target_url,encrypted_signing_secret,events`,
      { headers, cache: "no-store" }
    );
    if (!res.ok) return { ...empty, org_id: orgId };

    const targets = (await res.json()) as Array<{
      webhook_id: string;
      target_url: string;
      encrypted_signing_secret: string;
      events: string[];
    }>;

    const matching = targets.filter(
      (wh) =>
        params.event === "webhook.test" ||
        (Array.isArray(wh.events) && wh.events.includes(params.event))
    );

    const summary: WebhookDispatchSummary = {
      org_id: orgId,
      matched: matching.length,
      delivered: 0,
      failed: 0,
      deliveries: [],
    };

    for (const wh of matching) {
      const urlCheck = validateWebhookTargetUrl(wh.target_url);
      if (!urlCheck.ok) {
        const deliveryId = `whd_${crypto.randomBytes(10).toString("hex")}`;
        await recordWebhookDeliveryInDb({
          deliveryId,
          webhookId: wh.webhook_id,
          filingId: params.filingId,
          eventType: params.event,
          delivered: false,
          errorMessage: urlCheck.reason,
        });
        summary.failed++;
        summary.deliveries.push({
          webhook_id: wh.webhook_id,
          delivery_id: deliveryId,
          delivered: false,
          error: urlCheck.reason,
        });
        continue;
      }

      let signingSecret: string;
      try {
        signingSecret = decryptFromPgBytea(wh.encrypted_signing_secret);
      } catch {
        const deliveryId = `whd_${crypto.randomBytes(10).toString("hex")}`;
        await recordWebhookDeliveryInDb({
          deliveryId,
          webhookId: wh.webhook_id,
          filingId: params.filingId,
          eventType: params.event,
          delivered: false,
          errorMessage: "Could not decrypt webhook signing secret.",
        });
        summary.failed++;
        continue;
      }

      const outcome = await dispatchPlatformWebhook({
        targetUrl: urlCheck.normalizedUrl,
        signingSecret,
        event: params.event,
        filingId: params.filingId,
        data: {
          form: params.formNumber,
          ...params.data,
        },
      });

      await recordWebhookDeliveryInDb({
        deliveryId: outcome.deliveryId,
        webhookId: wh.webhook_id,
        filingId: params.filingId,
        eventType: params.event,
        httpStatus: outcome.httpStatus,
        delivered: outcome.ok,
        errorMessage: outcome.error,
      });

      if (outcome.ok) summary.delivered++;
      else summary.failed++;

      summary.deliveries.push({
        webhook_id: wh.webhook_id,
        delivery_id: outcome.deliveryId,
        delivered: outcome.ok,
        http_status: outcome.httpStatus,
        error: outcome.error,
      });
    }

    return summary;
  } catch {
    return { ...empty, org_id: orgId };
  }
}
