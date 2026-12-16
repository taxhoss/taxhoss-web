"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { HostedForm7004Draft } from "@/lib/draftStore";
import { generateSandboxReceiptPdf } from "@/lib/form7004Ingest";
import { buildTaxHossInvoiceNumber } from "@/lib/invoiceReceiptPdf";
import { generateForm7004MefXml } from "@/lib/mef7004Xml";

interface AuthorizationReceipt {
  authorization_id: string;
  filing_id: string;
  mode: "sandbox";
  irs_mef_transmission_active: false;
  consent_version: string;
  consented_at: string;
  signer_name: string;
  price_usd_scheduled: number;
  amount_charged_usd: number;
  ein_masked: string;
  status_snapshot: {
    filing_id: string;
    mode: "sandbox";
    status: "irs_accepted" | "irs_rejected";
    irs_submission_id: string | null;
    accepted_at: string | null;
    extended_due_date: string | null;
    confirmation_pdf_url: string | null;
    irs_rejection_errors: Array<{
      rule_number: string;
      message: string;
      remediation: string;
    }>;
    updated_at: string;
    sandbox_notice: string;
  };
}

interface Form7004ReviewAuthProps {
  token: string;
  draft: HostedForm7004Draft;
  stripeMode?: "disabled" | "test" | "live";
  checkoutReturn?: {
    state: "success" | "canceled";
    sessionId?: string;
    paymentStatus?: string;
    amountPaidUsd?: number;
  };
}

