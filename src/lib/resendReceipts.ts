import { SITE_CONFIG } from "@/lib/config";
import { buildTaxHossInvoiceNumber } from "@/lib/invoiceReceiptPdf";

export interface ConfirmationEmailInput {
  to: string;
  formNumber?: "7004" | "4868";
  filingId: string;
  authorizationId?: string;
  invoiceNumber?: string;
  paymentReference?: string | null;
  entityName: string;
  formCode: string;
  taxYear: number;
  extendedDueDate: string | null;
  statusLabel: string;
  amountPaidUsd: number;
  mode: "sandbox" | "production";
  pdfBytes?: Uint8Array;
  pdfFilename?: string;
}

export interface ConfirmationEmailResult {
  sent: boolean;
  skipped?: boolean;
  id?: string;
  invoiceNumber: string;
  reason?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Sends a Form 7004 or Form 4868 invoice & filing confirmation email via Resend REST API,
 * attaching the bookkeeping-ready TaxHoss Invoice & IRS Filing Receipt PDF when provided.
 * Gracefully no-ops if RESEND_API_KEY is not configured.
 */
export async function sendFilingConfirmationEmail(
  input: ConfirmationEmailInput
): Promise<ConfirmationEmailResult> {
  const formNumber = input.formNumber ?? "7004";
  const invoiceNumber =
    input.invoiceNumber ||
    buildTaxHossInvoiceNumber(input.filingId, input.taxYear);
  const apiKey = (process.env.RESEND_API_KEY ?? "").trim();

  if (!apiKey) {
    return {
      sent: false,
      skipped: true,
      invoiceNumber,
      reason: "RESEND_API_KEY not configured.",
    };
  }

  const fromAddress =
    process.env.RESEND_FROM_EMAIL?.trim() || "TaxHoss <receipts@taxhoss.com>";
  const isSandbox = input.mode === "sandbox";
  const subjectPrefix = isSandbox ? "[Test Mode] " : "";
  const subject = `${subjectPrefix}TaxHoss Invoice ${invoiceNumber} & Form ${formNumber} Receipt — ${input.entityName} (${input.taxYear})`;

  const statusUrl = `${SITE_CONFIG.url}/api/v1/${formNumber}/status/${encodeURIComponent(input.filingId)}`;
  const sandboxNotice = isSandbox
    ? `<p style="padding:12px 14px;border:1px solid #e5d8b8;border-radius:8px;background:#fdfaf2;color:#6e460a;font-size:13px;margin:14px 0;"><strong>IRS Pub. 3112 Pre-Launch Notice:</strong> Processed in Sandbox / Stripe Test Mode pending IRS MeF certification. No live filing was transmitted to the IRS.</p>`
    : "";

  const formDetail =
    formNumber === "7004"
      ? `IRS Form 7004 · Code ${escapeHtml(input.formCode)} (${input.taxYear})`
      : `IRS Form 4868 · Individual / Single-Member LLC (${input.taxYear})`;

  const safeEntity = escapeHtml(input.entityName);
  const safeStatus = escapeHtml(input.statusLabel);
  const safeInvoice = escapeHtml(invoiceNumber);
  const safeFilingId = escapeHtml(input.filingId);
  const safeDue = escapeHtml(input.extendedDueDate ?? "See attached receipt");

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:580px;margin:0 auto;color:#111;line-height:1.6;">
      <p style="font-family:monospace;font-size:12px;color:#1f6b4e;margin:0 0 6px;">TAXHOSS.COM &middot; INVOICE ${safeInvoice} &middot; FORM ${formNumber}</p>
      <h1 style="font-size:20px;margin:0 0 10px;">Form ${formNumber} ${safeStatus}</h1>
      ${sandboxNotice}
      <p style="font-size:13.5px;color:#444;margin:10px 0 14px;">Your bookkeeping-ready <strong>TaxHoss Invoice &amp; IRS Filing Receipt PDF</strong> is attached to this email for your accounting records (no subscription; one-time flat transmission fee).</p>
      <table style="width:100%;border-collapse:collapse;font-size:13.5px;margin:14px 0;border-top:1px solid #e5e5e5;">
        <tr><td style="padding:7px 0;color:#666;border-bottom:1px solid #f0f0f0;">Invoice Number</td><td style="padding:7px 0;text-align:right;font-family:monospace;font-weight:600;border-bottom:1px solid #f0f0f0;">${safeInvoice}</td></tr>
        <tr><td style="padding:7px 0;color:#666;border-bottom:1px solid #f0f0f0;">${formNumber === "7004" ? "Legal Business Name" : "Taxpayer"}</td><td style="padding:7px 0;text-align:right;font-weight:600;border-bottom:1px solid #f0f0f0;">${safeEntity}</td></tr>
        <tr><td style="padding:7px 0;color:#666;border-bottom:1px solid #f0f0f0;">Service</td><td style="padding:7px 0;text-align:right;font-family:monospace;border-bottom:1px solid #f0f0f0;">${formDetail}</td></tr>
        <tr><td style="padding:7px 0;color:#666;border-bottom:1px solid #f0f0f0;">Extended Due Date</td><td style="padding:7px 0;text-align:right;font-family:monospace;color:#1f6b4e;font-weight:600;border-bottom:1px solid #f0f0f0;">${safeDue}</td></tr>
        <tr><td style="padding:7px 0;color:#666;border-bottom:1px solid #f0f0f0;">Filing ID</td><td style="padding:7px 0;text-align:right;font-family:monospace;border-bottom:1px solid #f0f0f0;">${safeFilingId}</td></tr>
        ${input.authorizationId ? `<tr><td style="padding:7px 0;color:#666;border-bottom:1px solid #f0f0f0;">Authorization ID</td><td style="padding:7px 0;text-align:right;font-family:monospace;border-bottom:1px solid #f0f0f0;">${escapeHtml(input.authorizationId)}</td></tr>` : ""}
        ${input.paymentReference ? `<tr><td style="padding:7px 0;color:#666;border-bottom:1px solid #f0f0f0;">Payment Reference</td><td style="padding:7px 0;text-align:right;font-family:monospace;border-bottom:1px solid #f0f0f0;">${escapeHtml(input.paymentReference)}</td></tr>` : ""}
        <tr><td style="padding:9px 0;color:#111;font-weight:600;">Total Paid (USD)</td><td style="padding:9px 0;text-align:right;font-family:monospace;font-weight:700;color:#1f6b4e;">$${input.amountPaidUsd.toFixed(2)}</td></tr>
      </table>
      <p style="font-size:13px;color:#555;">Track filing status anytime at <a href="${statusUrl}" style="color:#111;">${statusUrl}</a>. Questions? Visit <a href="${SITE_CONFIG.url}/support" style="color:#111;">taxhoss.com/support</a>.</p>
      <p style="font-size:11.5px;color:#777;border-top:1px solid #eee;padding-top:12px;margin-top:18px;">TaxHoss.com operates solely as a self-file mechanical validation and transmission utility under IRC &sect;7701(a)(36). Sensitive TINs are masked under IRS Pub. 4557 and never used to train AI models.</p>
    </div>
  `.trim();

  const text = [
    `TaxHoss.com — Invoice ${invoiceNumber} & Form ${formNumber} ${input.statusLabel}`,
    isSandbox
      ? "TEST MODE NOTICE: Processed in Sandbox / Stripe Test Mode; not transmitted to the IRS."
      : "",
    `Invoice Number: ${invoiceNumber}`,
    `${formNumber === "7004" ? "Business" : "Taxpayer"}: ${input.entityName}`,
    `Service: IRS Form ${formNumber} (${input.taxYear})`,
    `Extended Due Date: ${input.extendedDueDate ?? "See attached PDF"}`,
    `Filing ID: ${input.filingId}`,
    input.paymentReference ? `Payment Ref: ${input.paymentReference}` : "",
    `Total Paid: $${input.amountPaidUsd.toFixed(2)} USD`,
    `Status URL: ${statusUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  const payload: Record<string, unknown> = {
    from: fromAddress,
    to: [input.to],
    subject,
    html,
    text,
  };

  if (input.pdfBytes && input.pdfBytes.byteLength > 0) {
    payload.attachments = [
      {
        filename:
          input.pdfFilename ||
          `taxhoss-invoice-${invoiceNumber.toLowerCase()}.pdf`,
        content: Buffer.from(input.pdfBytes).toString("base64"),
      },
    ];
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json()) as { id?: string; message?: string };
    if (!res.ok) {
      return {
        sent: false,
        invoiceNumber,
        reason: data?.message || `Resend returned ${res.status}`,
      };
    }

    return { sent: true, id: data.id, invoiceNumber };
  } catch {
    return {
      sent: false,
      invoiceNumber,
      reason: "Network error contacting Resend API.",
    };
  }
}

/** Backwards-compatible alias for Form 7004 callers. */
export async function sendForm7004ConfirmationEmail(
  input: ConfirmationEmailInput
): Promise<ConfirmationEmailResult> {
  return sendFilingConfirmationEmail({ ...input, formNumber: input.formNumber ?? "7004" });
}
