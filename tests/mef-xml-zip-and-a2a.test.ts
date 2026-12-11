import assert from "node:assert/strict";
import test from "node:test";
import zlib from "node:zlib";
import {
  MEF_7004_ATS_SCENARIOS,
  MefSanitizationNote,
  generateForm7004MefXml,
  parseMefAcknowledgementXml,
  sanitizeBusinessNameForMef,
  sanitizeStreetForMef,
  sanitizeZipForMef,
  validateForm7004MefXml,
} from "@/lib/mef7004Xml";
import { packageMefSubmissionZip, sha256Hex } from "@/lib/mefZip";
import {
  buildSimulatedIrsAckXml,
  getMefA2aConfig,
  sendSubmissionToMef,
} from "@/lib/mefA2aClient";

function extractZipEntryText(zipBuf: Buffer, targetName: string): string | null {
  let offset = 0;
  while (offset + 30 <= zipBuf.length) {
    const sig = zipBuf.readUInt32LE(offset);
    if (sig !== 0x04034b50) break;
    const method = zipBuf.readUInt16LE(offset + 8);
    const compSize = zipBuf.readUInt32LE(offset + 18);
    const nameLen = zipBuf.readUInt16LE(offset + 26);
    const extraLen = zipBuf.readUInt16LE(offset + 28);
    const name = zipBuf.toString("utf8", offset + 30, offset + 30 + nameLen);
    const dataStart = offset + 30 + nameLen + extraLen;
    const compData = zipBuf.subarray(dataStart, dataStart + compSize);
    if (name === targetName) {
      return method === 8
        ? zlib.inflateRawSync(compData).toString("utf8")
        : compData.toString("utf8");
    }
    offset = dataStart + compSize;
  }
  return null;
}

test("All 4 IRS MeF ATS Form 7004 scenarios generate XSD-valid XML and extractable ZIPs", () => {
  assert.ok(MEF_7004_ATS_SCENARIOS.length >= 4);

  for (const scenario of MEF_7004_ATS_SCENARIOS) {
    const pkg = generateForm7004MefXml(scenario.input);
    assert.equal(pkg.ok, true, `Scenario ${scenario.id} should generate valid MeF XML`);
    if (!pkg.ok) continue;

    assert.equal(
      pkg.xsd_validation.valid,
      true,
      `Scenario ${scenario.id} failed XSD validation: ${JSON.stringify(pkg.xsd_validation.errors)}`
    );
    assert.equal(pkg.xsd_validation.errors.length, 0);
    assert.match(pkg.submission_id, /^\d{13}[a-z0-9]{7}$/);

    const zip = packageMefSubmissionZip(
      pkg.submission_id,
      pkg.manifest_xml,
      pkg.submission_xml
    );
    assert.equal(zip.zipBuffer.readUInt32LE(0), 0x04034b50);
    assert.equal(zip.digests.zip_sha256, sha256Hex(zip.zipBuffer));
    assert.equal(
      extractZipEntryText(zip.zipBuffer, "manifest/manifest.xml"),
      pkg.manifest_xml
    );
    assert.equal(
      extractZipEntryText(zip.zipBuffer, "xml/submission.xml"),
      pkg.submission_xml
    );
  }
});

test("IRS MeF SimpleType sanitizers strip disallowed punctuation cleanly", () => {
  const notes: MefSanitizationNote[] = [];
  const biz = sanitizeBusinessNameForMef("Acme, Inc.", notes);
  assert.equal(biz, "Acme Inc");
  assert.equal(notes.length, 1);

  const street = sanitizeStreetForMef(
    "100 N. Main St., #400",
    "ReturnHeader/Filer/USAddress/AddressLine1Txt",
    notes
  );
  assert.equal(street, "100 N Main St 400");

  const zip = sanitizeZipForMef("78701-1234", notes);
  assert.equal(zip, "787011234");
  assert.equal(notes.length, 3);
});

test("Cross-file XSD validator catches EIN/TIN mismatch between manifest and submission", () => {
  const pkg = generateForm7004MefXml(MEF_7004_ATS_SCENARIOS[0].input);
  assert.equal(pkg.ok, true);
  if (!pkg.ok) return;

  const mutatedManifest = pkg.manifest_xml.replace(
    "<TIN>842917345</TIN>",
    "<TIN>111111111</TIN>"
  );
  const check = validateForm7004MefXml(mutatedManifest, pkg.submission_xml);
  assert.equal(check.valid, false);
  assert.ok(check.errors.some((e) => e.file === "cross_file"));
});

test("IRS MeF A2A Pub. 3112 production guard and sandbox_mock SOAP/MTOM + Ack parsing", async () => {
  const prevEnv = process.env.IRS_MEF_ENV;
  const prevLive = process.env.TAXHOSS_ENABLE_LIVE_MEF;
  try {
    // Even if IRS_MEF_ENV=production is requested, missing TAXHOSS_ENABLE_LIVE_MEF / mTLS falls back safely
    process.env.IRS_MEF_ENV = "production";
    process.env.TAXHOSS_ENABLE_LIVE_MEF = "false";
    const cfg = getMefA2aConfig();
    assert.equal(cfg.env, "sandbox_mock");
    assert.equal(cfg.testIndicator, "T");

    const pkg = generateForm7004MefXml(MEF_7004_ATS_SCENARIOS[0].input);
    assert.equal(pkg.ok, true);
    if (!pkg.ok) return;

    const zip = packageMefSubmissionZip(
      pkg.submission_id,
      pkg.manifest_xml,
      pkg.submission_xml
    );

    const receipt = await sendSubmissionToMef({
      submissionId: pkg.submission_id,
      zipBuffer: zip.zipBuffer,
    });
    assert.equal(receipt.ok, true);
    assert.equal(receipt.env, "sandbox_mock");
    assert.equal(receipt.submissionId, pkg.submission_id);

    const acceptedAck = parseMefAcknowledgementXml(
      buildSimulatedIrsAckXml({
        submissionId: pkg.submission_id,
        efin: pkg.efin,
        scenario: "accepted",
      })
    );
    assert.equal(acceptedAck.status, "irs_accepted");
    assert.equal(acceptedAck.acceptance_status_txt, "Accepted");
    assert.equal(acceptedAck.submission_id, pkg.submission_id);

    const rejectedAck = parseMefAcknowledgementXml(
      buildSimulatedIrsAckXml({
        submissionId: pkg.submission_id,
        efin: pkg.efin,
        scenario: "reject_name_control",
      })
    );
    assert.equal(rejectedAck.status, "irs_rejected");
    assert.equal(rejectedAck.acceptance_status_txt, "Rejected");
    assert.equal(rejectedAck.errors[0]?.rule_number, "R0000-900-01");
  } finally {
    if (prevEnv === undefined) delete process.env.IRS_MEF_ENV;
    else process.env.IRS_MEF_ENV = prevEnv;
    if (prevLive === undefined) delete process.env.TAXHOSS_ENABLE_LIVE_MEF;
    else process.env.TAXHOSS_ENABLE_LIVE_MEF = prevLive;
  }
});
