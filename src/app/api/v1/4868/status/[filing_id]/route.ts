import { NextRequest, NextResponse } from "next/server";
import { CORS_HEADERS } from "@/lib/form7004";
import { buildSandbox4868Status } from "@/lib/form4868";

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
        message: "filing_id must be 8–64 alphanumeric, underscore, or hyphen characters.",
      },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  if (!filingId.startsWith("sbx4868_")) {
    return NextResponse.json(
      {
        error: "FILING_NOT_FOUND",
        message:
          "Production Form 4868 filings are not active yet (pending IRS MeF certification). Pass a sandbox filing_id returned by POST /api/v1/4868/draft (prefix 'sbx4868_').",
      },
      { status: 404, headers: CORS_HEADERS }
    );
  }

  return NextResponse.json(buildSandbox4868Status(filingId), {
    status: 200,
    headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
  });
}
