import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { CONSENT_VERSION } from "@/lib/draftStore";
import {
  buildForm4868MaskedXmlPreview,
  openForm4868DraftToken,
} from "@/lib/draftStore4868";
import { CORS_HEADERS } from "@/lib/form7004";
import {
  buildSandbox4868Status,
  validateHostedSsnOrItin,
} from "@/lib/form4868";
import {
  createForm7004CheckoutSession,
  getStripeCheckoutMode,
} from "@/lib/stripeCheckout";

interface Authorize4868Payload {
  token?: unknown;
  ssn?: unknown;
  spouse_ssn?: unknown;
  accuracy_attested?: unknown;
  irc_7216_consent?: unknown;
  extension_scope_acknowledged?: unknown;
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(request: NextRequest) {
  let body: Authorize4868Payload;
  try {
    body = (await request.json()) as Authorize4868Payload;
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", message: "Invalid JSON payload." },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const token = typeof body.token === "string" ? body.token.trim() : "";
  const verified = openForm4868DraftToken(token);
  if (!verified.ok) {
    return NextResponse.json(
      {
        ok: false,
        code:
          verified.reason === "expired" ? "DRAFT_EXPIRED" : "INVALID_DRAFT_TOKEN",
        message:
          verified.reason === "expired"
            ? "This hosted Form 4868 link expired after 30 minutes per IRS Pub. 4557. Please prepare a fresh draft."
            : "Hosted Form 4868 token is invalid or malformed.",
      },
      {
        status: verified.reason === "expired" ? 410 : 400,
        headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
      }
    );
  }

  const draft = verified.draft;
  const ssnCheck = validateHostedSsnOrItin(
    typeof body.ssn === "string" ? body.ssn : ""
  );
  if (!ssnCheck.valid) {
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_SSN",
        message:
          ssnCheck.message ||
          "Enter a valid 9-digit Social Security Number or ITIN.",
      },
      { status: 422, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
    );
  }

  let spouseSsnMasked: string | null = null;
  if (draft.filing_status === "married_filing_jointly") {
    const spCheck = validateHostedSsnOrItin(
      typeof body.spouse_ssn === "string" ? body.spouse_ssn : ""
    );
    if (!spCheck.valid) {
      return NextResponse.json(
        {
          ok: false,
          code: "INVALID_SPOUSE_SSN",
          message:
            spCheck.message ||
            "Enter a valid 9-digit Spouse SSN/ITIN for Married Filing Jointly.",
        },
        { status: 422, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
      );
    }
    spouseSsnMasked = spCheck.masked;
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
          "All three statutory accuracy, IRC §7216 consent, and extension-scope acknowledgements are required.",
      },
      { status: 422, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
    );
  }

  const consentedAt = new Date().toISOString();
  const stripeMode = getStripeCheckoutMode();
  const authPrefix = stripeMode === "live" ? "auth4868_live_" : "auth4868_sbx_";
  const authorizationId = `${authPrefix}${crypto.randomBytes(8).toString("hex")}`;
  const fullName = [draft.first_name, draft.middle_initial, draft.last_name]
    .filter(Boolean)
    .join(" ");

  const statusSnapshot = buildSandbox4868Status(draft.filing_id);
  if (statusSnapshot.status === "irs_accepted" && draft.extended_due_date) {
    statusSnapshot.extended_due_date = draft.extended_due_date;
  }

  // Raw SSN is NEVER echoed back or placed in Stripe metadata; only masked form is returned
  const maskedXmlPreview = buildForm4868MaskedXmlPreview(draft, ssnCheck.masked);

  if (stripeMode !== "disabled") {
    try {
      const session = await createForm7004CheckoutSession({
        formNumber: "4868",
        filingId: draft.filing_id,
        authorizationId,
        token,
        entityName: fullName,
        formCode: "4868",
        taxYear: draft.tax_year,
        derivedNameControl: draft.derived_name_control,
        receiptEmail: draft.receipt_email,
        priceUsd: draft.price_usd,
        originUrl: request.nextUrl.origin,
      });

      return NextResponse.json(
        {
          ok: true,
          requires_payment: true,
          stripe_mode: stripeMode,
          checkout_url: session.url,
          checkout_session_id: session.id,
          authorization_id: authorizationId,
          filing_id: draft.filing_id,
          form: "4868",
          consent_version: CONSENT_VERSION,
          consented_at: consentedAt,
          ssn_masked: ssnCheck.masked,
          spouse_ssn_masked: spouseSsnMasked,
          price_usd_scheduled: draft.price_usd,
          amount_charged_usd: 0,
          masked_xml_preview: maskedXmlPreview,
          status_snapshot: statusSnapshot,
        },
        { status: 200, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
      );
    } catch (err) {
      console.error("[4868-authorize] Stripe checkout failed:", err);
      return NextResponse.json(
        {
          ok: false,
          code: "CHECKOUT_SESSION_FAILED",
          message: "Could not start Stripe Checkout right now. Please try again.",
        },
        { status: 502, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
      );
    }
  }

  return NextResponse.json(
    {
      ok: true,
      requires_payment: false,
      stripe_mode: "disabled",
      authorization_id: authorizationId,
      filing_id: draft.filing_id,
      form: "4868",
      mode: "sandbox",
      irs_mef_transmission_active: false,
      consent_version: CONSENT_VERSION,
      consented_at: consentedAt,
      ssn_masked: ssnCheck.masked,
      spouse_ssn_masked: spouseSsnMasked,
      price_usd_scheduled: draft.price_usd,
      amount_charged_usd: 0,
      masked_xml_preview: maskedXmlPreview,
      status_snapshot: statusSnapshot,
    },
    { status: 200, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
  );
}
