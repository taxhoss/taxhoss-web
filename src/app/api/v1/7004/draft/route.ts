import { NextRequest, NextResponse } from "next/server";
import { SITE_CONFIG } from "@/lib/config";
import {
  CORS_HEADERS,
  Form7004ValidationInput,
  SandboxScenario,
  createSandboxFilingId,
  validateForm7004,
} from "@/lib/form7004";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_SCENARIOS = new Set<SandboxScenario>([
  "accepted",
  "reject_name_control",
  "reject_duplicate_ein",
]);

interface PrepareDraftPayload extends Form7004ValidationInput {
  receipt_email?: unknown;
  sandbox_scenario?: unknown;
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      tool: "prepare_filing_draft",
      mode: "sandbox",
      irs_mef_transmission_active: false,
      description:
        "POST a validated Form 7004 payload plus receipt_email (and optional sandbox_scenario: 'accepted' | 'reject_name_control' | 'reject_duplicate_ein') to test draft preparation and status polling. Zero PII persisted; no fee charged; nothing transmitted to the IRS.",
      docs: "https://www.taxhoss.com/chatbot-form-7004-4868",
    },
    { headers: CORS_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  let body: PrepareDraftPayload;
  try {
    body = (await request.json()) as PrepareDraftPayload;
  } catch {
    return NextResponse.json(
      {
        error: "INVALID_JSON",
        message: "Request body must be valid JSON.",
      },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const validation = validateForm7004(body);
  const receiptEmail =
    typeof body.receipt_email === "string"
      ? body.receipt_email.trim().toLowerCase()
      : "";

  if (!EMAIL_REGEX.test(receiptEmail) || receiptEmail.length > 254) {
    validation.valid = false;
    validation.errors.push({
      field: "receipt_email",
      code: "INVALID_RECEIPT_EMAIL",
      message:
        "receipt_email must be a valid email address where the IRS Accepted PDF confirmation will be sent.",
    });
  }

  if (!validation.valid) {
    return NextResponse.json(validation, { status: 422, headers: CORS_HEADERS });
  }

  const requestedScenario =
    typeof body.sandbox_scenario === "string" &&
    ALLOWED_SCENARIOS.has(body.sandbox_scenario as SandboxScenario)
      ? (body.sandbox_scenario as SandboxScenario)
      : "accepted";

  const filingId = createSandboxFilingId(requestedScenario);
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

  return NextResponse.json(
    {
      filing_id: filingId,
      review_url: `${SITE_CONFIG.url}/chatbot-form-7004-4868#sandbox`,
      status_url: `${SITE_CONFIG.url}/api/v1/7004/status/${filingId}`,
      expires_at: expiresAt,
      price_usd: SITE_CONFIG.priceUsd,
      status: "sandbox_preview",
      mode: "sandbox",
      irs_mef_transmission_active: false,
      derived_name_control: validation.derived_name_control,
      original_due_date: validation.original_due_date,
      extended_due_date: validation.extended_due_date,
      sandbox_scenario: requestedScenario,
      sandbox_notice:
        "Sandbox mode active (pending IRS MeF certification). Zero PII was stored, no card was charged, and nothing was transmitted to the IRS. Poll status_url with check_status to test simulated IRS MeF acknowledgements or rejections.",
    },
    { status: 200, headers: CORS_HEADERS }
  );
}
