import { NextRequest, NextResponse } from "next/server";
import { CORS_HEADERS, validateForm7004 } from "@/lib/form7004";
import {
  parseForm7004Json,
  parseForm7004Pdf,
  toValidationInput,
} from "@/lib/form7004Ingest";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      tool: "parse_7004",
      status: "live_stateless",
      irs_mef_transmission_active: false,
      accepts: ["multipart/form-data (file: .pdf | .json)", "application/json"],
      description:
        "Statelessly parses a completed IRS Form 7004 PDF (AcroForm or flattened text) or standardized/AI-generated JSON into normalized fields plus pre-flight MeF validation. Persists ZERO PII.",
      docs: "https://www.taxhoss.com/7004",
    },
    { headers: CORS_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") ?? "";

  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json(
          {
            ok: false,
            error: "Missing 'file' field in multipart/form-data upload.",
          },
          { status: 400, headers: CORS_HEADERS }
        );
      }

      if (file.size > MAX_UPLOAD_BYTES) {
        return NextResponse.json(
          {
            ok: false,
            error: "Uploaded file exceeds the 5 MB safety limit.",
          },
          { status: 413, headers: CORS_HEADERS }
        );
      }

      const nameLower = file.name.toLowerCase();
      if (nameLower.endsWith(".json") || file.type === "application/json") {
        const text = await file.text();
        const parsed = parseForm7004Json(text, file.name);
        const validation = parsed.ok
          ? validateForm7004(toValidationInput(parsed.fields))
          : null;
        return NextResponse.json(
          { ...parsed, validation },
          { status: parsed.ok ? 200 : 422, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
        );
      }

      const bytes = new Uint8Array(await file.arrayBuffer());
      const parsed = await parseForm7004Pdf(bytes, file.name);
      const validation = parsed.ok
        ? validateForm7004(toValidationInput(parsed.fields))
        : null;
      return NextResponse.json(
        { ...parsed, validation },
        { status: parsed.ok ? 200 : 422, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
      );
    }

    // Raw JSON body parsing
    const text = await request.text();
    const parsed = parseForm7004Json(text);
    const validation = parsed.ok
      ? validateForm7004(toValidationInput(parsed.fields))
      : null;
    return NextResponse.json(
      { ...parsed, validation },
      { status: parsed.ok ? 200 : 422, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Unable to parse uploaded Form 7004 payload.",
      },
      { status: 400, headers: CORS_HEADERS }
    );
  }
}
