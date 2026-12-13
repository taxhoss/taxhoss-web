import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { CORS_HEADERS } from "@/lib/form7004";
import {
  signTaxHossWebhook,
  verifyPlatformBearerAuth,
} from "@/lib/platformAuth";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

/**
 * Authenticated B2B Platform Account & Credit Balance Endpoint.
 * Requires `Authorization: Bearer th_test_...` or `th_live_...`.
 */
export async function GET(request: NextRequest) {
  const auth = await verifyPlatformBearerAuth(request);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      {
        status: auth.status,
        headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
      }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      account: auth.org,
      webhook_signature_header: "X-TaxHoss-Signature: t=<unix>,v1=<hmac_sha256>",
      webhooks_endpoint: "/api/v1/platform/webhooks",
      supported_webhook_events: [
        "filing.paid",
        "filing.transmitted",
        "filing.accepted",
        "filing.rejected",
      ],
    },
    {
      status: 200,
      headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
    }
  );
}

/**
 * Generates a signed sample webhook payload & header so B2B platform engineers
 * can verify their `X-TaxHoss-Signature` HMAC verification logic locally.
 */
export async function POST(request: NextRequest) {
  const auth = await verifyPlatformBearerAuth(request);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      {
        status: auth.status,
        headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
      }
    );
  }

  let body: { event?: string; filing_id?: string } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    // Default sample payload
  }

  const sampleSecret = `whsec_sbx_${crypto.randomBytes(12).toString("hex")}`;
  const event =
    body.event === "filing.rejected" ? "filing.rejected" : "filing.accepted";
  const filingId =
    typeof body.filing_id === "string" && body.filing_id.trim()
      ? body.filing_id.trim()
      : "sbx_ok_sample7004";

  const rawPayload = JSON.stringify({
    id: `whd_${crypto.randomBytes(8).toString("hex")}`,
    event,
    created_at: new Date().toISOString(),
    filing_id: filingId,
    data:
      event === "filing.rejected"
        ? {
            status: "irs_rejected",
            rule_number: "R0000-900-01",
            remediation:
              "Verify 4-character IRS Business Name Control on CP 575 and re-validate.",
          }
        : {
            status: "irs_accepted",
            irs_submission_id: "99999920270740000104",
            extended_due_date: "2027-09-15",
          },
  });

  const signed = signTaxHossWebhook(rawPayload, sampleSecret);

  return NextResponse.json(
    {
      ok: true,
      mode: "webhook_signature_preview",
      signing_secret_sample: sampleSecret,
      headers: {
        "X-TaxHoss-Event": event,
        "X-TaxHoss-Signature": signed.header,
      },
      raw_body: rawPayload,
    },
    {
      status: 200,
      headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
    }
  );
}
