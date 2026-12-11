import { NextRequest, NextResponse } from "next/server";
import { sendForm7004ConfirmationEmail } from "@/lib/resendReceipts";
import {
  getStripeCheckoutMode,
  verifyStripeWebhookSignature,
} from "@/lib/stripeCheckout";
import { recordStripePaymentInDb } from "@/lib/supabaseFilings";

interface StripeEventObject {
  id?: string;
  payment_intent?: string | null;
  client_reference_id?: string | null;
  amount_total?: number;
  amount?: number;
  currency?: string;
  customer_details?: { email?: string | null };
  customer_email?: string | null;
  metadata?: Record<string, string | undefined>;
}

interface StripeWebhookEvent {
  id?: string;
  type?: string;
  livemode?: boolean;
  data?: {
    object?: StripeEventObject;
  };
}

export async function POST(request: NextRequest) {
  const webhookSecret = (process.env.STRIPE_WEBHOOK_SECRET ?? "").trim();
  if (!webhookSecret) {
    return NextResponse.json(
      {
        ok: false,
        error: "STRIPE_WEBHOOK_NOT_CONFIGURED",
        message: "STRIPE_WEBHOOK_SECRET is not configured on this server.",
      },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("stripe-signature");
  const verified = verifyStripeWebhookSignature(
    rawBody,
    signature,
    webhookSecret
  );

  if (!verified.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: "INVALID_STRIPE_SIGNATURE",
        message: verified.reason,
      },
      { status: 400 }
    );
  }

  let event: StripeWebhookEvent;
  try {
    event = JSON.parse(rawBody) as StripeWebhookEvent;
  } catch {
    return NextResponse.json(
      { ok: false, error: "INVALID_EVENT_JSON" },
      { status: 400 }
    );
  }

  const eventType = event.type ?? "";
  const obj = event.data?.object ?? {};
  const meta = obj.metadata ?? {};
  const filingId = (meta.filing_id ?? obj.client_reference_id ?? "").trim();

  if (!filingId) {
    // Acknowledge unrelated Stripe events cleanly so Stripe doesn't retry forever
    return NextResponse.json(
      { ok: true, received: true, ignored: true, type: eventType },
      { status: 200 }
    );
  }

  try {
    if (
      eventType === "checkout.session.completed" ||
      eventType === "checkout.session.async_payment_succeeded"
    ) {
      const amountCents = Number(obj.amount_total ?? 900);
      const amountUsd = Math.round(amountCents) / 100;

      await recordStripePaymentInDb({
        filingId,
        stripeCheckoutSessionId: obj.id ?? null,
        stripePaymentIntentId:
          typeof obj.payment_intent === "string" ? obj.payment_intent : null,
        amountUsd,
        currency: obj.currency ?? "usd",
        paymentStatus: "succeeded",
      });

      const receiptEmail = (
        meta.receipt_email ??
        obj.customer_details?.email ??
        obj.customer_email ??
        ""
      ).trim();

      if (receiptEmail) {
        await sendForm7004ConfirmationEmail({
          to: receiptEmail,
          filingId,
          authorizationId: meta.authorization_id,
          entityName: `Form 7004 (${meta.derived_name_control || filingId})`,
          formCode: meta.form_code || "09",
          taxYear: Number(meta.tax_year || 2026),
          extendedDueDate: null,
          statusLabel: "Payment Received — Queued for IRS MeF",
          amountPaidUsd: amountUsd,
          mode:
            event.livemode && getStripeCheckoutMode() === "live"
              ? "production"
              : "sandbox",
        });
      }

      return NextResponse.json(
        {
          ok: true,
          received: true,
          event_id: event.id ?? null,
          type: eventType,
          filing_id: filingId,
          next_status: "paid_queued",
        },
        { status: 200 }
      );
    }

    if (eventType === "payment_intent.payment_failed") {
      const amountUsd = Math.round(Number(obj.amount ?? 900)) / 100;
      await recordStripePaymentInDb({
        filingId,
        stripePaymentIntentId: obj.id ?? null,
        amountUsd,
        currency: obj.currency ?? "usd",
        paymentStatus: "failed",
      });
    } else if (eventType === "charge.refunded") {
      const amountUsd = Math.round(Number(obj.amount ?? 900)) / 100;
      await recordStripePaymentInDb({
        filingId,
        stripePaymentIntentId:
          typeof obj.payment_intent === "string" ? obj.payment_intent : null,
        amountUsd,
        currency: obj.currency ?? "usd",
        paymentStatus: "refunded",
      });
    }

    return NextResponse.json(
      {
        ok: true,
        received: true,
        event_id: event.id ?? null,
        type: eventType,
        filing_id: filingId,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[stripe-webhook] Failed to process event:", eventType, err);
    return NextResponse.json(
      { ok: false, error: "WEBHOOK_PROCESSING_FAILED" },
      { status: 500 }
    );
  }
}
