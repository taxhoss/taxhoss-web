import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export type InvoicePaymentMode = "sandbox_preview" | "stripe_test" | "production";

export interface TaxHossInvoiceReceiptInput {
  formNumber: "7004" | "4868";
  filingId: string;
  authorizationId: string;
  invoiceNumber?: string;
  invoiceDateIso?: string;
  consentedAt: string;
  signerName?: string;

  // Taxpayer / Entity details (TIN must always be masked!)
  taxpayerOrEntityName: string;
  tinLabel: "EIN (Masked)" | "SSN / ITIN (Masked)";
  tinMasked: string;
  derivedNameControl: string;
  addressLine: string;
  receiptEmail: string;

  // Tax form specifics
  formCode?: string;
  formLabel?: string;
  taxYear: number;
  originalDueDate: string | null;
  extendedDueDate: string | null;
  irsSubmissionId: string | null;
  filingStatusLabel: string;
  financialSummaryLine: string;

  // Invoice & payment details
  unitPriceUsd: number;
  amountPaidUsd: number;
  currency?: string;
  paymentMode: InvoicePaymentMode;
  paymentReference?: string | null;
}

/**
 * Generates a deterministic, accounting-friendly TaxHoss Invoice Number
 * (e.g., TH-2026-BCS7PKQ3) from filingId + taxYear.
 */
export function buildTaxHossInvoiceNumber(
  filingId: string,
  taxYear: number
): string {
  const cleaned = filingId.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  const suffix = (cleaned.slice(-8) || "00000000").padStart(8, "0");
  return `TH-${taxYear}-${suffix}`;
}

/**
 * Strips non-WinAnsi Unicode characters so pdf-lib's StandardFonts never throw
 * when rendering arbitrary user-provided names or addresses.
 */
export function toWinAnsiSafe(value: string): string {
  return value
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022|\u00B7/g, "-")
    .replace(/\u2192/g, "->")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatUsd(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `$${safe.toFixed(2)}`;
}

function truncateText(value: string, maxLen: number): string {
  const safe = toWinAnsiSafe(value);
  if (safe.length <= maxLen) return safe;
  return `${safe.slice(0, Math.max(0, maxLen - 3))}...`;
}

/**
 * Generates a bookkeeping-ready TaxHoss.com Invoice & IRS Extension Filing Receipt PDF
 * for Form 7004 ($9 flat) and Form 4868 ($5 flat). Works identically in browser and Node.
 */
