import { NextRequest, NextResponse } from "next/server";
import {
  CORS_HEADERS,
  Form7004ValidationInput,
  validateForm7004,
} from "@/lib/form7004";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      tool: "validate_7004",
      status: "live_stateless",
      irs_mef_transmission_active: false,
      description:
        "POST a Form 7004 JSON payload to statelessly validate EIN format, 4-character IRS Business Name Control, US address limits, form_code (09, 25, 12), and IRC §7503 due dates. Persists ZERO PII.",
      docs: "https://www.taxhoss.com/chatbot-form-7004-4868",
      openapi: "https://www.taxhoss.com/openapi.json",
    },
    { headers: CORS_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  let body: Form7004ValidationInput;
  try {
    body = (await request.json()) as Form7004ValidationInput;
  } catch {
    return NextResponse.json(
      {
        valid: false,
        mode: "live_stateless",
        irs_mef_transmission_active: false,
        derived_name_control: "",
        name_control_rule: "",
        form_label: null,
        original_due_date: null,
        extended_due_date: null,
        balance_due_usd: 0,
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

  const result = validateForm7004(body);
  return NextResponse.json(result, { status: 200, headers: CORS_HEADERS });
}
