import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { CORS_HEADERS, buildSandboxStatus } from "@/lib/form7004";
import {
  AuthorizeDraftPayload,
  CONSENT_VERSION,
  maskEin,
  resolveHostedDraftToken,
} from "@/lib/draftStore";
import { generateSandboxReceiptPdf } from "@/lib/form7004Ingest";
import { generateForm7004MefXml } from "@/lib/mef7004Xml";
import { sendForm7004ConfirmationEmail } from "@/lib/resendReceipts";
import {
  createForm7004CheckoutSession,
  getStripeCheckoutMode,
} from "@/lib/stripeCheckout";
import {
  isDbPersistenceEnabled,
  persistAuthorizedFilingToDb,
  recordStripePaymentInDb,
} from "@/lib/supabaseFilings";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(request: NextRequest) {
  let body: AuthorizeDraftPayload;
  try {
    body = (await request.json()) as AuthorizeDraftPayload;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_JSON",
        message: "Request body must be valid JSON.",
      },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const token = typeof body.token === "string" ? body.token.trim() : "";
  const verified = await resolveHostedDraftToken(token);
  if (!verified.ok) {
    if (verified.reason === "expired") {
      return NextResponse.json(
        {
          ok: false,
          code: "DRAFT_EXPIRED",
          message:
            "This hosted Form 7004 review link expired after 30 minutes per our IRS Pub. 4557 data-minimization policy. Re-upload or prepare a fresh draft.",
        },
        { status: 410, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_DRAFT_TOKEN",
        message: "Draft review token is invalid or malformed.",
      },
      { status: 400, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
    );
  }

  const signerName =
    typeof body.signer_name === "string" ? body.signer_name.trim() : "";
  if (signerName.length < 2 || signerName.length > 100) {
    return NextResponse.json(
      {
        ok: false,
        code: "SIGNER_NAME_REQUIRED",
        message:
          "Please enter the full name of the authorized business representative authorizing this filing.",
      },
      { status: 422, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
    );
  }

  if (
    body.accuracy_attested !== true ||
    body.irc_7216_consent !== true ||
    body.extension_scope_acknowledged !== true
  ) {
    return NextResponse.json(
      {
        ok: false,
        code: "CONSENT_REQUIRED",
        message:
          "All three explicit statutory review, IRC §7216 consent, and extension-scope acknowledgements are required before authorization.",
      },
      { status: 422, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
    );
  }

  const draft = verified.draft;
  const consentedAt = new Date().toISOString();
  const stripeMode = getStripeCheckoutMode();
  const authPrefix = stripeMode === "live" ? "auth_live_" : "auth_sbx_";
  const authorizationId = `${authPrefix}${crypto.randomBytes(8).toString("hex")}`;

  // Generate XSD-validated MeF XML for archive/persistence
  const mefXmlResult = generateForm7004MefXml(
    {
      entity_name: draft.entity_name,
      ein: draft.ein,
      name_control: draft.derived_name_control,
      form_code: draft.form_code,
      tax_year: draft.tax_year,
      is_fiscal_year: draft.is_fiscal_year,
      tax_year_start: draft.tax_year_start,
      tax_year_end: draft.tax_year_end,
      address: draft.address,
      tentative_tax_usd: draft.tentative_tax_usd,
      payments_and_credits_usd: draft.payments_and_credits_usd,
    },
    {
      sequenceHint: draft.filing_id.replace(/[^a-z0-9]/gi, "").slice(-7),
      timestampIso: consentedAt,
    }
  );

  // Persist encrypted filing + immutable IRC §7216 consent audit log to Supabase if enabled
  if (isDbPersistenceEnabled()) {
    try {
      const forwardedFor = request.headers.get("x-forwarded-for");
      const clientIp = forwardedFor ? forwardedFor.split(",")[0].trim() : null;
      await persistAuthorizedFilingToDb({
        token,
        draft,
        authorizationId,
        consentVersion: CONSENT_VERSION,
        signerName,
        consentedAt,
        initialStatus: "authorized_unpaid",
        mefSubmissionXml: mefXmlResult.ok
          ? mefXmlResult.submission_xml
          : undefined,
        clientIp,
        userAgent: request.headers.get("user-agent"),
      });
    } catch (err) {
      console.error("[authorize] Supabase persistence failed:", err);
      return NextResponse.json(
        {
          ok: false,
          code: "PERSISTENCE_ERROR",
          message:
            "Could not record IRC §7216 consent audit log right now. Please try again.",
        },
        { status: 502, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
      );
    }
  }

  const statusSnapshot = buildSandboxStatus(draft.filing_id);
  if (statusSnapshot.status === "irs_accepted" && draft.extended_due_date) {
    statusSnapshot.extended_due_date = draft.extended_due_date;
  }

  // If Stripe Checkout (test or live) is active, create hosted $9 Stripe Checkout Session
  if (stripeMode !== "disabled") {
    try {
      const originHeader = request.nextUrl.origin;
      const session = await createForm7004CheckoutSession({
        filingId: draft.filing_id,
        authorizationId,
        token,
        entityName: draft.entity_name,
        formCode: draft.form_code,
        taxYear: draft.tax_year,
        derivedNameControl: draft.derived_name_control,
        receiptEmail: draft.receipt_email,
        priceUsd: draft.price_usd,
        originUrl: originHeader,
      });

      if (isDbPersistenceEnabled()) {
        await recordStripePaymentInDb({
          filingId: draft.filing_id,
          stripeCheckoutSessionId: session.id,
          amountUsd: draft.price_usd,
          paymentStatus: "pending",
        });
      }

      return NextResponse.json(
        {
          ok: true,
          requires_payment: true,
          stripe_mode: stripeMode,
          checkout_url: session.url,
          checkout_session_id: session.id,
          authorization_id: authorizationId,
          filing_id: draft.filing_id,
          mode: stripeMode === "live" ? "production" : "sandbox",
          irs_mef_transmission_active: false,
          consent_version: CONSENT_VERSION,
          consented_at: consentedAt,
          signer_name: signerName,
          price_usd_scheduled: draft.price_usd,
          amount_charged_usd: 0,
          ein_masked: maskEin(draft.ein),
          status_snapshot: statusSnapshot,
        },
        {
          status: 200,
          headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
        }
      );
    } catch (err) {
      console.error("[authorize] Stripe checkout creation failed:", err);
      return NextResponse.json(
        {
          ok: false,
          code: "CHECKOUT_SESSION_FAILED",
          message:
            "Could not start Stripe Checkout right now. Your consent was recorded; please try again.",
        },
        { status: 502, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
      );
    }
  }

  // Zero-config Sandbox mode: optionally email Sandbox Receipt PDF via Resend if configured
  let emailDelivery: { sent: boolean; skipped?: boolean; reason?: string } = {
    sent: false,
    skipped: true,
    reason: "RESEND_API_KEY not configured.",
  };

  if (process.env.RESEND_API_KEY) {
    try {
      const addressLine = [
        draft.address.street,
        draft.address.street2,
        `${draft.address.city}, ${draft.address.state} ${draft.address.zip}`,
      ]
        .filter(Boolean)
        .join(", ");
      const pdfBytes = await generateSandboxReceiptPdf({
        filingId: draft.filing_id,
        authorizationId,
        consentedAt,
        signerName,
        entityName: draft.entity_name,
        einMasked: maskEin(draft.ein),
        derivedNameControl: draft.derived_name_control,
        formCode: draft.form_code,
        formLabel: draft.form_label,
        taxYear: draft.tax_year,
        originalDueDate: draft.original_due_date,
        extendedDueDate:
          statusSnapshot.extended_due_date ?? draft.extended_due_date,
        addressLine,
        receiptEmail: draft.receipt_email,
        irsSubmissionId: statusSnapshot.irs_submission_id,
        status: statusSnapshot.status,
      });

      emailDelivery = await sendForm7004ConfirmationEmail({
        to: draft.receipt_email,
        filingId: draft.filing_id,
        authorizationId,
        entityName: draft.entity_name,
        formCode: draft.form_code,
        taxYear: draft.tax_year,
        extendedDueDate:
          statusSnapshot.extended_due_date ?? draft.extended_due_date,
        statusLabel:
          statusSnapshot.status === "irs_accepted"
            ? "Sandbox Authorized"
            : "Sandbox Rejection Notice",
        amountPaidUsd: 0,
        mode: "sandbox",
        pdfBytes,
        pdfFilename: `taxhoss-7004-sandbox-${draft.filing_id}.pdf`,
      });
    } catch {
      emailDelivery = {
        sent: false,
        reason: "Could not deliver sandbox receipt email.",
      };
    }
  }

  return NextResponse.json(
    {
      ok: true,
      requires_payment: false,
      stripe_mode: "disabled",
      authorization_id: authorizationId,
      filing_id: draft.filing_id,
      mode: "sandbox",
      irs_mef_transmission_active: false,
      consent_version: CONSENT_VERSION,
      consented_at: consentedAt,
      signer_name: signerName,
      price_usd_scheduled: draft.price_usd,
      amount_charged_usd: 0,
      ein_masked: maskEin(draft.ein),
      email_delivery: emailDelivery,
      status_snapshot: statusSnapshot,
    },
    {
      status: 200,
      headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
    }
  );
}
