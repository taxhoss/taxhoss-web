import assert from "node:assert/strict";
import test from "node:test";
import {
  deriveNameControl,
  explainRejectCode,
  validateForm7004,
} from "@/lib/form7004";
import {
  SAMPLE_FORM_7004_JSON,
  generateSampleForm7004Pdf,
  parseForm7004Json,
  parseForm7004Pdf,
} from "@/lib/form7004Ingest";
import {
  deriveIndividualNameControl,
  validateForm4868,
  validateHostedSsnOrItin,
} from "@/lib/form4868";
import {
  SAMPLE_FORM_4868_JSON,
  generateSampleForm4868Pdf,
  parseForm4868Json,
  parseForm4868Pdf,
} from "@/lib/form4868Ingest";
import {
  createHostedSandboxDraft,
  openSandboxDraftToken,
  sealSandboxDraftToken,
} from "@/lib/draftStore";
import {
  createHosted4868Draft,
  openForm4868DraftToken,
} from "@/lib/draftStore4868";

test("IRS Pub. 4164 business Name Control rules", () => {
  assert.equal(deriveNameControl("The Acme Supply LLC").control, "ACME");
  assert.equal(deriveNameControl("A&B Holdings Inc.").control, "A&BH");
  assert.equal(deriveNameControl("123 Main Street Ventures LP").control, "123M");
  assert.equal(deriveNameControl("The").control, "THE");
});

