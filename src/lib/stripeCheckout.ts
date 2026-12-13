import crypto from "crypto";
import { SITE_CONFIG } from "@/lib/config";

export type StripeCheckoutMode = "disabled" | "test" | "live";

/**
 * Determines whether Stripe Checkout is active while strictly enforcing
 * IRS Pub. 3112 pre-launch protection:
 * - sk_test_... keys activate Stripe Test Mode immediately for integration testing.
 * - sk_live_... keys ONLY activate when TAXHOSS_ENABLE_LIVE_CHECKOUT=true is
 *   explicitly set after IRS MeF ATS certification is complete.
 */
export function getStripeCheckoutMode(): StripeCheckoutMode {
  const key = (process.env.STRIPE_SECRET_KEY ?? "").trim();
  if (!key) return "disabled";
  if (key.startsWith("sk_test_")) return "test";
  if (
    key.startsWith("sk_live_") &&
    process.env.TAXHOSS_ENABLE_LIVE_CHECKOUT === "true"
  ) {
    return "live";
  }
  return "disabled";
}

export interface CreateCheckoutSessionParams {
  formNumber?: "7004" | "4868";
  filingId: string;
  authorizationId: string;
  token: string;
  entityName: string;
  formCode: string;
  taxYear: number;
  derivedNameControl: string;
  receiptEmail: string;
  priceUsd: number;
  originUrl?: string;
}

export interface StripeCheckoutSessionResult {
  id: string;
  url: string;
  payment_status: string;
  mode: StripeCheckoutMode;
}

/**
 * Creates a Stripe Hosted Checkout Session ($9 flat Form 7004 filing fee,
 * supporting Apple Pay, Google Pay, and cards) using Stripe's REST API directly.
 */
export async function createForm7004CheckoutSession(
  params: CreateCheckoutSessionParams
): Promise<StripeCheckoutSessionResult> {
  const stripeMode = getStripeCheckoutMode();
  if (stripeMode === "disabled") {
    throw new Error("Stripe Checkout is not enabled in this environment.");
  }

  const secretKey = process.env.STRIPE_SECRET_KEY!.trim();
  const baseUrl = (params.originUrl || SITE_CONFIG.url).replace(/\/$/, "");
  const amountCents = Math.round(params.priceUsd * 100);

  const formNum = params.formNumber ?? "7004";
  const routeSegment = formNum === "4868" ? "4868" : "7004";
  const form = new URLSearchParams();
  form.set("mode", "payment");
  form.set("client_reference_id", params.filingId);
  form.set("customer_email", params.receiptEmail);
  form.set(
    "success_url",
    `${baseUrl}/${routeSegment}/${encodeURIComponent(params.token)}?checkout=success&session_id={CHECKOUT_SESSION_ID}`
  );
  form.set(
    "cancel_url",
    `${baseUrl}/${routeSegment}/${encodeURIComponent(params.token)}?checkout=canceled`
  );
  form.set("line_items[0][quantity]", "1");
  form.set("line_items[0][price_data][currency]", "usd");
  form.set("line_items[0][price_data][unit_amount]", String(amountCents));
  form.set(
    "line_items[0][price_data][product_data][name]",
    formNum === "4868"
      ? `IRS Form 4868 Individual Tax Extension (${params.taxYear})`
      : `IRS Form 7004 Electronic Filing (${params.taxYear} · Code ${params.formCode})`
  );
  form.set(
    "line_items[0][price_data][product_data][description]",
    `Flat federal Form ${formNum} transmission for ${params.entityName} via TaxHoss.com. No subscription.`
  );

  // Attach non-PII reconciliation metadata (never pass raw EIN/SSN into Stripe metadata)
  form.set("metadata[form_number]", formNum);
  form.set("metadata[filing_id]", params.filingId);
  form.set("metadata[authorization_id]", params.authorizationId);
  form.set("metadata[entity_name]", params.entityName.slice(0, 80));
  form.set("metadata[form_code]", params.formCode);
  form.set("metadata[tax_year]", String(params.taxYear));
  form.set("metadata[derived_name_control]", params.derivedNameControl);
  form.set("metadata[receipt_email]", params.receiptEmail);
  form.set("payment_intent_data[metadata][form_number]", formNum);
  form.set("payment_intent_data[metadata][filing_id]", params.filingId);
  form.set(
    "payment_intent_data[metadata][authorization_id]",
    params.authorizationId
  );

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "Idempotency-Key": `taxhoss_7004_${params.filingId}_${params.authorizationId}`,
    },
    body: form.toString(),
  });

  const data = (await res.json()) as {
    id?: string;
    url?: string;
    payment_status?: string;
    error?: { message?: string };
  };

  if (!res.ok || !data.id || !data.url) {
    throw new Error(
      data?.error?.message ||
        `Stripe Checkout session creation failed (${res.status}).`
    );
  }

  return {
    id: data.id,
    url: data.url,
    payment_status: data.payment_status ?? "unpaid",
    mode: stripeMode,
  };
}

export async function retrieveStripeCheckoutSession(sessionId: string): Promise<{
  id: string;
  payment_status: string;
  amount_total: number;
  currency: string;
  client_reference_id: string | null;
} | null> {
  const stripeMode = getStripeCheckoutMode();
  if (stripeMode === "disabled" || !/^cs_(test|live)_[A-Za-z0-9_]+$/.test(sessionId)) {
    return null;
  }

  try {
    const res = await fetch(
      `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY!.trim()}`,
        },
        cache: "no-store",
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      id: string;
      payment_status: string;
      amount_total: number;
      currency: string;
      client_reference_id: string | null;
    };
    return data;
  } catch {
    return null;
  }
}

/**
 * Verifies a Stripe-Signature webhook header using HMAC-SHA256 with constant-time
 * comparison and replay-window tolerance (default 300 seconds).
 */
export function verifyStripeWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  webhookSecret: string,
  toleranceSeconds: number = 300
): { ok: true; timestamp: number } | { ok: false; reason: string } {
  if (!signatureHeader || !webhookSecret) {
    return { ok: false, reason: "Missing Stripe-Signature header or webhook secret." };
  }

  const parts = signatureHeader.split(",").map((p) => p.trim());
  let timestampStr = "";
  const signatures: string[] = [];

  for (const part of parts) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const k = part.slice(0, eq);
    const v = part.slice(eq + 1);
    if (k === "t") timestampStr = v;
    if (k === "v1") signatures.push(v);
  }

  const timestamp = Number(timestampStr);
  if (!Number.isFinite(timestamp) || signatures.length === 0) {
    return { ok: false, reason: "Malformed Stripe-Signature header." };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - timestamp) > toleranceSeconds) {
    return {
      ok: false,
      reason: "Stripe webhook timestamp is outside the allowed replay tolerance window.",
    };
  }

  const expectedHex = crypto
    .createHmac("sha256", webhookSecret)
    .update(`${timestamp}.${rawBody}`, "utf8")
    .digest("hex");
  const expectedBuf = Buffer.from(expectedHex, "hex");

  for (const sig of signatures) {
    if (!/^[a-f0-9]{64}$/i.test(sig)) continue;
    const sigBuf = Buffer.from(sig, "hex");
    if (
      sigBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return { ok: true, timestamp };
    }
  }

  return { ok: false, reason: "Stripe webhook signature mismatch." };
}
