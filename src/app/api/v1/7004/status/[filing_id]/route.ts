import { NextRequest, NextResponse } from "next/server";
import { CORS_HEADERS, buildSandboxStatus } from "@/lib/form7004";
import { getFilingStatusFromDb } from "@/lib/supabaseFilings";

const FILING_ID_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ filing_id: string }> }
) {
  const { filing_id: filingId } = await context.params;

  if (!FILING_ID_REGEX.test(filingId)) {
    return NextResponse.json(
      {
        error: "INVALID_FILING_ID",
        message:
          "filing_id must be 8 to 64 alphanumeric, underscore, or hyphen characters.",
      },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  // 1. Check persisted Supabase filings table first (when DB persistence is active)
  const persisted = await getFilingStatusFromDb(filingId);
  if (persisted) {
    return NextResponse.json(persisted, {
      status: 200,
      headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
    });
  }

  // 2. Fallback to stateless sandbox simulation for sbx_ IDs
  if (!filingId.startsWith("sbx_")) {
    return NextResponse.json(
      {
        error: "FILING_NOT_FOUND",
        message:
          "Filing ID not found. Pass a sandbox filing_id returned by POST /api/v1/7004/draft (prefix 'sbx_') or an authorized persisted filing_id.",
      },
      { status: 404, headers: CORS_HEADERS }
    );
  }

  return NextResponse.json(buildSandboxStatus(filingId), {
    status: 200,
    headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
  });
}
