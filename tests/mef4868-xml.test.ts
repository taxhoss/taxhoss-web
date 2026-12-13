import assert from "node:assert/strict";
import test from "node:test";
import zlib from "node:zlib";
import {
  MEF_4868_ATS_SCENARIOS,
  buildManifestForForm4868SubmissionXml,
  generateForm4868MefXml,
  maskSsnsInForm4868Xml,
  validateForm4868MefXml,
} from "@/lib/mef4868Xml";
import { generateMefSubmissionId } from "@/lib/mef7004Xml";
import { packageMefSubmissionZip, sha256Hex } from "@/lib/mefZip";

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

test("All 3 IRS MeF Form 4868 ATS scenarios generate XSD-valid XML, masked previews, and extractable ZIPs", () => {
  assert.ok(MEF_4868_ATS_SCENARIOS.length >= 3);

  for (const scenario of MEF_4868_ATS_SCENARIOS) {
    const pkg = generateForm4868MefXml(scenario.input, {
      primarySsn: scenario.syntheticPrimarySsn,
      spouseSsn: scenario.syntheticSpouseSsn,
    });
    assert.equal(pkg.ok, true, `Scenario ${scenario.id} should succeed`);
    if (!pkg.ok) continue;

    assert.equal(
      pkg.xsd_validation.valid,
      true,
      `Scenario ${scenario.id} failed XSD: ${JSON.stringify(pkg.xsd_validation.errors)}`
    );
    assert.equal(pkg.xsd_validation.errors.length, 0);
    assert.match(pkg.submission_id, /^\d{13}[a-z0-9]{7}$/);

    // Masking removes all raw 9-digit SSNs from client-visible previews
    const maskedSub = maskSsnsInForm4868Xml(pkg.submission_xml);
    const rawPrimaryDigits = scenario.syntheticPrimarySsn.replace(/\D/g, "");
    assert.equal(maskedSub.includes(rawPrimaryDigits), false);
    assert.match(maskedSub, /<PrimarySSN>\*\*\*-\*\*-\d{4}<\/PrimarySSN>/);

    // ZIP round-trip
    const zip = packageMefSubmissionZip(
      pkg.submission_id,
      pkg.manifest_xml,
      pkg.submission_xml
    );
    assert.equal(zip.digests.zip_sha256, sha256Hex(zip.zipBuffer));
    assert.equal(
      extractZipEntryText(zip.zipBuffer, "manifest/manifest.xml"),
      pkg.manifest_xml
    );
    assert.equal(
      extractZipEntryText(zip.zipBuffer, "xml/submission.xml"),
      pkg.submission_xml
    );

    // Worker manifest rebuild from archived submission_xml passes XSD
    const rebuiltSubId = generateMefSubmissionId("000000", new Date(), "wrk4868");
    const rebuiltManifest = buildManifestForForm4868SubmissionXml(
      pkg.submission_xml,
      rebuiltSubId,
      "000000"
    );
    assert.ok(rebuiltManifest);
    const recheck = validateForm4868MefXml(rebuiltManifest!, pkg.submission_xml);
    assert.equal(recheck.valid, true);
  }
});

test("Form 4868 XSD validator catches TIN cross-file mismatch (R0000-019) and BalanceDueAmt error (F4868-001)", () => {
  const scenario = MEF_4868_ATS_SCENARIOS[1]; // MFJ with positive balance due
  const pkg = generateForm4868MefXml(scenario.input, {
    primarySsn: scenario.syntheticPrimarySsn,
    spouseSsn: scenario.syntheticSpouseSsn,
  });
  assert.equal(pkg.ok, true);
  if (!pkg.ok) return;

  // 1. Cross-file TIN mismatch
  const badManifest = pkg.manifest_xml.replace("<TIN>400022001</TIN>", "<TIN>400029999</TIN>");
  const tinErr = validateForm4868MefXml(badManifest, pkg.submission_xml);
  assert.equal(tinErr.valid, false);
  assert.ok(tinErr.errors.some((e) => e.rule === "R0000-019"));

  // 2. BalanceDueAmt arithmetic mismatch
  const badSubmission = pkg.submission_xml.replace(
    "<BalanceDueAmt>3500</BalanceDueAmt>",
    "<BalanceDueAmt>999</BalanceDueAmt>"
  );
  const balErr = validateForm4868MefXml(pkg.manifest_xml, badSubmission);
  assert.equal(balErr.valid, false);
  assert.ok(balErr.errors.some((e) => e.rule === "F4868-001"));
});
