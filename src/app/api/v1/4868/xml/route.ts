import { NextRequest, NextResponse } from "next/server";
import { CORS_HEADERS } from "@/lib/form7004";
import { Form4868ValidationInput, validateForm4868 } from "@/lib/form4868";
import {
  MEF_4868_ATS_SCENARIOS,
  generateForm4868MefXml,
  maskSsnsInForm4868Xml,
} from "@/lib/mef4868Xml";
import { packageMefSubmissionZip } from "@/lib/mefZip";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      service: "TaxHoss IRS Form 4868 MeF XML & ATS ZIP Generator",
      mode: "ats_sandbox_xml",
      irs_mef_transmission_active: false,
      ssn_isolation_policy:
        "NEVER send a real SSN/ITIN to this stateless XML endpoint. Requests containing ssn/spouse_ssn/itin are rejected; synthetic IRS ATS test SSNs (400-00-XXXX) are used for ATS package previews.",
      usage:
        "POST a Form 4868 payload (without SSN) or { ats_scenario_id: 'ATS-4868-01' } to generate XSD-validated IRS4868 manifest.xml + submission.xml. Append ?format=zip to download an IRS Pub. 4164 ATS submission ZIP.",
      ats_scenarios: MEF_4868_ATS_SCENARIOS.map((s) => ({
        id: s.id,
        title: s.title,
        description: s.description,
      })),
    },
    { status: 200, headers: CORS_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "INVALID_JSON", message: "Request body must be valid JSON." },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  // Strictly enforce IRS Pub. 4557 SSN isolation on stateless XML endpoint
  if (
    body.ssn !== undefined ||
    body.spouse_ssn !== undefined ||
    body.itin !== undefined
  ) {
    return NextResponse.json(
      {
        ok: false,
        error: "SSN_PROHIBITED_IN_API",
        message:
          "Do not send real SSNs or ITINs to stateless XML endpoints. TaxHoss collects SSNs strictly on the encrypted hosted /4868/<token> page. Omit ssn/spouse_ssn to generate an ATS preview using synthetic test SSNs (400-00-XXXX).",
      },
      { status: 422, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
    );
  }

  const scenarioId =
    typeof body.ats_scenario_id === "string" ? body.ats_scenario_id.trim() : "";
  const matchedScenario = scenarioId
    ? MEF_4868_ATS_SCENARIOS.find((s) => s.id === scenarioId)
    : undefined;

  const input: Form4868ValidationInput = matchedScenario
    ? matchedScenario.input
    : (body as Form4868ValidationInput);

  // Double-check stateless validator (also catches SSN patterns inside text fields)
  const preflight = validateForm4868(input);
  if (!preflight.valid) {
    return NextResponse.json(
      { ok: false, errors: preflight.errors },
      { status: 422, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
    );
  }

  const syntheticPrimary = matchedScenario?.syntheticPrimarySsn ?? "400-01-1001";
  const syntheticSpouse =
    input.filing_status === "married_filing_jointly"
      ? (matchedScenario?.syntheticSpouseSsn ?? "400-01-1002")
      : undefined;

  const generated = generateForm4868MefXml(input, {
    primarySsn: syntheticPrimary,
    spouseSsn: syntheticSpouse,
    sequenceHint: scenarioId ? scenarioId.toLowerCase().replace(/[^a-z0-9]/g, "") : undefined,
  });

  if (!generated.ok) {
    return NextResponse.json(
      { ok: false, errors: generated.errors },
      { status: 422, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
    );
  }

  const format = request.nextUrl.searchParams.get("format");
  const packaged = packageMefSubmissionZip(
    generated.submission_id,
    generated.manifest_xml,
    generated.submission_xml
  );

  if (format === "zip") {
    return new NextResponse(new Uint8Array(packaged.zipBuffer), {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${packaged.filename}"`,
        "X-IRS-Submission-Id": generated.submission_id,
        "X-ZIP-SHA256": packaged.digests.zip_sha256,
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json(
    {
      ...generated,
      synthetic_ats_ssn_used: true,
      manifest_xml_masked: maskSsnsInForm4868Xml(generated.manifest_xml),
      submission_xml_masked: maskSsnsInForm4868Xml(generated.submission_xml),
      zip_filename: packaged.filename,
      zip_bytes: packaged.zipBuffer.length,
      digests: packaged.digests,
    },
    { status: 200, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
  );
}
