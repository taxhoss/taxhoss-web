import assert from "node:assert/strict";
import test from "node:test";
import { PDFDocument } from "pdf-lib";
import {
  buildTaxHossInvoiceNumber,
  generateTaxHossInvoiceReceiptPdf,
  toWinAnsiSafe,
} from "@/lib/invoiceReceiptPdf";
import { generateSandboxReceiptPdf } from "@/lib/form7004Ingest";
import { generateForm4868ReceiptPdf } from "@/lib/form4868Ingest";
import { sendFilingConfirmationEmail } from "@/lib/resendReceipts";

test("Invoice number generator and WinAnsi sanitizer handle edge cases cleanly", () => {
  assert.equal(
    buildTaxHossInvoiceNumber("sbx_ok_bcs7pkq352rn", 2026),
    "TH-2026-PKQ352RN"
  );
  assert.equal(
    toWinAnsiSafe("O’Connor — Ventures 🚀 → Austin"),
    "O'Connor - Ventures -> Austin"
  );
});

test("Generates valid bookkeeping-ready Invoice & Filing Receipt PDFs for Form 7004 ($9) and Form 4868 ($5)", async () => {
  const pdf7004Bytes = await generateSandboxReceiptPdf({
    filingId: "sbx_ok_inv7004test",
    authorizationId: "auth_test_7004",
    consentedAt: "2026-12-13T19:00:00.000Z",
    signerName: "Jane O’Connor",
    entityName: "O’Connor & Sons — Holdings 🚀 LLC",
    einMasked: "**-***6789",
    derivedNameControl: "OCON",
    formCode: "09",
    formLabel: "Form 1065 (Partnership / Multi-Member LLC)",
    taxYear: 2026,
    originalDueDate: "2027-03-15",
    extendedDueDate: "2027-09-15",
    addressLine: "410 Congress Ave Ste 200, Austin, TX 78701",
    receiptEmail: "founder@oconnor.example",
    irsSubmissionId: null,
    status: "paid_queued",
    unitPriceUsd: 9,
    amountPaidUsd: 9,
    paymentMode: "stripe_test",
    paymentReference: "cs_test_a0example123",
  });

  assert.equal(Buffer.from(pdf7004Bytes.slice(0, 5)).toString("ascii"), "%PDF-");
  const doc7004 = await PDFDocument.load(pdf7004Bytes);
  assert.equal(doc7004.getPageCount(), 1);
  assert.match(doc7004.getTitle() ?? "", /TH-2026-/);
  assert.match(doc7004.getTitle() ?? "", /Form 7004/);

  const pdf4868Bytes = await generateForm4868ReceiptPdf({
    filingId: "sbx4868_ok_inv4868test",
    authorizationId: "auth_test_4868",
    consentedAt: "2026-12-13T19:00:00.000Z",
    taxpayerFullName: "Maya O’Connor",
    ssnMasked: "***-**-6789",
    derivedNameControl: "OCON",
    taxYear: 2026,
    originalDueDate: "2027-04-15",
    extendedDueDate: "2027-10-15",
    addressLine: "742 Evergreen Ter, Portland, OR 97205",
    estimatedTotalTaxUsd: 14200,
    totalPaymentsUsd: 14200,
    balanceDueUsd: 0,
    receiptEmail: "maya@oconnor.example",
    irsSubmissionId: null,
    status: "paid_queued",
    unitPriceUsd: 5,
    amountPaidUsd: 5,
    paymentMode: "production",
    paymentReference: "pi_live_example456",
  });

  assert.equal(Buffer.from(pdf4868Bytes.slice(0, 5)).toString("ascii"), "%PDF-");
  const doc4868 = await PDFDocument.load(pdf4868Bytes);
  assert.equal(doc4868.getPageCount(), 1);
  assert.match(doc4868.getTitle() ?? "", /Form 4868/);

  // Direct call also succeeds for sandbox_preview ($0)
  const sandboxBytes = await generateTaxHossInvoiceReceiptPdf({
    formNumber: "7004",
    filingId: "sbx_ok_preview01",
    authorizationId: "auth_sbx",
    consentedAt: "2026-12-13T19:00:00.000Z",
    taxpayerOrEntityName: "Blue Oak LLC",
    tinLabel: "EIN (Masked)",
    tinMasked: "**-***7345",
    derivedNameControl: "BLUE",
    addressLine: "Austin, TX 78701",
    receiptEmail: "test@taxhoss.com",
    formCode: "09",
    taxYear: 2026,
    originalDueDate: "2027-03-15",
    extendedDueDate: "2027-09-15",
    irsSubmissionId: null,
    filingStatusLabel: "irs_accepted",
    financialSummaryLine: "Line 8 Balance Due: $0.00",
    unitPriceUsd: 9,
    amountPaidUsd: 0,
    paymentMode: "sandbox_preview",
  });
  assert.ok(sandboxBytes.byteLength > 1000);
});

test("Resend confirmation mailer gracefully skips when RESEND_API_KEY is unset and returns invoiceNumber", async () => {
  const prevKey = process.env.RESEND_API_KEY;
  try {
    delete process.env.RESEND_API_KEY;
    const res = await sendFilingConfirmationEmail({
      to: "smoke@taxhoss.com",
      formNumber: "4868",
      filingId: "sbx4868_ok_mailtest",
      entityName: "Maya O'Connor",
      formCode: "4868",
      taxYear: 2026,
      extendedDueDate: "2027-10-15",
      statusLabel: "Payment Received — Queued for IRS MeF",
      amountPaidUsd: 5,
      mode: "sandbox",
    });
    assert.equal(res.sent, false);
    assert.equal(res.skipped, true);
    assert.match(res.invoiceNumber, /^TH-2026-/);
  } finally {
    if (prevKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = prevKey;
  }
});
