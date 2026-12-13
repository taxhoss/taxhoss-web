import { NextRequest, NextResponse } from "next/server";
import { CORS_HEADERS } from "@/lib/form7004";
import {
  CreateHostedDraftInput,
  createHostedDraftAsync,
} from "@/lib/draftStore";
import { verifyPlatformBearerAuth } from "@/lib/platformAuth";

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
        "POST a validated Form 7004 payload plus receipt_email (and optional sandbox_scenario: 'accepted' | 'reject_name_control' | 'reject_duplicate_ein') to generate an encrypted 30-minute hosted /7004/<token> review & IRC §7216 authorization URL and opaque filing_id.",
      docs: "https://www.taxhoss.com/7004",
    },
    { headers: CORS_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  let body: CreateHostedDraftInput;
  try {
    body = (await request.json()) as CreateHostedDraftInput;
  } catch {
    return NextResponse.json(
      {
        error: "INVALID_JSON",
        message: "Request body must be valid JSON.",
      },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  // Optional B2B platform attribution when Authorization: Bearer th_... is provided
  let platformOrgId: string | undefined;
  if (request.headers.get("authorization")) {
    const auth = await verifyPlatformBearerAuth(request);
    if (!auth.ok) {
      return NextResponse.json(
        { ok: false, error: auth.code, message: auth.message },
        { status: auth.status, headers: CORS_HEADERS }
      );
    }
    if (auth.org.source === "supabase") {
      platformOrgId = auth.org.org_id;
    }
  }

  try {
    const outcome = await createHostedDraftAsync(
      { ...body, platform_org_id: platformOrgId },
      "api"
    );
    if (!outcome.ok) {
      return NextResponse.json(outcome.validation, {
        status: 422,
        headers: CORS_HEADERS,
      });
    }

    return NextResponse.json(outcome.draft, {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[draft] Failed to persist hosted draft:", err);
    return NextResponse.json(
      {
        error: "DRAFT_CREATION_FAILED",
        message: "Could not create hosted Form 7004 draft right now. Please retry.",
      },
      { status: 502, headers: CORS_HEADERS }
    );
  }
}
