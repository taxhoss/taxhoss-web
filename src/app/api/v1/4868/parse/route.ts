import { NextRequest, NextResponse } from "next/server";
import { CORS_HEADERS } from "@/lib/form7004";
import { validateForm4868 } from "@/lib/form4868";
import {
  parseForm4868Json,
  parseForm4868Pdf,
  toForm4868ValidationInput,
} from "@/lib/form4868Ingest";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      tool: "parse_4868",
      status: "live_stateless",
      irs_mef_transmission_active: false,
      description:
        "Statelessly parses a completed IRS Form 4868 PDF or JSON into normalized fields + pre-flight validation. Automatically strips any SSN/ITIN and persists ZERO PII.",
      docs: "https://www.taxhoss.com/4868",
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
          { ok: false, error: "Missing 'file' field in multipart/form-data." },
          { status: 400, headers: CORS_HEADERS }
        );
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        return NextResponse.json(
          { ok: false, error: "Uploaded file exceeds 5 MB limit." },
          { status: 413, headers: CORS_HEADERS }
        );
      }

      const lower = file.name.toLowerCase();
      if (lower.endsWith(".json") || file.type === "application/json") {
        const parsed = parseForm4868Json(await file.text(), file.name);
        const validation = parsed.ok
          ? validateForm4868(toForm4868ValidationInput(parsed.fields))
          : null;
        return NextResponse.json(
          { ...parsed, validation },
          {
            status: parsed.ok ? 200 : 422,
            headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
          }
        );
      }

      const bytes = new Uint8Array(await file.arrayBuffer());
      const parsed = await parseForm4868Pdf(bytes, file.name);
      const validation = parsed.ok
        ? validateForm4868(toForm4868ValidationInput(parsed.fields))
        : null;
      return NextResponse.json(
        { ...parsed, validation },
        {
          status: parsed.ok ? 200 : 422,
          headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
        }
      );
    }

    const parsed = parseForm4868Json(await request.text());
    const validation = parsed.ok
      ? validateForm4868(toForm4868ValidationInput(parsed.fields))
      : null;
    return NextResponse.json(
      { ...parsed, validation },
      {
        status: parsed.ok ? 200 : 422,
        headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
      }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to parse uploaded Form 4868 payload." },
      { status: 400, headers: CORS_HEADERS }
    );
  }
}
