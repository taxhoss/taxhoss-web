"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HostedForm4868Draft } from "@/lib/draftStore4868";
import { validateHostedSsnOrItin } from "@/lib/form4868";
import { generateForm4868ReceiptPdf } from "@/lib/form4868Ingest";
import { buildTaxHossInvoiceNumber } from "@/lib/invoiceReceiptPdf";

interface Form4868AuthorizationReceipt {
  authorization_id: string;
  filing_id: string;
  form: "4868";
  consent_version: string;
  consented_at: string;
  ssn_masked: string;
  spouse_ssn_masked: string | null;
  price_usd_scheduled: number;
  amount_charged_usd: number;
  masked_xml_preview: string;
  status_snapshot: {
    filing_id: string;
    mode: "sandbox";
    status: "irs_accepted" | "irs_rejected";
    irs_submission_id: string | null;
    accepted_at: string | null;
    extended_due_date: string | null;
    irs_rejection_errors: Array<{
      rule_number: string;
      message: string;
      remediation: string;
    }>;
    updated_at: string;
    sandbox_notice: string;
  };
}

interface Form4868ReviewAuthProps {
  token: string;
  draft: HostedForm4868Draft;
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

export function Form4868ReviewAuth({
  token,
  draft,
  stripeMode = "disabled",
  checkoutReturn,
}: Form4868ReviewAuthProps) {
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    Math.max(0, Date.parse(draft.expires_at) - Date.now())
  );

  // SSN is entered strictly here inside the hosted TLS boundary
  const [ssn, setSsn] = useState("");
  const [spouseSsn, setSpouseSsn] = useState("");
  const [showSsn, setShowSsn] = useState(false);

