import { NextRequest, NextResponse } from "next/server";
import { CORS_HEADERS } from "@/lib/form7004";
import {
  Create4868DraftInput,
  createHosted4868DraftAsync,
} from "@/lib/draftStore4868";
import { verifyPlatformBearerAuth } from "@/lib/platformAuth";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      tool: "prepare_4868_draft",
      mode: "sandbox",
      price_usd_at_launch: 5,
      irs_mef_transmission_active: false,
      ssn_policy:
        "Do NOT include SSN/ITIN in this request. Calling this endpoint returns a 30-minute hosted /4868/<token> URL where the taxpayer enters their SSN directly inside TLS.",
      docs: "https://www.taxhoss.com/4868",
    },
    { headers: CORS_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  let body: Create4868DraftInput;
  try {
    body = (await request.json()) as Create4868DraftInput;
  } catch {
    return NextResponse.json(
      { error: "INVALID_JSON", message: "Request body must be valid JSON." },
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
    const outcome = await createHosted4868DraftAsync(
      { ...body, platform_org_id: platformOrgId },
      "api"
    );
    if (!outcome.ok) {
      return NextResponse.json(outcome.validation, {
        status: 422,
        headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
      });
    }

    return NextResponse.json(outcome.draft, {
      status: 200,
      headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("[4868-draft] Failed to persist hosted draft:", err);
    return NextResponse.json(
      {
        error: "DRAFT_CREATION_FAILED",
        message: "Could not create hosted Form 4868 draft right now. Please retry.",
      },
      { status: 502, headers: CORS_HEADERS }
    );
  }
}