function formatRemaining(ms: number): string {
  if (ms <= 0) return "00:00";
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function maskEinClient(ein: string): string {
  const digits = ein.replace(/\D/g, "");
  if (digits.length !== 9) return "XX-XXXXXXX";
  return `**-***${digits.slice(-4)}`;
}

const SOURCE_LABELS: Record<HostedForm7004Draft["source_channel"], string> = {
  pdf_acroform: "Imported from PDF (AcroForm)",
  pdf_text: "Imported from Flattened PDF",
  json: "Imported from JSON",
  manual: "Direct Web Entry",
  api: "REST API Draft Handoff",
  mcp: "AI Agent MCP Draft Handoff",
};

export function Form7004ReviewAuth({
  token,
  draft,
  stripeMode = "disabled",
  checkoutReturn,
}: Form7004ReviewAuthProps) {
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    Math.max(0, Date.parse(draft.expires_at) - Date.now())
  );
  const [showFullEin, setShowFullEin] = useState(false);

  const [signerName, setSignerName] = useState("");
  const [accuracyAttested, setAccuracyAttested] = useState(false);
  const [irc7216Consent, setIrc7216Consent] = useState(false);
  const [extensionScopeAck, setExtensionScopeAck] = useState(false);

  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<AuthorizationReceipt | null>(() => {
    if (checkoutReturn?.state === "success") {
      return {
        authorization_id: checkoutReturn.sessionId || "stripe_checkout_confirmed",
        filing_id: draft.filing_id,
        mode: "sandbox",
        irs_mef_transmission_active: false,
        consent_version: "2026-12-v1",
        consented_at: new Date().toISOString(),
        signer_name: "Authorized Representative (Verified via Stripe Checkout)",
        price_usd_scheduled: draft.price_usd,
        amount_charged_usd: checkoutReturn.amountPaidUsd ?? draft.price_usd,
        ein_masked: maskEinClient(draft.ein),
        status_snapshot: {
          filing_id: draft.filing_id,
          mode: "sandbox",
          status: "irs_accepted",
          irs_submission_id: null,
          accepted_at: null,
          extended_due_date: draft.extended_due_date,
          confirmation_pdf_url: null,
          irs_rejection_errors: [],
          updated_at: new Date().toISOString(),
          sandbox_notice:
            stripeMode === "live"
              ? "Payment received via Stripe. Your Form 7004 filing is queued for IRS MeF transmission, and your official IRS Accepted PDF will be emailed to your receipt address."
              : "Stripe Test Checkout completed! Filing transitioned to paid_queued (Test Mode). Zero live IRS transmission occurred.",
        },
      };
    }
    return null;
  });
  const [showRawStatus, setShowRawStatus] = useState(false);
  const [showMefXml, setShowMefXml] = useState(false);
  const [xmlTab, setXmlTab] = useState<"submission" | "manifest">("submission");
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);
  const [copiedStatusUrl, setCopiedStatusUrl] = useState(false);

  const mefPackage = useMemo(() => {
    return generateForm7004MefXml(
      {
        entity_name: draft.entity_name,
        ein: draft.ein,
        name_control: draft.derived_name_control,
        form_code: draft.form_code,
        tax_year: draft.tax_year,
        is_fiscal_year: draft.is_fiscal_year,
        tax_year_start: draft.tax_year_start,
        tax_year_end: draft.tax_year_end,
        address: draft.address,
        tentative_tax_usd: draft.tentative_tax_usd,
        payments_and_credits_usd: draft.payments_and_credits_usd,
      },
      {
        sequenceHint: draft.filing_id.replace(/[^a-z0-9]/gi, "").slice(-7),
        timestampIso: draft.created_at,
      }
    );
  }, [draft]);

  useEffect(() => {
    if (receipt) return;
    const timer = setInterval(() => {
      setRemainingMs(Math.max(0, Date.parse(draft.expires_at) - Date.now()));
    }, 1000);
    return () => clearInterval(timer);
  }, [draft.expires_at, receipt]);

  const isExpired = !receipt && remainingMs <= 0;
  const canAuthorize =
    !isExpired &&
    !isAuthorizing &&
    signerName.trim().length >= 2 &&
    accuracyAttested &&
    irc7216Consent &&
    extensionScopeAck;

  const fullAddressLine = [
    draft.address.street,
    draft.address.street2,
    `${draft.address.city}, ${draft.address.state} ${draft.address.zip}`,
  ]
    .filter(Boolean)
    .join(", ");

  async function handleAuthorize() {
    setAuthError(null);
    if (!canAuthorize) return;

    setIsAuthorizing(true);
    try {
      const res = await fetch("/api/v1/7004/authorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          signer_name: signerName.trim(),
          accuracy_attested: accuracyAttested,
          irc_7216_consent: irc7216Consent,
          extension_scope_acknowledged: extensionScopeAck,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setAuthError(
          data?.message || "Authorization could not be completed. Please retry."
        );
        return;
      }
      if (data.requires_payment && typeof data.checkout_url === "string") {
        window.location.href = data.checkout_url;
        return;
      }
      setReceipt(data as AuthorizationReceipt);
    } catch {
      setAuthError("Network error while recording authorization. Please retry.");
    } finally {
      setIsAuthorizing(false);
    }
  }

  async function handleDownloadReceiptPdf() {
    if (!receipt) return;
    const bytes = await generateSandboxReceiptPdf({
      filingId: receipt.filing_id,
      authorizationId: receipt.authorization_id,
      consentedAt: receipt.consented_at,
      signerName: receipt.signer_name,
      entityName: draft.entity_name,
      einMasked: receipt.ein_masked,
      derivedNameControl: draft.derived_name_control,
      formCode: draft.form_code,
      formLabel: draft.form_label,
      taxYear: draft.tax_year,
      originalDueDate: draft.original_due_date,
      extendedDueDate:
        receipt.status_snapshot.extended_due_date ?? draft.extended_due_date,
      addressLine: fullAddressLine,
      receiptEmail: draft.receipt_email,
      irsSubmissionId: receipt.status_snapshot.irs_submission_id,
      status: receipt.status_snapshot.status,
      unitPriceUsd: draft.price_usd,
      amountPaidUsd: receipt.amount_charged_usd,
      paymentMode:
        checkoutReturn?.state === "success"
          ? stripeMode === "live"
            ? "production"
            : "stripe_test"
          : "sandbox_preview",
      paymentReference: checkoutReturn?.sessionId ?? receipt.authorization_id,
    });
    const invoiceNum = buildTaxHossInvoiceNumber(
      receipt.filing_id,
      draft.tax_year
    );
    const copy = new Uint8Array(bytes);
    const blob = new Blob([copy], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `taxhoss-invoice-${invoiceNum.toLowerCase()}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleDownloadMefZip() {
    setIsDownloadingZip(true);
    try {
      const res = await fetch("/api/v1/7004/xml?format=zip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity_name: draft.entity_name,
          ein: draft.ein,
          name_control: draft.derived_name_control,
          form_code: draft.form_code,
          tax_year: draft.tax_year,
          is_fiscal_year: draft.is_fiscal_year,
          tax_year_start: draft.tax_year_start,
          tax_year_end: draft.tax_year_end,
          address: draft.address,
          tentative_tax_usd: draft.tentative_tax_usd,
          payments_and_credits_usd: draft.payments_and_credits_usd,
        }),
      });
      if (!res.ok) return;
      const blob = await res.blob();
      const subId = res.headers.get("X-IRS-Submission-Id") || draft.filing_id;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${subId}.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsDownloadingZip(false);
    }
  }

  async function handleCopyStatusUrl() {
    if (!receipt) return;
    const url = `https://www.taxhoss.com/api/v1/7004/status/${receipt.filing_id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedStatusUrl(true);
      setTimeout(() => setCopiedStatusUrl(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  if (isExpired) {
    return (
      <section className="rounded-[14px] border border-line bg-surface p-6 sm:p-8">
        <p className="font-mono text-[12px] text-amber-800">
          30-Minute TTL Expired
        </p>
        <h2 className="mt-2 text-[22px] font-semibold tracking-[-0.025em] text-ink">
          This hosted Form 7004 review link has expired
        </h2>
        <p className="mt-2.5 text-[14.5px] leading-[1.6] text-muted">
          To minimize taxpayer data exposure in accordance with IRS Pub. 4557,
          unpaid review links expire automatically after 30 minutes. Zero PII
          was retained and no fee was charged.
        </p>
        <div className="mt-6">
          <Link
            href="/7004"
            className="inline-flex items-center gap-2 rounded-[10px] bg-ink px-4 py-2.5 text-[14px] font-medium text-canvas transition hover:bg-ink/90"
          >
            Upload or prepare a fresh Form 7004 &rarr;
          </Link>
        </div>
      </section>
    );
  }

  if (receipt) {
    const isAccepted = receipt.status_snapshot.status === "irs_accepted";
    return (
      <div className="space-y-6">
        {/* Step Progress: Step 3 Active */}
        <ol className="grid grid-cols-3 gap-2 rounded-[12px] border border-line bg-surface p-2 text-[12.5px]">
          <li className="flex items-center gap-2 rounded-[8px] px-3 py-2 text-muted">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 font-mono text-[11px] text-accent">
              ✓
            </span>
            <span className="truncate">Ingest &amp; Validate</span>
          </li>
          <li className="flex items-center gap-2 rounded-[8px] px-3 py-2 text-muted">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 font-mono text-[11px] text-accent">
              ✓
            </span>
            <span className="truncate">Review &amp; IRC §7216</span>
          </li>
          <li className="flex items-center gap-2 rounded-[8px] bg-canvas px-3 py-2 font-medium text-ink shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent font-mono text-[11px] text-canvas">
              3
            </span>
            <span className="truncate">IRS Confirmation</span>
          </li>
        </ol>

        {/* Outcome Card */}
        <section
          className={`rounded-[14px] border p-6 sm:p-7 ${
            isAccepted
              ? "border-accent/30 bg-surface"
              : "border-red-200 bg-red-50/50"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[12px] font-medium ${
                isAccepted
                  ? "bg-accent/10 text-accent"
                  : "bg-red-100 text-red-800"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isAccepted ? "bg-accent" : "bg-red-600"
                }`}
              />
              {isAccepted
                ? "SANDBOX · SIMULATED IRS ACCEPTED"
                : "SANDBOX · SIMULATED IRS REJECTED"}
            </span>
            <span className="font-mono text-[12px] text-muted">
              Amount charged: $0.00 (Sandbox)
            </span>
          </div>

          <h2 className="mt-4 text-[22px] font-semibold tracking-[-0.025em] text-ink">
            {isAccepted
              ? `Form 7004 authorized for ${draft.entity_name}`
              : `Simulated IRS MeF rejection for ${draft.entity_name}`}
          </h2>
          <p className="mt-2 text-[14.5px] leading-[1.6] text-muted">
            {receipt.status_snapshot.sandbox_notice}
          </p>

          {/* Rejection Remediation Block */}
          {!isAccepted &&
            receipt.status_snapshot.irs_rejection_errors.length > 0 && (
              <div className="mt-5 rounded-[12px] border border-red-200 bg-canvas p-4">
                <p className="font-mono text-[11.5px] font-semibold text-red-800">
                  IRS MeF Rejection &amp; Remediation
                </p>
                {receipt.status_snapshot.irs_rejection_errors.map((err) => (
                  <div key={err.rule_number} className="mt-2.5 space-y-1.5">
                    <p className="font-mono text-[13px] font-semibold text-ink">
                      {err.rule_number}
                    </p>
                    <p className="text-[13.5px] text-muted">{err.message}</p>
                    <p className="text-[13.5px] font-medium text-ink">
                      How to fix: {err.remediation}
                    </p>
                  </div>
                ))}
                <div className="mt-4">
                  <Link
                    href="/7004"
                    className="inline-flex items-center gap-2 rounded-[9px] bg-ink px-4 py-2 text-[13px] font-medium text-canvas transition hover:bg-ink/90"
                  >
                    Correct &amp; Re-Validate Form 7004 &rarr;
                  </Link>
                </div>
              </div>
            )}

          {/* Metadata Table */}
          <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-line pt-5 text-[13px] sm:grid-cols-2">
            <div>
              <dt className="text-muted">Opaque Filing ID (for AI agents)</dt>
              <dd className="mt-0.5 font-mono font-medium text-ink">
                {receipt.filing_id}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Authorization Receipt ID</dt>
              <dd className="mt-0.5 font-mono font-medium text-ink">
                {receipt.authorization_id}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Simulated IRS Submission ID</dt>
              <dd className="mt-0.5 font-mono text-ink">
                {receipt.status_snapshot.irs_submission_id ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Extended Due Date</dt>
              <dd className="mt-0.5 font-mono font-medium text-accent">
                {receipt.status_snapshot.extended_due_date ??
                  draft.extended_due_date ??
                  "—"}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Authorized By (IRC §7216)</dt>
              <dd className="mt-0.5 text-ink">{receipt.signer_name}</dd>
            </div>
            <div>
              <dt className="text-muted">Consent Timestamp &amp; Version</dt>
              <dd className="mt-0.5 font-mono text-[12px] text-ink">
                {receipt.consented_at} ({receipt.consent_version})
              </dd>
            </div>
          </dl>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleDownloadReceiptPdf()}
              className="inline-flex items-center gap-2 rounded-[10px] bg-ink px-4 py-2.5 text-[13.5px] font-medium text-canvas transition hover:bg-ink/90"
            >
              Download Invoice &amp; Filing Receipt PDF
            </button>
            <button
              type="button"
              onClick={() => void handleCopyStatusUrl()}
              className="rounded-[10px] border border-line bg-canvas px-4 py-2.5 font-mono text-[12.5px] text-ink transition hover:border-ink/40"
            >
              {copiedStatusUrl ? "Copied status_url" : "Copy check_7004_status URL"}
            </button>
            <button
              type="button"
              onClick={() => void handleDownloadMefZip()}
              disabled={isDownloadingZip}
              className="rounded-[10px] border border-line bg-canvas px-4 py-2.5 font-mono text-[12.5px] text-ink transition hover:border-ink/40 disabled:opacity-60"
            >
              {isDownloadingZip ? "Packaging ZIP..." : "Download MeF ATS .zip"}
            </button>
            <button
              type="button"
              onClick={() => setShowMefXml((prev) => !prev)}
              className="font-mono text-[12px] text-muted underline decoration-line underline-offset-4 transition hover:text-ink"
            >
              {showMefXml ? "Hide MeF XML" : "Inspect IRS MeF XML"}
            </button>
            <button
              type="button"
              onClick={() => setShowRawStatus((prev) => !prev)}
              className="font-mono text-[12px] text-muted underline decoration-line underline-offset-4 transition hover:text-ink"
            >
              {showRawStatus ? "Hide agent JSON" : "Inspect check_7004_status JSON"}
            </button>
          </div>

          {showMefXml && mefPackage.ok && (
            <div className="mt-4 rounded-[12px] border border-line bg-canvas p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5 font-mono text-[12px]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setXmlTab("submission")}
                    className={`rounded-[6px] px-2.5 py-1 ${
                      xmlTab === "submission"
                        ? "bg-ink text-canvas"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    xml/submission.xml
                  </button>
                  <button
                    type="button"
                    onClick={() => setXmlTab("manifest")}
                    className={`rounded-[6px] px-2.5 py-1 ${
                      xmlTab === "manifest"
                        ? "bg-ink text-canvas"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    manifest/manifest.xml
                  </button>
                </div>
                <span className="text-accent">
                  {mefPackage.xsd_validation.valid
                    ? `XSD valid · ${mefPackage.xsd_validation.checks_passed} checks passed`
                    : `${mefPackage.xsd_validation.errors.length} XSD errors`}
                </span>
              </div>
              <pre className="mt-3 overflow-x-auto font-mono text-[11.5px] leading-[1.55] text-ink">
                <code>
                  {xmlTab === "submission"
                    ? mefPackage.submission_xml
                    : mefPackage.manifest_xml}
                </code>
              </pre>
            </div>
          )}

          {showRawStatus && (
            <pre className="mt-4 overflow-x-auto rounded-[10px] border border-line bg-canvas p-4 font-mono text-[12px] leading-[1.55] text-ink">
              <code>{JSON.stringify(receipt.status_snapshot, null, 2)}</code>
            </pre>
          )}
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-muted">
          <Link
            href="/7004"
            className="underline decoration-line underline-offset-4 hover:text-ink"
          >
            &larr; Upload another Form 7004 PDF or JSON
          </Link>
          <Link
            href="/#waitlist"
            className="font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            Join early access for live IRS MeF launch &rarr;
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Step Progress: Step 2 Active */}
      <ol className="grid grid-cols-3 gap-2 rounded-[12px] border border-line bg-surface p-2 text-[12.5px]">
        <li className="flex items-center gap-2 rounded-[8px] px-3 py-2 text-muted">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 font-mono text-[11px] text-accent">
            ✓
          </span>
          <span className="truncate">Ingest &amp; Validate</span>
        </li>
        <li className="flex items-center gap-2 rounded-[8px] bg-canvas px-3 py-2 font-medium text-ink shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent font-mono text-[11px] text-canvas">
            2
          </span>
          <span className="truncate">Review &amp; IRC §7216</span>
        </li>
        <li className="flex items-center gap-2 rounded-[8px] px-3 py-2 text-muted">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line font-mono text-[11px]">
            3
          </span>
          <span className="truncate">IRS Confirmation</span>
        </li>
      </ol>

      {/* Stripe Canceled Banner */}
      {checkoutReturn?.state === "canceled" && (
        <div
          role="status"
          className="rounded-[11px] border border-amber-300 bg-amber-50/80 px-4 py-3 text-[13px] text-amber-950"
        >
          Stripe Checkout was canceled—no charge was made. Your Form 7004 draft
          is still open below if you want to resume authorization.
        </div>
      )}

      {/* TTL & Source Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[11px] border border-line bg-surface px-4 py-3 text-[12.5px]">
        <span className="font-mono text-muted">
          {SOURCE_LABELS[draft.source_channel]} &middot; ID:{" "}
          <strong className="font-medium text-ink">{draft.filing_id}</strong>
        </span>
        <span className="font-mono text-accent">
          Link expires in {formatRemaining(remainingMs)}
        </span>
      </div>

      {/* Form 7004 Visual Summary */}
      <section className="overflow-hidden rounded-[14px] border border-line bg-canvas">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-5 py-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-muted">
              IRS Form 7004 Summary Preview
            </p>
            <h2 className="mt-0.5 text-[16px] font-semibold tracking-[-0.02em] text-ink">
              Application for Automatic Extension of Time To File
            </h2>
          </div>
          <Link
            href="/7004"
            className="text-[12.5px] font-medium text-muted underline decoration-line underline-offset-4 transition hover:text-ink"
          >
            Edit fields
          </Link>
        </div>

        <div className="divide-y divide-line px-5 text-[14px]">
          {/* Entity & EIN */}
          <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2">
            <div>
              <p className="text-[11.5px] font-medium text-muted">
                Legal Business Name (IRS CP 575)
              </p>
              <p className="mt-1 font-medium text-ink">{draft.entity_name}</p>
            </div>
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11.5px] font-medium text-muted">
                  Employer Identification Number (EIN)
                </p>
                <button
                  type="button"
                  onClick={() => setShowFullEin((prev) => !prev)}
                  className="font-mono text-[11px] text-accent hover:underline"
                >
                  {showFullEin ? "Mask EIN" : "Show full EIN"}
                </button>
              </div>
              <p className="mt-1 font-mono font-medium text-ink">
                {showFullEin ? draft.ein : maskEinClient(draft.ein)}
              </p>
            </div>
          </div>

          {/* Name Control & Address */}
          <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2">
            <div>
              <p className="text-[11.5px] font-medium text-muted">
                4-Character IRS Business Name Control
              </p>
              <p className="mt-1 font-mono text-[16px] font-semibold tracking-[0.06em] text-accent">
                {draft.derived_name_control}
              </p>
              <p className="mt-0.5 text-[12px] text-muted">
                {draft.name_control_rule}
              </p>
            </div>
            <div>
              <p className="text-[11.5px] font-medium text-muted">
                US Mailing Address (IRS MeF 35/22 verified)
              </p>
              <p className="mt-1 text-ink">{draft.address.street}</p>
              {draft.address.street2 && (
                <p className="text-ink">{draft.address.street2}</p>
              )}
              <p className="text-ink">
                {draft.address.city}, {draft.address.state} {draft.address.zip}
              </p>
            </div>
          </div>

          {/* Part I & Part II Dates */}
          <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-3">
            <div>
              <p className="text-[11.5px] font-medium text-muted">
                Part I Line 1 — Return Code
              </p>
              <p className="mt-1 font-mono font-semibold text-ink">
                Code {draft.form_code}
              </p>
              <p className="mt-0.5 text-[12px] text-muted">
                {draft.form_label}
              </p>
            </div>
            <div>
              <p className="text-[11.5px] font-medium text-muted">
                Part II Line 5a — Tax Period
              </p>
              <p className="mt-1 font-mono text-ink">
                {draft.is_fiscal_year &&
                draft.tax_year_start &&
                draft.tax_year_end
                  ? `${draft.tax_year_start} → ${draft.tax_year_end}`
                  : `Calendar Year ${draft.tax_year}`}
              </p>
              <p className="mt-0.5 text-[12px] text-muted">
                Original due: {draft.original_due_date ?? "—"}
              </p>
            </div>
            <div>
              <p className="text-[11.5px] font-medium text-muted">
                6-Month Extended Due Date
              </p>
              <p className="mt-1 font-mono font-semibold text-accent">
                {draft.extended_due_date ?? "—"}
              </p>
              <p className="mt-0.5 text-[12px] text-muted">
                Federal Form 7004 extension
              </p>
            </div>
          </div>

          {/* Lines 6, 7, 8 & Receipt Email */}
          <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2">
            <div>
              <p className="text-[11.5px] font-medium text-muted">
                Part II Lines 6–8 (Tax &amp; Balance Due)
              </p>
              <p className="mt-1 font-mono text-[13.5px] text-ink">
                Line 6 Tentative: ${draft.tentative_tax_usd.toLocaleString("en-US")}{" "}
                &middot; Line 7 Payments: $
                {draft.payments_and_credits_usd.toLocaleString("en-US")} &middot;{" "}
                <strong className="text-accent">
                  Line 8 Balance Due: ${draft.balance_due_usd}
                </strong>
              </p>
            </div>
            <div>
              <p className="text-[11.5px] font-medium text-muted">
                Official IRS Confirmation Email
              </p>
              <p className="mt-1 font-mono text-[13.5px] text-ink">
                {draft.receipt_email}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Pricing & Statutory Consent / Authorization */}
      <section className="rounded-[14px] border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-4">
          <div>
            <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-ink">
              Taxpayer Review &amp; IRC &sect;7216 Authorization
            </h2>
            <p className="mt-1 text-[13px] text-muted">
              Form 7004 does not require a physical signature or Form 8879-PE,
              but federal rules require explicit human review and IRC &sect;7216
              consent outside AI chat before transmission.
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-[18px] font-semibold text-ink">
              ${draft.price_usd}.00{" "}
              <span className="text-[12px] font-normal text-muted">
                flat at launch
              </span>
            </p>
            <p className="font-mono text-[11.5px] text-accent">
              {stripeMode === "live"
                ? "Apple Pay / Stripe Checkout · No subscription"
                : stripeMode === "test"
                  ? "Stripe Test Mode Checkout · No real card charged"
                  : "$0.00 charged in Sandbox Mode"}
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="auth-signer-name"
              className="block text-[12.5px] font-medium text-ink"
            >
              Full name of authorized business representative (Officer, Partner,
              or Member)
            </label>
            <input
              id="auth-signer-name"
              type="text"
              value={signerName}
              onChange={(e) => {
                setAuthError(null);
                setSignerName(e.target.value);
              }}
              placeholder="e.g., Jordan Alvarez, Managing Member"
              className="mt-1.5 w-full max-w-[440px] rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div className="space-y-3 pt-1 text-[13.5px] leading-[1.55] text-ink">
            <label className="flex cursor-pointer items-start gap-3 rounded-[10px] border border-line bg-canvas p-3.5">
              <input
                type="checkbox"
                checked={accuracyAttested}
                onChange={(e) => setAccuracyAttested(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 rounded border-line accent-accent"
              />
              <span>
                <strong className="font-medium">
                  Accuracy &amp; Self-File Attestation (IRC &sect;7701(a)(36)):
                </strong>{" "}
                I have visually verified the legal business name (CP 575), EIN,
                4-character Name Control ({draft.derived_name_control}), Form
                Code ({draft.form_code}), and tax year above. I understand
                TaxHoss.com is a self-file validation and transmission utility
                and does not provide individualized tax or legal advice.
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-[10px] border border-line bg-canvas p-3.5">
              <input
                type="checkbox"
                checked={irc7216Consent}
                onChange={(e) => setIrc7216Consent(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 rounded border-line accent-accent"
              />
              <span>
                <strong className="font-medium">
                  Explicit IRC &sect;7216 Consent to Transmit:
                </strong>{" "}
                I authorize TaxHoss.com to format, validate, and electronically
                transmit this Form 7004 to the IRS via Modernized e-File (MeF)
                and email the IRS acknowledgement to{" "}
                <code className="font-mono text-[12.5px]">
                  {draft.receipt_email}
                </code>
                . My tax data will never be sold or used to train AI models.
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-[10px] border border-line bg-canvas p-3.5">
              <input
                type="checkbox"
                checked={extensionScopeAck}
                onChange={(e) => setExtensionScopeAck(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 rounded border-line accent-accent"
              />
              <span>
                <strong className="font-medium">
                  Federal Extension Scope ($0 Balance Due):
                </strong>{" "}
                I understand Form 7004 extends the time to file—not the time to
                pay—and any federal or state tax owed must be remitted directly
                to the IRS (via EFTPS or IRS Direct Pay) or my state tax agency.
              </span>
            </label>
          </div>

          {authError && (
            <p role="alert" className="text-[13px] text-red-700">
              {authError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
            <p className="text-[12.5px] text-muted">
              {stripeMode === "live"
                ? "Next step: secure Stripe / Apple Pay checkout ($9.00 flat)."
                : stripeMode === "test"
                  ? "Next step: Stripe Test Mode checkout (use test card 4242...)."
                  : "Sandbox Preview: zero payment collected and nothing sent to the IRS."}
            </p>
            <button
              type="button"
              onClick={() => void handleAuthorize()}
              disabled={!canAuthorize}
              className="inline-flex items-center gap-2 rounded-[10px] bg-ink px-5 py-3 text-[14px] font-medium text-canvas shadow-[0_1px_2px_rgba(17,17,17,0.12)] transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isAuthorizing
                ? stripeMode !== "disabled"
                  ? "Redirecting to Stripe Checkout..."
                  : "Recording authorization..."
                : stripeMode === "live"
                  ? `Authorize & Pay $${draft.price_usd}.00 (Stripe / Apple Pay)`
                  : stripeMode === "test"
                    ? `Authorize & Open Stripe Test Checkout ($${draft.price_usd}.00)`
                    : "Authorize Sandbox Filing ($0.00 Preview)"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
