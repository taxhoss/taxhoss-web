import { SITE_CONFIG } from "@/lib/config";

export interface ConfirmationEmailInput {
  to: string;
  filingId: string;
  authorizationId?: string;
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
  reason?: string;
}

/**
 * Sends a Form 7004 authorization / payment confirmation email via Resend REST API,
 * attaching the Form 7004 PDF receipt when provided.
 * Gracefully no-ops if RESEND_API_KEY is not configured.
 */
export async function sendForm7004ConfirmationEmail(
  input: ConfirmationEmailInput
): Promise<ConfirmationEmailResult> {
  const apiKey = (process.env.RESEND_API_KEY ?? "").trim();
  if (!apiKey) {
    return {
      sent: false,
      skipped: true,
      reason: "RESEND_API_KEY not configured.",
    };
  }

  const fromAddress =
    process.env.RESEND_FROM_EMAIL?.trim() || "TaxHoss <receipts@taxhoss.com>";
  const isSandbox = input.mode === "sandbox";
  const subjectPrefix = isSandbox ? "[Sandbox Preview] " : "";
  const subject = `${subjectPrefix}TaxHoss Form 7004 ${input.statusLabel} — ${input.entityName} (${input.taxYear})`;

  const statusUrl = `${SITE_CONFIG.url}/api/v1/7004/status/${encodeURIComponent(input.filingId)}`;
  const sandboxNotice = isSandbox
    ? `<p style="padding:12px 14px;border:1px solid #e5e5e5;border-radius:8px;background:#fafafa;color:#555;font-size:13px;"><strong>IRS Pub. 3112 Pre-Launch Notice:</strong> This confirmation was generated in Sandbox Mode. Nothing was transmitted to the IRS.</p>`
    : "";

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;color:#111;line-height:1.6;">
      <p style="font-family:monospace;font-size:12px;color:#1f6b4e;margin:0 0 8px;">TAXHOSS.COM &middot; FORM 7004</p>
      <h1 style="font-size:20px;margin:0 0 12px;">Form 7004 ${input.statusLabel}</h1>
      ${sandboxNotice}
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin:16px 0;">
        <tr><td style="padding:6px 0;color:#666;">Legal Business Name</td><td style="padding:6px 0;text-align:right;font-weight:600;">${input.entityName}</td></tr>
        <tr><td style="padding:6px 0;color:#666;">Form 7004 Code</td><td style="padding:6px 0;text-align:right;font-family:monospace;">Code ${input.formCode} (${input.taxYear})</td></tr>
        <tr><td style="padding:6px 0;color:#666;">Extended Due Date</td><td style="padding:6px 0;text-align:right;font-family:monospace;color:#1f6b4e;font-weight:600;">${input.extendedDueDate ?? "See summary"}</td></tr>
        <tr><td style="padding:6px 0;color:#666;">Filing ID</td><td style="padding:6px 0;text-align:right;font-family:monospace;">${input.filingId}</td></tr>
        ${input.authorizationId ? `<tr><td style="padding:6px 0;color:#666;">Authorization ID</td><td style="padding:6px 0;text-align:right;font-family:monospace;">${input.authorizationId}</td></tr>` : ""}
        <tr><td style="padding:6px 0;color:#666;">Amount Charged</td><td style="padding:6px 0;text-align:right;font-family:monospace;">$${input.amountPaidUsd.toFixed(2)}</td></tr>
      </table>
      <p style="font-size:13px;color:#555;">Track filing status anytime at <a href="${statusUrl}" style="color:#111;">${statusUrl}</a>.</p>
      <p style="font-size:12px;color:#777;border-top:1px solid #eee;padding-top:12px;margin-top:20px;">TaxHoss.com operates as a self-file mechanical validation and transmission utility under IRC &sect;7701(a)(36). Your tax data is never used to train AI models.</p>
    </div>
  `.trim();

  const text = [
    `TaxHoss.com — Form 7004 ${input.statusLabel}`,
    isSandbox ? "SANDBOX PREVIEW: Not transmitted to the IRS." : "",
    `Business: ${input.entityName}`,
    `Form 7004 Code: ${input.formCode} (${input.taxYear})`,
    `Extended Due Date: ${input.extendedDueDate ?? "See summary"}`,
    `Filing ID: ${input.filingId}`,
    `Amount Charged: $${input.amountPaidUsd.toFixed(2)}`,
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
        filename: input.pdfFilename || `taxhoss-7004-${input.filingId}.pdf`,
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
        reason: data?.message || `Resend returned ${res.status}`,
      };
    }

    return { sent: true, id: data.id };
  } catch {
    return { sent: false, reason: "Network error contacting Resend API." };
  }
}
