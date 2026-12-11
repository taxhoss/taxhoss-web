import { NextRequest, NextResponse } from "next/server";
import { CORS_HEADERS } from "@/lib/form7004";
import {
  FORM_4868_PRICE_USD,
  Form4868ValidationInput,
  validateForm4868,
} from "@/lib/form4868";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      tool: "validate_4868",
      status: "live_stateless",
      price_usd_at_launch: FORM_4868_PRICE_USD,
      irs_mef_transmission_active: false,
      ssn_policy:
        "NEVER send personal SSNs or ITINs to this endpoint. SSNs are collected exclusively on the hosted TLS /4868/<token> review page.",
      description:
        "POST a Form 4868 JSON payload (without SSN) to statelessly validate Individual Name Control, US address MeF limits (35/22), Part II tax math, and IRC §7503 April 15 -> October 15 due dates. Persists ZERO PII.",
      docs: "https://www.taxhoss.com/4868",
    },
    { headers: CORS_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  let body: Form4868ValidationInput;
  try {
    body = (await request.json()) as Form4868ValidationInput;
  } catch {
    return NextResponse.json(
      {
        valid: false,
        errors: [
          {
            field: "body",
            code: "INVALID_JSON",
            message: "Request body must be valid JSON.",
          },
        ],
        warnings: [],
      },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const result = validateForm4868(body);
  return NextResponse.json(result, {
    status: 200,
    headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
  });
}