test("Form 7004 validation covers Partnership (09), S-Corp (25), and C-Corp (12)", () => {
  const partnership = validateForm7004({
    entity_name: "Bluebonnet Ventures LLC",
    ein: "12-3456789",
    form_code: "09",
    tax_year: 2026,
    address: {
      street: "100 Congress Ave",
      city: "Austin",
      state: "TX",
      zip: "78701",
    },
    tentative_tax_usd: 0,
    payments_and_credits_usd: 0,
  });
  assert.equal(partnership.valid, true);
  assert.equal(partnership.derived_name_control, "BLUE");
  assert.equal(partnership.errors.length, 0);

  const cCorp = validateForm7004({
    entity_name: "Longhorn Software Inc.",
    ein: "98-7654321",
    form_code: "12",
    tax_year: 2026,
    address: {
      street: "500 West 2nd St",
      city: "Austin",
      state: "TX",
      zip: "78701",
    },
    tentative_tax_usd: 15000,
    payments_and_credits_usd: 15000,
  });
  assert.equal(cCorp.valid, true, `Expected valid C-Corp: ${JSON.stringify(cCorp.errors)}`);
  assert.equal(cCorp.balance_due_usd, 0);

  // V1 enforces $0 balance due (direct taxpayer to IRS Direct Pay / EFTPS)
  const nonZeroBalance = validateForm7004({
    entity_name: "Longhorn Software Inc.",
    ein: "98-7654321",
    form_code: "12",
    tax_year: 2026,
    address: {
      street: "500 West 2nd St",
      city: "Austin",
      state: "TX",
      zip: "78701",
    },
    tentative_tax_usd: 15000,
    payments_and_credits_usd: 12000,
  });
  assert.equal(nonZeroBalance.valid, false);
  assert.ok(nonZeroBalance.errors.some((e) => e.code === "NON_ZERO_BALANCE_DUE"));

  const invalid = validateForm7004({
    entity_name: "Bad EIN Corp",
    ein: "00-1234567",
    form_code: "99",
    tax_year: 2026,
    address: { street: "1 Main", city: "Austin", state: "ZZ", zip: "123" },
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.length >= 3);
  assert.ok(explainRejectCode("R0000-900-01"));
});

test("Form 7004 sample PDF generation and PDF/JSON ingestion round-trip", async () => {
  const pdfBytes = await generateSampleForm7004Pdf(SAMPLE_FORM_7004_JSON);
  assert.ok(pdfBytes.length > 500);

  const parsedPdf = await parseForm7004Pdf(pdfBytes, "sample-7004.pdf");
  assert.equal(parsedPdf.ok, true);
  assert.equal(parsedPdf.fields.form_code, SAMPLE_FORM_7004_JSON.form_code);
  assert.equal(parsedPdf.fields.ein.replace(/\D/g, ""), SAMPLE_FORM_7004_JSON.ein.replace(/\D/g, ""));

  const ssnTrap = parseForm7004Json(
    JSON.stringify({
      entity_name: "Solo Consultant",
      ein: "12-3456789",
      ssn: "123-45-6789",
      entity_type: "Single-Member LLC",
      form_code: "09",
    })
  );
  assert.equal(ssnTrap.detectedSsnPattern, true);
  assert.equal(ssnTrap.detectedSingleMemberLlc, true);
});

test("Form 4868 enforces IRS Pub. 4557 SSN hard-block on stateless validation & strips SSN on ingest", async () => {
  assert.equal(deriveIndividualNameControl("O'Connor").control, "OCON");
  assert.equal(deriveIndividualNameControl("De La Cruz").control, "DELA");

  // Stateless API MUST hard-block SSN/ITIN
  const blocked = validateForm4868({
    filing_status: "single_or_hoh",
    first_name: "Taylor",
    last_name: "Smith",
    tax_year: 2026,
    ssn: "123-45-6789",
    address: { street: "100 Main St", city: "Austin", state: "TX", zip: "78701" },
  });
  assert.equal(blocked.valid, false);
  assert.ok(blocked.errors.some((e) => e.code === "SSN_PROHIBITED_IN_API"));

  // JSON ingestion strips SSNs before creating draft
  const ingestedJson = parseForm4868Json(
    JSON.stringify({
      ...SAMPLE_FORM_4868_JSON,
      ssn: "123-45-6789",
    })
  );
  assert.equal(ingestedJson.ok, true);
  assert.ok(ingestedJson.ssnStrippedCount >= 1);

  // Sample Form 4868 PDF round-trip
  const pdfBytes = await generateSampleForm4868Pdf(SAMPLE_FORM_4868_JSON);
  const parsedPdf = await parseForm4868Pdf(pdfBytes, "sample-4868.pdf");
  assert.equal(parsedPdf.ok, true);
  assert.equal(parsedPdf.fields.last_name, SAMPLE_FORM_4868_JSON.last_name);

  // Hosted SSN/ITIN validator rejects invalid IRS prefixes
  assert.equal(validateHostedSsnOrItin("000-12-3456").valid, false);
  assert.equal(validateHostedSsnOrItin("666-12-3456").valid, false);
  assert.equal(validateHostedSsnOrItin("123-45-6789").valid, true);
});

test("AES-256-GCM hosted draft tokens seal, verify, and detect tampering (7004 & 4868)", () => {
  const created7004 = createHostedSandboxDraft({
    ...SAMPLE_FORM_7004_JSON,
    receipt_email: "test@taxhoss.com",
  });
  assert.equal(created7004.ok, true);
  if (!created7004.ok) return;

  const opened = openSandboxDraftToken(created7004.draft.token);
  assert.equal(opened.ok, true);
  if (opened.ok) {
    assert.equal(opened.draft.filing_id, created7004.draft.filing_id);
    // Re-sealing an expired draft must fail with reason "expired"
    const expiredToken = sealSandboxDraftToken({
      ...opened.draft,
      expires_at: new Date(Date.now() - 60_000).toISOString(),
    });
    const expiredRes = openSandboxDraftToken(expiredToken);
    assert.equal(expiredRes.ok, false);
    if (!expiredRes.ok) {
      assert.equal(expiredRes.reason, "expired");
    }
  }

  // Tampering with token ciphertext must fail
  const tampered = created7004.draft.token.slice(0, -4) + "AAAA";
  assert.equal(openSandboxDraftToken(tampered).ok, false);

  // Form 4868 hosted draft sealing/opening
  const created4868 = createHosted4868Draft({
    ...SAMPLE_FORM_4868_JSON,
    receipt_email: "test@taxhoss.com",
  });
  assert.equal(created4868.ok, true);
  if (created4868.ok) {
    const opened4868 = openForm4868DraftToken(created4868.draft.token);
    assert.equal(opened4868.ok, true);
  }
});