  const [accuracyAttested, setAccuracyAttested] = useState(false);
  const [irc7216Consent, setIrc7216Consent] = useState(false);
  const [extensionScopeAck, setExtensionScopeAck] = useState(false);

  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showXml, setShowXml] = useState(false);

  const [receipt, setReceipt] = useState<Form4868AuthorizationReceipt | null>(
    () => {
      if (checkoutReturn?.state === "success") {
        return {
          authorization_id:
            checkoutReturn.sessionId || "stripe_4868_checkout_confirmed",
          filing_id: draft.filing_id,
          form: "4868",
          consent_version: "2026-12-v1",
          consented_at: new Date().toISOString(),
          ssn_masked: "***-**-****",
          spouse_ssn_masked: null,
          price_usd_scheduled: draft.price_usd,
          amount_charged_usd: checkoutReturn.amountPaidUsd ?? draft.price_usd,
          masked_xml_preview: "",
          status_snapshot: {
            filing_id: draft.filing_id,
            mode: "sandbox",
            status: "irs_accepted",
            irs_submission_id: null,
            accepted_at: null,
            extended_due_date: draft.extended_due_date,
            irs_rejection_errors: [],
            updated_at: new Date().toISOString(),
            sandbox_notice:
              "Stripe Checkout completed for Form 4868 ($5 flat). Filing queued for IRS MeF.",
          },
        };
      }
      return null;
    }
  );

  useEffect(() => {
    if (receipt) return;
    const t = setInterval(() => {
      setRemainingMs(Math.max(0, Date.parse(draft.expires_at) - Date.now()));
    }, 1000);
    return () => clearInterval(t);
  }, [draft.expires_at, receipt]);

  const isExpired = !receipt && remainingMs <= 0;
  const ssnCheck = validateHostedSsnOrItin(ssn);
  const needsSpouseSsn = draft.filing_status === "married_filing_jointly";
  const spouseSsnCheck = needsSpouseSsn
    ? validateHostedSsnOrItin(spouseSsn)
    : { valid: true };

  const canAuthorize =
    !isExpired &&
    !isAuthorizing &&
    ssnCheck.valid &&
    spouseSsnCheck.valid &&
    accuracyAttested &&
    irc7216Consent &&
    extensionScopeAck;

  const fullName = [draft.first_name, draft.middle_initial, draft.last_name]
    .filter(Boolean)
    .join(" ");
  const spouseName = [
    draft.spouse_first_name,
    draft.spouse_middle_initial,
    draft.spouse_last_name,
  ]
    .filter(Boolean)
    .join(" ");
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
      const res = await fetch("/api/v1/4868/authorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          ssn: ssn.trim(),
          spouse_ssn: needsSpouseSsn ? spouseSsn.trim() : undefined,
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
      setSsn("");
      setSpouseSsn("");
      setReceipt(data as Form4868AuthorizationReceipt);
    } catch {
      setAuthError("Network error while authorizing Form 4868.");
    } finally {
      setIsAuthorizing(false);
    }
  }

  async function handleDownloadReceiptPdf() {
    if (!receipt) return;
    const bytes = await generateForm4868ReceiptPdf({
      filingId: receipt.filing_id,
      authorizationId: receipt.authorization_id,
      consentedAt: receipt.consented_at,
      taxpayerFullName: fullName,
      ssnMasked: receipt.ssn_masked,
      derivedNameControl: draft.derived_name_control,
      taxYear: draft.tax_year,
      originalDueDate: draft.original_due_date,
      extendedDueDate:
        receipt.status_snapshot.extended_due_date ?? draft.extended_due_date,
      addressLine: fullAddressLine,
      estimatedTotalTaxUsd: draft.estimated_total_tax_usd,
      totalPaymentsUsd: draft.total_payments_usd,
      balanceDueUsd: draft.balance_due_usd,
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
    const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `taxhoss-invoice-${invoiceNum.toLowerCase()}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (isExpired) {
    return (
      <section className="rounded-[14px] border border-line bg-surface p-6 sm:p-8">
        <p className="font-mono text-[12px] text-amber-800">
          30-Minute TTL Expired
        </p>
        <h2 className="mt-2 text-[22px] font-semibold tracking-[-0.025em] text-ink">
          This hosted Form 4868 link has expired
        </h2>
        <p className="mt-2.5 text-[14.5px] leading-[1.6] text-muted">
          Unpaid hosted review links expire automatically after 30 minutes per
          IRS Pub. 4557. Zero SSN or payment information was stored.
        </p>
        <div className="mt-6">
          <Link
            href="/4868"
            className="inline-flex items-center gap-2 rounded-[10px] bg-ink px-4 py-2.5 text-[14px] font-medium text-canvas transition hover:bg-ink/90"
          >
            Start a fresh Form 4868 upload &rarr;
          </Link>
        </div>
      </section>
    );
  }

  if (receipt) {
    const isAccepted = receipt.status_snapshot.status === "irs_accepted";
    return (
      <div className="space-y-6">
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
                ? "SANDBOX · SIMULATED IRS ACCEPTED (FORM 4868)"
                : "SANDBOX · SIMULATED IRS REJECTED (FORM 4868)"}
            </span>
            <span className="font-mono text-[12px] text-muted">
              SSN Masked: {receipt.ssn_masked}
            </span>
          </div>

          <h2 className="mt-4 text-[22px] font-semibold tracking-[-0.025em] text-ink">
            {isAccepted
              ? `Form 4868 authorized for ${fullName}`
              : `Simulated IRS MeF rejection for ${fullName}`}
          </h2>
          <p className="mt-2 text-[14.5px] leading-[1.6] text-muted">
            {receipt.status_snapshot.sandbox_notice}
          </p>

          {!isAccepted &&
            receipt.status_snapshot.irs_rejection_errors.length > 0 && (
              <div className="mt-5 rounded-[12px] border border-red-200 bg-canvas p-4">
                {receipt.status_snapshot.irs_rejection_errors.map((err) => (
                  <div key={err.rule_number} className="space-y-1.5">
                    <p className="font-mono text-[13px] font-semibold text-red-900">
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
                    href="/4868"
                    className="inline-flex items-center gap-2 rounded-[9px] bg-ink px-4 py-2 text-[13px] font-medium text-canvas"
                  >
                    Correct &amp; Re-Validate Form 4868 &rarr;
                  </Link>
                </div>
              </div>
            )}

          <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-line pt-5 text-[13px] sm:grid-cols-2">
            <div>
              <dt className="text-muted">Opaque Filing ID</dt>
              <dd className="mt-0.5 font-mono font-medium text-ink">
                {receipt.filing_id}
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
              <dt className="text-muted">Authorization Receipt ID</dt>
              <dd className="mt-0.5 font-mono text-ink">
                {receipt.authorization_id}
              </dd>
            </div>
            <div>
              <dt className="text-muted">IRC §7216 Consent Timestamp</dt>
              <dd className="mt-0.5 font-mono text-[12px] text-ink">
                {receipt.consented_at}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleDownloadReceiptPdf()}
              className="rounded-[10px] bg-ink px-4 py-2.5 text-[13.5px] font-medium text-canvas transition hover:bg-ink/90"
            >
              Download Invoice &amp; Filing Receipt PDF
            </button>
            {receipt.masked_xml_preview && (
              <button
                type="button"
                onClick={() => setShowXml((prev) => !prev)}
                className="font-mono text-[12px] text-muted underline decoration-line underline-offset-4 hover:text-ink"
              >
                {showXml ? "Hide Masked XML" : "Inspect Masked Form 4868 XML"}
              </button>
            )}
          </div>

          {showXml && receipt.masked_xml_preview && (
            <pre className="mt-4 overflow-x-auto rounded-[10px] border border-line bg-canvas p-4 font-mono text-[11.5px] leading-[1.55] text-ink">
              <code>{receipt.masked_xml_preview}</code>
            </pre>
          )}
        </section>

        <Link
          href="/4868"
          className="inline-block text-[13px] text-muted underline decoration-line underline-offset-4 hover:text-ink"
        >
          &larr; Start another Form 4868 upload
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {checkoutReturn?.state === "canceled" && (
        <div
          role="status"
          className="rounded-[11px] border border-amber-300 bg-amber-50/80 px-4 py-3 text-[13px] text-amber-950"
        >
          Stripe Checkout was canceled—no charge was made. Your Form 4868 draft
          is still active below.
        </div>
      )}

      {/* TTL Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[11px] border border-line bg-surface px-4 py-3 text-[12.5px]">
        <span className="font-mono text-muted">
          Form 4868 &middot; ID:{" "}
          <strong className="font-medium text-ink">{draft.filing_id}</strong>
        </span>
        <span className="font-mono text-accent">
          Link expires in {formatRemaining(remainingMs)}
        </span>
      </div>

      {/* Form 4868 Summary */}
      <section className="overflow-hidden rounded-[14px] border border-line bg-canvas">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-5 py-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-muted">
              IRS Form 4868 Summary Preview
            </p>
            <h2 className="mt-0.5 text-[16px] font-semibold tracking-[-0.02em] text-ink">
              Individual / Single-Member LLC Automatic Extension
            </h2>
          </div>
          <Link
            href="/4868"
            className="text-[12.5px] font-medium text-muted underline decoration-line underline-offset-4 hover:text-ink"
          >
            Edit fields
          </Link>
        </div>

        <div className="divide-y divide-line px-5 text-[14px]">
          <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2">
            <div>
              <p className="text-[11.5px] font-medium text-muted">
                Primary Taxpayer Name
              </p>
              <p className="mt-1 font-medium text-ink">{fullName}</p>
              {spouseName && (
                <p className="mt-1 text-[13px] text-muted">
                  Spouse (MFJ): {spouseName}
                </p>
              )}
            </div>
            <div>
              <p className="text-[11.5px] font-medium text-muted">
                4-Character Individual Name Control
              </p>
              <p className="mt-1 font-mono text-[16px] font-semibold tracking-[0.06em] text-accent">
                {draft.derived_name_control}
              </p>
              <p className="mt-0.5 text-[12px] text-muted">
                {draft.name_control_rule}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2">
            <div>
              <p className="text-[11.5px] font-medium text-muted">
                Home Mailing Address
              </p>
              <p className="mt-1 text-ink">{fullAddressLine}</p>
            </div>
            <div>
              <p className="text-[11.5px] font-medium text-muted">
                Tax Year {draft.tax_year} Due Dates (IRC &sect;7503)
              </p>
              <p className="mt-1 font-mono text-ink">
                {draft.original_due_date} &rarr;{" "}
                <strong className="text-accent">{draft.extended_due_date}</strong>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2">
            <div>
              <p className="text-[11.5px] font-medium text-muted">
                Part II Lines 4–6
              </p>
              <p className="mt-1 font-mono text-[13px] text-ink">
                Line 4 Est. Tax: ${draft.estimated_total_tax_usd.toLocaleString("en-US")}{" "}
                &middot; Line 5 Paid: ${draft.total_payments_usd.toLocaleString("en-US")}{" "}
                &middot; Line 6 Bal: ${draft.balance_due_usd.toLocaleString("en-US")}
              </p>
            </div>
            <div>
              <p className="text-[11.5px] font-medium text-muted">
                Confirmation Receipt Email
              </p>
              <p className="mt-1 font-mono text-[13.5px] text-ink">
                {draft.receipt_email}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Isolated Hosted TLS SSN Input + IRC §7216 Consent */}
      <section className="rounded-[14px] border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-4">
          <div>
            <p className="font-mono text-[11.5px] text-accent">
              IRS Pub. 4557 Hosted TLS Boundary
            </p>
            <h2 className="mt-1 text-[16px] font-semibold tracking-[-0.02em] text-ink">
              Enter SSN Securely &amp; Grant IRC &sect;7216 Consent
            </h2>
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
                ? "Apple Pay / Stripe · No subscription"
                : stripeMode === "test"
                  ? "Stripe Test Mode · No real charge"
                  : "$0.00 charged in Sandbox Mode"}
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="auth4868-ssn"
                  className="block text-[12.5px] font-medium text-ink"
                >
                  Primary Taxpayer SSN or ITIN
                </label>
                <button
                  type="button"
                  onClick={() => setShowSsn((p) => !p)}
                  className="font-mono text-[11px] text-accent hover:underline"
                >
                  {showSsn ? "Hide" : "Show"}
                </button>
              </div>
              <input
                id="auth4868-ssn"
                type={showSsn ? "text" : "password"}
                inputMode="numeric"
                autoComplete="off"
                value={ssn}
                onChange={(e) => {
                  setAuthError(null);
                  setSsn(e.target.value);
                }}
                placeholder="XXX-XX-XXXX (use 123-45-6789 in sandbox)"
                className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 font-mono text-[14px] text-ink focus:border-ink focus:outline-none"
              />
              {ssn.trim().length > 0 && !ssnCheck.valid && (
                <p className="mt-1 text-[12px] text-red-700">
                  {ssnCheck.message}
                </p>
              )}
            </div>

            {needsSpouseSsn && (
              <div>
                <label
                  htmlFor="auth4868-sp-ssn"
                  className="block text-[12.5px] font-medium text-ink"
                >
                  Spouse SSN or ITIN (MFJ)
                </label>
                <input
                  id="auth4868-sp-ssn"
                  type={showSsn ? "text" : "password"}
                  inputMode="numeric"
                  autoComplete="off"
                  value={spouseSsn}
                  onChange={(e) => {
                    setAuthError(null);
                    setSpouseSsn(e.target.value);
                  }}
                  placeholder="XXX-XX-XXXX"
                  className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 font-mono text-[14px] text-ink focus:border-ink focus:outline-none"
                />
              </div>
            )}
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
                I have verified my legal name, SSN/ITIN, Name Control (
                {draft.derived_name_control}), and Part II figures above.
                TaxHoss.com is a self-file transmission utility, not a paid tax
                preparer.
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
                I authorize TaxHoss.com to electronically format and transmit my
                Form 4868 to the IRS via MeF and send acknowledgement updates to{" "}
                <code className="font-mono text-[12.5px]">
                  {draft.receipt_email}
                </code>
                . My SSN and tax data are never shared with AI chat providers or
                used to train AI models.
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
                  Time to File, Not Time to Pay:
                </strong>{" "}
                I understand Form 4868 extends my filing deadline to{" "}
                {draft.extended_due_date ?? "October 15"}, not my payment
                deadline, and any tax owed must be paid directly via IRS Direct
                Pay or EFTPS.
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
                ? "Next step: Stripe / Apple Pay ($5.00 flat)."
                : "Sandbox Preview: SSN validated in memory, zero fee charged."}
            </p>
            <button
              type="button"
              onClick={() => void handleAuthorize()}
              disabled={!canAuthorize}
              className="inline-flex items-center gap-2 rounded-[10px] bg-ink px-5 py-3 text-[14px] font-medium text-canvas shadow-[0_1px_2px_rgba(17,17,17,0.12)] transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isAuthorizing
                ? "Authorizing..."
                : stripeMode === "live"
                  ? `Authorize & Pay $${draft.price_usd}.00 (Stripe / Apple Pay)`
                  : stripeMode === "test"
                    ? `Authorize & Open Stripe Test Checkout ($${draft.price_usd}.00)`
                    : "Authorize Sandbox Form 4868 ($0.00 Preview)"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