export async function generateTaxHossInvoiceReceiptPdf(
  input: TaxHossInvoiceReceiptInput
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const invoiceNumber =
    input.invoiceNumber ||
    buildTaxHossInvoiceNumber(input.filingId, input.taxYear);
  const invoiceDate = (
    input.invoiceDateIso ||
    input.consentedAt ||
    new Date().toISOString()
  ).slice(0, 10);
  const currency = (input.currency || "USD").toUpperCase();

  pdfDoc.setTitle(`TaxHoss Invoice ${invoiceNumber} — IRS Form ${input.formNumber}`);
  pdfDoc.setAuthor("TaxHoss.com");
  pdfDoc.setSubject(
    `IRS Form ${input.formNumber} Extension Filing Receipt & Accounting Invoice`
  );
  pdfDoc.setCreator("TaxHoss.com");

  const page = pdfDoc.addPage([612, 792]);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontMono = await pdfDoc.embedFont(StandardFonts.Courier);
  const fontMonoBold = await pdfDoc.embedFont(StandardFonts.CourierBold);

  const ink = rgb(0.07, 0.07, 0.07);
  const muted = rgb(0.39, 0.39, 0.39);
  const accent = rgb(0.12, 0.42, 0.31);
  const amber = rgb(0.65, 0.38, 0.04);
  const line = rgb(0.85, 0.85, 0.85);
  const softFill = rgb(0.96, 0.97, 0.96);
  const badgeBg =
    input.paymentMode === "production"
      ? rgb(0.9, 0.96, 0.93)
      : rgb(0.99, 0.96, 0.89);
  const badgeColor = input.paymentMode === "production" ? accent : amber;

  const badgeText =
    input.paymentMode === "production"
      ? "PAID"
      : input.paymentMode === "stripe_test"
        ? "PAID (STRIPE TEST)"
        : "SANDBOX PREVIEW ($0.00)";

  // 1. Top Merchant & Invoice Header
  page.drawText("TAXHOSS.COM", {
    x: 44,
    y: 748,
    size: 16,
    font: fontBold,
    color: ink,
  });
  page.drawText("INVOICE & IRS FILING RECEIPT", {
    x: 44,
    y: 731,
    size: 9.5,
    font: fontBold,
    color: accent,
  });
  page.drawText("https://www.taxhoss.com  |  support@taxhoss.com", {
    x: 44,
    y: 717,
    size: 8.5,
    font: fontRegular,
    color: muted,
  });

  // Right-side Invoice Metadata + Status Pill
  page.drawRectangle({
    x: 392,
    y: 742,
    width: 176,
    height: 18,
    color: badgeBg,
    borderColor: badgeColor,
    borderWidth: 0.75,
  });
  page.drawText(badgeText, {
    x: 400,
    y: 748,
    size: 8,
    font: fontBold,
    color: badgeColor,
  });

  page.drawText(`Invoice #:   ${truncateText(invoiceNumber, 22)}`, {
    x: 392,
    y: 728,
    size: 8.5,
    font: fontMonoBold,
    color: ink,
  });
  page.drawText(`Issue Date:  ${truncateText(invoiceDate, 14)}`, {
    x: 392,
    y: 716,
    size: 8.5,
    font: fontMono,
    color: muted,
  });

  page.drawLine({
    start: { x: 44, y: 705 },
    end: { x: 568, y: 705 },
    thickness: 1.2,
    color: ink,
  });

  // 2. Two-Column Billing & Payment Box
  page.drawText("BILLED TO / TAXPAYER", {
    x: 44,
    y: 688,
    size: 8,
    font: fontBold,
    color: accent,
  });
  page.drawText(truncateText(input.taxpayerOrEntityName, 44), {
    x: 44,
    y: 673,
    size: 10,
    font: fontBold,
    color: ink,
  });
  page.drawText(
    `${toWinAnsiSafe(input.tinLabel)}: ${truncateText(input.tinMasked, 24)}`,
    {
      x: 44,
      y: 659,
      size: 8.5,
      font: fontMono,
      color: muted,
    }
  );
  page.drawText(truncateText(input.addressLine || "On file", 48), {
    x: 44,
    y: 646,
    size: 8.5,
    font: fontRegular,
    color: muted,
  });
  page.drawText(truncateText(input.receiptEmail, 48), {
    x: 44,
    y: 633,
    size: 8.5,
    font: fontMono,
    color: muted,
  });

  page.drawText("PAYMENT & BOOKKEEPING DETAILS", {
    x: 332,
    y: 688,
    size: 8,
    font: fontBold,
    color: accent,
  });
  const paymentMethodLabel =
    input.paymentMode === "production"
      ? "Stripe Checkout (Card / Wallet)"
      : input.paymentMode === "stripe_test"
        ? "Stripe Test Mode Checkout"
        : "Sandbox Preview (No Charge)";
  page.drawText(`Method:    ${paymentMethodLabel}`, {
    x: 332,
    y: 673,
    size: 8.5,
    font: fontRegular,
    color: ink,
  });
  page.drawText(
    `Ref ID:    ${truncateText(input.paymentReference || input.authorizationId, 28)}`,
    {
      x: 332,
      y: 659,
      size: 8.5,
      font: fontMono,
      color: muted,
    }
  );
  page.drawText(`Currency:  ${currency}  (No Recurring Subscription)`, {
    x: 332,
    y: 646,
    size: 8.5,
    font: fontRegular,
    color: muted,
  });
  page.drawText("Category:  Tax Filing & Compliance Fee", {
    x: 332,
    y: 633,
    size: 8.5,
    font: fontRegular,
    color: muted,
  });

  // 3. Itemized Invoice Line Table
  const tableTop = 612;
  page.drawRectangle({
    x: 44,
    y: tableTop - 20,
    width: 524,
    height: 20,
    color: softFill,
    borderColor: line,
    borderWidth: 0.75,
  });
  page.drawText("DESCRIPTION", {
    x: 52,
    y: tableTop - 13,
    size: 8,
    font: fontBold,
    color: muted,
  });
  page.drawText("QTY", {
    x: 382,
    y: tableTop - 13,
    size: 8,
    font: fontBold,
    color: muted,
  });
  page.drawText("UNIT PRICE", {
    x: 424,
    y: tableTop - 13,
    size: 8,
    font: fontBold,
    color: muted,
  });
  page.drawText("AMOUNT", {
    x: 506,
    y: tableTop - 13,
    size: 8,
    font: fontBold,
    color: muted,
  });

  const lineDesc =
    input.formNumber === "7004"
      ? `IRS Form 7004 Business Tax Extension Filing (Code ${input.formCode ?? "09"}, Tax Year ${input.taxYear})`
      : `IRS Form 4868 Individual / Single-Member LLC Extension (Tax Year ${input.taxYear})`;
  const subDesc =
    input.formNumber === "7004"
      ? `${input.formLabel ?? "Federal Business Extension"} - Flat transmission fee`
      : "Federal Form 1040 / Schedule C 6-month filing extension - Flat fee";

  const rowY = tableTop - 37;
  page.drawText(truncateText(lineDesc, 60), {
    x: 52,
    y: rowY,
    size: 9.2,
    font: fontBold,
    color: ink,
  });
  page.drawText(truncateText(subDesc, 64), {
    x: 52,
    y: rowY - 13,
    size: 8,
    font: fontRegular,
    color: muted,
  });
  page.drawText("1", {
    x: 388,
    y: rowY,
    size: 9,
    font: fontMono,
    color: ink,
  });
  page.drawText(formatUsd(input.unitPriceUsd), {
    x: 432,
    y: rowY,
    size: 9,
    font: fontMono,
    color: ink,
  });
  page.drawText(formatUsd(input.amountPaidUsd), {
    x: 508,
    y: rowY,
    size: 9,
    font: fontMonoBold,
    color: ink,
  });

  const afterRowLineY = rowY - 24;
  page.drawLine({
    start: { x: 44, y: afterRowLineY },
    end: { x: 568, y: afterRowLineY },
    thickness: 0.75,
    color: line,
  });

  // Totals block (right aligned)
  const subtotalY = afterRowLineY - 16;
  page.drawText("Subtotal", {
    x: 424,
    y: subtotalY,
    size: 8.5,
    font: fontRegular,
    color: muted,
  });
  page.drawText(formatUsd(input.amountPaidUsd), {
    x: 508,
    y: subtotalY,
    size: 8.5,
    font: fontMono,
    color: ink,
  });

  const taxY = subtotalY - 14;
  page.drawText("Sales Tax (Exempt)", {
    x: 424,
    y: taxY,
    size: 8.5,
    font: fontRegular,
    color: muted,
  });
  page.drawText("$0.00", {
    x: 508,
    y: taxY,
    size: 8.5,
    font: fontMono,
    color: ink,
  });

  const totalBoxY = taxY - 24;
  page.drawRectangle({
    x: 416,
    y: totalBoxY - 4,
    width: 152,
    height: 20,
    color: softFill,
    borderColor: line,
    borderWidth: 0.75,
  });
  page.drawText("TOTAL PAID", {
    x: 424,
    y: totalBoxY + 2,
    size: 9,
    font: fontBold,
    color: ink,
  });
  page.drawText(`${formatUsd(input.amountPaidUsd)} ${currency}`, {
    x: 492,
    y: totalBoxY + 2,
    size: 9,
    font: fontMonoBold,
    color: accent,
  });

  // 4. IRS Filing & Authorization Summary Section
  const filingHeaderY = totalBoxY - 24;
  page.drawText(`IRS FORM ${input.formNumber} EXTENSION RECORD & AUTHORIZATION`, {
    x: 44,
    y: filingHeaderY,
    size: 9.5,
    font: fontBold,
    color: accent,
  });
  page.drawLine({
    start: { x: 44, y: filingHeaderY - 7 },
    end: { x: 568, y: filingHeaderY - 7 },
    thickness: 0.8,
    color: line,
  });

  const filingRows: Array<[string, string]> = [
    ["TaxHoss Filing ID", input.filingId],
    ["Authorization ID", input.authorizationId],
    ["Transmission Status", input.filingStatusLabel],
    ["IRS MeF Submission ID", input.irsSubmissionId ?? "Pending IRS MeF Transmission"],
    ["4-Char IRS Name Control", input.derivedNameControl || "N/A"],
    [
      "Tax Year & Due Dates",
      `TY ${input.taxYear}  |  Original: ${input.originalDueDate ?? "N/A"}  |  Extended: ${input.extendedDueDate ?? "N/A"}`,
    ],
    ["Tax Extension Financials", input.financialSummaryLine],
    [
      "IRC §7216 Authorization",
      input.signerName
        ? `${input.signerName} (${input.consentedAt})`
        : input.consentedAt,
    ],
  ];

  let y = filingHeaderY - 24;
  for (const [label, value] of filingRows) {
    page.drawText(toWinAnsiSafe(label), {
      x: 44,
      y,
      size: 8.8,
      font: fontBold,
      color: muted,
    });
    page.drawText(truncateText(value, 58), {
      x: 204,
      y,
      size: 8.6,
      font: fontMono,
      color: ink,
    });
    y -= 20;
    page.drawLine({
      start: { x: 44, y: y + 12 },
      end: { x: 568, y: y + 12 },
      thickness: 0.4,
      color: line,
    });
  }

  // 5. Statutory Disclosures & Compliance Footer
  const discHeaderY = y - 10;
  page.drawText("STATUTORY DISCLOSURES & COMPLIANCE SUMMARY", {
    x: 44,
    y: discHeaderY,
    size: 8.5,
    font: fontBold,
    color: accent,
  });

  const modeDisclosure =
    input.paymentMode === "production"
      ? "3. IRS Extension Scope: Form extends time to file only, not time to pay estimated tax owed."
      : input.paymentMode === "stripe_test"
        ? "3. IRS Pub. 3112 Test Notice: Processed in Stripe Test Mode pending IRS MeF certification; not sent to IRS."
        : "3. IRS Pub. 3112 Sandbox Notice: Generated in Sandbox Preview ($0.00 charged); not transmitted to the IRS.";

  const disclosureLines = [
    "1. IRC §7701(a)(36): TaxHoss.com operates solely as a self-file mechanical validation and transmission utility.",
    "2. IRC §7216 & IRS Pub. 4557: Taxpayer explicitly reviewed and authorized filing. Sensitive TINs are masked and never used for AI training.",
    modeDisclosure,
    `4. Verify filing status anytime at https://www.taxhoss.com/api/v1/${input.formNumber}/status/${input.filingId}`,
  ];

  let dy = discHeaderY - 16;
  for (const dl of disclosureLines) {
    page.drawText(truncateText(dl, 108), {
      x: 44,
      y: dy,
      size: 7.8,
      font: fontRegular,
      color: muted,
    });
    dy -= 12.5;
  }

  return pdfDoc.save();
}
