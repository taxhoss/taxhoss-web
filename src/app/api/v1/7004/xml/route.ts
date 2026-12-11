import { NextRequest, NextResponse } from "next/server";
import { CORS_HEADERS, Form7004ValidationInput } from "@/lib/form7004";
import {
  DEFAULT_MEF_SCHEMA_VERSION,
  MEF_7004_ATS_SCENARIOS,
  generateForm7004MefXml,
} from "@/lib/mef7004Xml";
import { packageMefSubmissionZip } from "@/lib/mefZip";

interface XmlRequestPayload extends Form7004ValidationInput {
  efin?: unknown;
  software_id?: unknown;
  schema_version?: unknown;
  format?: unknown;
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      tool: "generate_7004_mef_xml",
      mode: "ats_sandbox_xml",
      irs_mef_transmission_active: false,
      schema_version: DEFAULT_MEF_SCHEMA_VERSION,
      description:
        "POST a Form 7004 JSON payload to generate IRS Pub. 4164 Submission Manifest (manifest/manifest.xml) and Form 7004 Return XML (xml/submission.xml) with deterministic IRS MeF XSD validation. Pass format='zip' (or ?format=zip) to download the standard IRS MeF submission ZIP archive. Persists ZERO PII.",
      ats_scenarios: MEF_7004_ATS_SCENARIOS.map((s) => ({
        id: s.id,
        title: s.title,
        description: s.description,
      })),
    },
    { headers: CORS_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  let body: XmlRequestPayload;
  try {
    body = (await request.json()) as XmlRequestPayload;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "INVALID_JSON",
        message: "Request body must be valid JSON.",
      },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const result = generateForm7004MefXml(body, {
    efin: typeof body.efin === "string" ? body.efin.trim() : undefined,
    softwareId:
      typeof body.software_id === "string" ? body.software_id.trim() : undefined,
    schemaVersion:
      typeof body.schema_version === "string" && body.schema_version.trim()
        ? body.schema_version.trim()
        : undefined,
  });

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: "PREFLIGHT_VALIDATION_FAILED",
        errors: result.errors,
      },
      {
        status: 422,
        headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
      }
    );
  }

  const packaged = packageMefSubmissionZip(
    result.submission_id,
    result.manifest_xml,
    result.submission_xml
  );

  const requestedFormat =
    request.nextUrl.searchParams.get("format") ??
    (typeof body.format === "string" ? body.format : "json");

  if (requestedFormat.toLowerCase() === "zip") {
    return new NextResponse(new Uint8Array(packaged.zipBuffer), {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${packaged.filename}"`,
        "X-IRS-Submission-Id": result.submission_id,
        "X-MeF-XSD-Valid": String(result.xsd_validation.valid),
        "X-MeF-ZIP-SHA256": packaged.digests.zip_sha256,
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json(
    {
      ...result,
      zip_filename: packaged.filename,
      zip_size_bytes: packaged.zipBuffer.length,
      digests: packaged.digests,
    },
    {
      status: 200,
      headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
    }
  );
}
