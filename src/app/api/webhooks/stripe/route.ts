import { NextRequest, NextResponse } from "next/server";
import {
  buildTaxHossInvoiceNumber,
  generateTaxHossInvoiceReceiptPdf,
} from "@/lib/invoiceReceiptPdf";
import { emitPlatformFilingWebhook } from "@/lib/platformWebhooks";
import { sendFilingConfirmationEmail } from "@/lib/resendReceipts";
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
      const formNumber: "7004" | "4868" =
        meta.form_number === "4868" || filingId.startsWith("sbx4868_")
          ? "4868"
          : "7004";
      const defaultCents = formNumber === "4868" ? 500 : 900;
      const amountCents = Number(obj.amount_total ?? defaultCents);
      const amountUsd = Math.round(amountCents) / 100;
      const paymentIntentId =
        typeof obj.payment_intent === "string" ? obj.payment_intent : null;

      await recordStripePaymentInDb({
        filingId,
        stripeCheckoutSessionId: obj.id ?? null,
        stripePaymentIntentId: paymentIntentId,
        amountUsd,
        currency: obj.currency ?? "usd",
        paymentStatus: "succeeded",
      });

      const taxYear = Number(meta.tax_year || 2026);
      const invoiceNumber = buildTaxHossInvoiceNumber(filingId, taxYear);
      const isLiveProduction =
        Boolean(event.livemode) && getStripeCheckoutMode() === "live";
      const paymentRef = paymentIntentId ?? obj.id ?? null;

      const receiptEmail = (
        meta.receipt_email ??
        obj.customer_details?.email ??
        obj.customer_email ??
        ""
      ).trim();

      let emailDelivery: {
        sent: boolean;
        skipped?: boolean;
        id?: string;
        reason?: string;
      } | null = null;

      if (receiptEmail) {
        const displayName =
          (meta.entity_name ?? "").trim() ||
          `Form ${formNumber} (${meta.derived_name_control || filingId})`;
        const nowIso = new Date().toISOString();

        let pdfBytes: Uint8Array | undefined;
        try {
          pdfBytes = await generateTaxHossInvoiceReceiptPdf({
            formNumber,
            filingId,
            authorizationId:
              meta.authorization_id || obj.id || "stripe_checkout",
            invoiceNumber,
            invoiceDateIso: nowIso,
            consentedAt: nowIso,
            taxpayerOrEntityName: displayName,
            tinLabel:
              formNumber === "4868" ? "SSN / ITIN (Masked)" : "EIN (Masked)",
            tinMasked:
              formNumber === "4868" ? "***-**-****" : "**-*******",
            derivedNameControl: meta.derived_name_control || "N/A",
            addressLine: "On file (encrypted under IRS Pub. 4557)",
            receiptEmail,
            formCode: formNumber === "7004" ? meta.form_code || "09" : undefined,
            taxYear,
            originalDueDate: null,
            extendedDueDate: null,
            irsSubmissionId: null,
            filingStatusLabel: "Payment Received — Queued for IRS MeF",
            financialSummaryLine:
              formNumber === "7004"
                ? "Form 7004 Line 8 Balance Due: $0.00 (Federal Extension)"
                : "Form 4868 Individual / Single-Member LLC Extension",
            unitPriceUsd: formNumber === "4868" ? 5 : 9,
            amountPaidUsd: amountUsd,
            currency: obj.currency ?? "usd",
            paymentMode: isLiveProduction ? "production" : "stripe_test",
            paymentReference: paymentRef,
          });
        } catch (pdfErr) {
          console.error("[stripe-webhook] Failed to generate Invoice PDF:", pdfErr);
        }

        const mailRes = await sendFilingConfirmationEmail({
          to: receiptEmail,
          formNumber,
          filingId,
          authorizationId: meta.authorization_id,
          invoiceNumber,
          paymentReference: paymentRef,
          entityName: displayName,
          formCode: meta.form_code || (formNumber === "4868" ? "4868" : "09"),
          taxYear,
          extendedDueDate: null,
          statusLabel: "Payment Received — Queued for IRS MeF",
          amountPaidUsd: amountUsd,
          mode: isLiveProduction ? "production" : "sandbox",
          pdfBytes,
          pdfFilename: `taxhoss-invoice-${invoiceNumber.toLowerCase()}.pdf`,
        });

        emailDelivery = {
          sent: mailRes.sent,
          skipped: mailRes.skipped,
          id: mailRes.id,
          reason: mailRes.reason,
        };
      }

      const platformWebhooks = await emitPlatformFilingWebhook({
        filingId,
        formNumber,
        event: "filing.paid",
        data: {
          status: "paid_queued",
          invoice_number: invoiceNumber,
          amount_paid_usd: amountUsd,
          currency: (obj.currency ?? "usd").toLowerCase(),
        },
      });

      return NextResponse.json(
        {
          ok: true,
          received: true,
          event_id: event.id ?? null,
          type: eventType,
          form_number: formNumber,
          filing_id: filingId,
          invoice_number: invoiceNumber,
          next_status: "paid_queued",
          email_delivery: emailDelivery,
          platform_webhooks:
            platformWebhooks.matched > 0
              ? {
                  matched: platformWebhooks.matched,
                  delivered: platformWebhooks.delivered,
                  failed: platformWebhooks.failed,
                }
              : undefined,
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
