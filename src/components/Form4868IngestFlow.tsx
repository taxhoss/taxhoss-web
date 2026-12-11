"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { DragEvent, useMemo, useRef, useState } from "react";
import {
  FORM_4868_PRICE_DISPLAY,
  Form4868FilingStatus,
  Form4868SandboxScenario,
  validateForm4868,
} from "@/lib/form4868";
import {
  EMPTY_FORM_4868_FIELDS,
  Form4868IngestionResult,
  Form4868IngestionSource,
  NormalizedForm4868Fields,
  SAMPLE_FORM_4868_JSON,
  generateSampleForm4868Pdf,
  parseForm4868Json,
  parseForm4868Pdf,
  toForm4868ValidationInput,
} from "@/lib/form4868Ingest";

import { McpDirectHandoffPanel } from "@/components/McpDirectHandoffPanel";

type IntakeTab = "pdf" | "json" | "manual" | "mcp";

const AI_4868_PROMPT = `Prepare my IRS Form 4868 individual / Single-Member LLC tax extension data as a single JSON object compatible with TaxHoss.com.
CRITICAL PRIVACY RULE: Do NOT ask for or include my Social Security Number (SSN) or ITIN in this JSON—I will enter my SSN directly on TaxHoss.com's encrypted hosted review page.
Include only: filing_status ("single_or_hoh" or "married_filing_jointly"), first_name, middle_initial, last_name (matching Social Security card), spouse_first_name/spouse_last_name (if MFJ), is_single_member_llc (true/false), tax_year (2026), address ({ street, street2, city, state, zip }), estimated_total_tax_usd, total_payments_usd, is_out_of_country (false), and receipt_email.`;

export function Form4868IngestFlow() {
  const router = useRouter();
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<IntakeTab>("pdf");
  const [fields, setFields] = useState<NormalizedForm4868Fields>({
    ...EMPTY_FORM_4868_FIELDS,
    address: { ...EMPTY_FORM_4868_FIELDS.address },
  });
  const [sourceChannel, setSourceChannel] =
    useState<Form4868IngestionSource>("manual");
  const [ingestion, setIngestion] = useState<Form4868IngestionResult | null>(
    null
  );
  const [jsonInput, setJsonInput] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const [sandboxScenario, setSandboxScenario] =
    useState<Form4868SandboxScenario>("accepted");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const hasAnyInput = Boolean(
    fields.first_name.trim() ||
      fields.last_name.trim() ||
      fields.address.street.trim() ||
      ingestion
  );

  const validation = useMemo(
    () => validateForm4868(toForm4868ValidationInput(fields)),
    [fields]
  );

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    fields.receipt_email.trim()
  );

  function applyResult(res: Form4868IngestionResult) {
    setIngestion(res);
    if (!res.ok) {
      setParseError(res.error ?? "Could not parse uploaded Form 4868 file.");
      return;
    }
    setParseError(null);
    setSubmitError(null);
    setFields(res.fields);
    setSourceChannel(res.source);
  }

  async function handlePdfFile(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      setParseError("PDF exceeds 5 MB limit.");
      return;
    }
    setIsParsing(true);
    setParseError(null);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const res = await parseForm4868Pdf(bytes, file.name);
      applyResult(res);
    } catch {
      setParseError("Unable to read PDF file.");
    } finally {
      setIsParsing(false);
    }
  }

  async function handleJsonFile(file: File) {
    setIsParsing(true);
    setParseError(null);
    try {
      const text = await file.text();
      setJsonInput(text);
      applyResult(parseForm4868Json(text, file.name));
    } catch {
      setParseError("Could not read JSON file.");
    } finally {
      setIsParsing(false);
    }
  }

  async function handleTestSamplePdf() {
    setIsParsing(true);
    setParseError(null);
    try {
      const bytes = await generateSampleForm4868Pdf();
      const res = await parseForm4868Pdf(bytes, "sample-form-4868.pdf");
      applyResult(res);
    } finally {
      setIsParsing(false);
    }
  }

  async function handleDownloadSamplePdf() {
    const bytes = await generateSampleForm4868Pdf();
    const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample-form-4868.pdf";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleLoadSampleJson() {
    const pretty = JSON.stringify(SAMPLE_FORM_4868_JSON, null, 2);
    setJsonInput(pretty);
    applyResult(parseForm4868Json(pretty, "sample-form-4868.json"));
  }

  async function handleCopyPrompt() {
    try {
      await navigator.clipboard.writeText(AI_4868_PROMPT);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      // Ignore
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (file.name.toLowerCase().endsWith(".json") || file.type === "application/json") {
      setActiveTab("json");
      void handleJsonFile(file);
    } else {
      setActiveTab("pdf");
      void handlePdfFile(file);
    }
  }

  function updateField<K extends keyof NormalizedForm4868Fields>(
    key: K,
    value: NormalizedForm4868Fields[K]
  ) {
    setSubmitError(null);
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  function updateAddress<K extends keyof NormalizedForm4868Fields["address"]>(
    key: K,
    value: NormalizedForm4868Fields["address"][K]
  ) {
    setSubmitError(null);
    setFields((prev) => ({
      ...prev,
      address: { ...prev.address, [key]: value },
    }));
  }

  async function handlePrepareReview() {
    setSubmitError(null);
    if (!validation.valid) {
      setSubmitError("Fix the Form 4868 validation errors below before continuing.");
      return;
    }
    if (!emailValid) {
      setSubmitError("Enter a valid confirmation email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/v1/4868/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...toForm4868ValidationInput(fields),
          receipt_email: fields.receipt_email.trim().toLowerCase(),
          sandbox_scenario: sandboxScenario,
          source_channel: sourceChannel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg =
          Array.isArray(data?.errors) && data.errors[0]?.message
            ? data.errors[0].message
            : data?.message || "Could not prepare Form 4868 review link.";
        setSubmitError(msg);
        return;
      }
      if (typeof data?.review_path === "string") {
        router.push(data.review_path);
      }
    } catch {
      setSubmitError("Network error preparing review link.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Step Progress */}
      <ol className="grid grid-cols-3 gap-2 rounded-[12px] border border-line bg-surface p-2 text-[12.5px]">
        <li className="flex items-center gap-2 rounded-[8px] bg-canvas px-3 py-2 font-medium text-ink shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent font-mono text-[11px] text-canvas">
            1
          </span>
          <span className="truncate">Ingest (Zero SSN)</span>
        </li>
        <li className="flex items-center gap-2 rounded-[8px] px-3 py-2 text-muted">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line font-mono text-[11px]">
            2
          </span>
          <span className="truncate">Hosted SSN &amp; §7216</span>
        </li>
        <li className="flex items-center gap-2 rounded-[8px] px-3 py-2 text-muted">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line font-mono text-[11px]">
            3
          </span>
          <span className="truncate">IRS Confirmation</span>
        </li>
      </ol>

      {/* Intake Card */}
      <section className="overflow-hidden rounded-[14px] border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-canvas px-5 py-3.5">
          <div className="inline-flex flex-wrap rounded-[10px] border border-line bg-surface p-1 text-[13px]">
            {(
              [
                { id: "pdf", label: "Upload PDF" },
                { id: "json", label: "Import JSON" },
                { id: "manual", label: "Manual Entry" },
                { id: "mcp", label: "Direct via MCP" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-[7px] px-3.5 py-1.5 font-medium transition ${
                  activeTab === tab.id
                    ? "bg-ink text-canvas"
                    : "text-muted hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="font-mono text-[11.5px] text-accent">
            SSN never collected in Step 1 &middot; isolated to Step 2 TLS review
          </span>
        </div>

        <div className="p-5 sm:p-6">
          {activeTab === "pdf" && (
            <div>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => pdfInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    pdfInputRef.current?.click();
                  }
                }}
                className={`cursor-pointer rounded-[12px] border border-dashed px-6 py-9 text-center transition ${
                  isDragging
                    ? "border-accent bg-accent/5"
                    : "border-ink/20 bg-canvas hover:border-ink/40"
                }`}
              >
                <input
                  ref={pdfInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handlePdfFile(f);
                    e.target.value = "";
                  }}
                />
                <p className="font-mono text-[12px] text-accent">
                  Client-Side Form 4868 PDF Extraction &middot; Auto-Strips SSN
                </p>
                <p className="mt-2 text-[15px] font-medium text-ink">
                  {isParsing
                    ? "Extracting Form 4868 fields locally..."
                    : "Drop your IRS Form 4868 PDF here, or click to browse"}
                </p>
                <p className="mt-1.5 text-[13px] text-muted">
                  For Form 1040 individuals, Schedule C sole proprietors, and
                  domestic Single-Member LLCs.
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 text-[12.5px]">
                <button
                  type="button"
                  onClick={() => void handleTestSamplePdf()}
                  disabled={isParsing}
                  className="rounded-[9px] border border-line bg-canvas px-3 py-1.5 font-medium text-ink transition hover:border-ink/40"
                >
                  Test with sample Form 4868 PDF
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownloadSamplePdf()}
                  className="rounded-[9px] border border-line bg-canvas px-3 py-1.5 text-muted transition hover:border-ink/30 hover:text-ink"
                >
                  Download sample PDF
                </button>
              </div>
            </div>
          )}

          {activeTab === "json" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13.5px] text-muted">
                  Paste Form 4868 JSON from ChatGPT, Claude, or Gemini (never
                  include an SSN in AI chat—any SSN key is stripped
                  automatically).
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={jsonInputRef}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleJsonFile(f);
                      e.target.value = "";
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => jsonInputRef.current?.click()}
                    className="rounded-[9px] border border-line bg-canvas px-3 py-1.5 text-[12.5px] font-medium text-ink transition hover:border-ink/40"
                  >
                    Upload .json file
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadSampleJson}
                    className="rounded-[9px] border border-line bg-canvas px-3 py-1.5 text-[12.5px] text-muted transition hover:border-ink/30 hover:text-ink"
                  >
                    Load sample JSON
                  </button>
                </div>
              </div>

              <textarea
                rows={8}
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder={`{\n  "first_name": "Maya",\n  "last_name": "O'Connor",\n  "is_single_member_llc": true,\n  "tax_year": 2026,\n  "address": { "street": "742 Evergreen Ter", "city": "Portland", "state": "OR", "zip": "97205" },\n  "estimated_total_tax_usd": 14200,\n  "total_payments_usd": 14200,\n  "receipt_email": "maya@oconnorstudio.example"\n}`}
                className="w-full rounded-[10px] border border-line bg-canvas p-3.5 font-mono text-[12.5px] leading-[1.55] text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    applyResult(parseForm4868Json(jsonInput, "pasted-4868.json"))
                  }
                  className="rounded-[10px] bg-ink px-4 py-2 text-[13.5px] font-medium text-canvas transition hover:bg-ink/90"
                >
                  Parse &amp; Populate Fields
                </button>
                <button
                  type="button"
                  onClick={() => setShowPrompt((prev) => !prev)}
                  className="font-mono text-[12px] text-muted underline decoration-line underline-offset-4 transition hover:text-ink"
                >
                  {showPrompt
                    ? "Hide AI prompt"
                    : "Copy SSN-safe prompt for ChatGPT / Claude / Gemini"}
                </button>
              </div>

              {showPrompt && (
                <div className="rounded-[10px] border border-line bg-canvas p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11.5px] text-accent">
                      SSN-Safe Form 4868 Export Prompt
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyPrompt()}
                      className="rounded-[7px] border border-line px-2.5 py-1 font-mono text-[11.5px] text-ink transition hover:border-ink/40"
                    >
                      {copiedPrompt ? "Copied" : "Copy prompt"}
                    </button>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap font-mono text-[12px] leading-[1.6] text-muted">
                    {AI_4868_PROMPT}
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === "manual" && (
            <div className="flex flex-wrap items-center justify-between gap-3 text-[13.5px] text-muted">
              <p>
                Enter your Form 4868 individual or Single-Member LLC details
                below (without SSN—you will enter your SSN on Step 2).
              </p>
              <button
                type="button"
                onClick={handleLoadSampleJson}
                className="rounded-[9px] border border-line bg-canvas px-3 py-1.5 text-[12.5px] font-medium text-ink transition hover:border-ink/40"
              >
                Fill example taxpayer
              </button>
            </div>
          )}

          {activeTab === "mcp" && <McpDirectHandoffPanel form="4868" />}

          {parseError && (
            <div
              role="alert"
              className="mt-4 rounded-[10px] border border-red-200 bg-red-50/70 px-4 py-3 text-[13px] text-red-900"
            >
              {parseError}
            </div>
          )}

          {ingestion && ingestion.ok && (
            <div className="mt-5 rounded-[11px] border border-line bg-canvas p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-[13.5px] font-medium text-ink">
                  Imported {ingestion.extractedFields.length} fields
                  {ingestion.fileName ? ` from ${ingestion.fileName}` : ""}
                </p>
                {ingestion.ssnStrippedCount > 0 && (
                  <span className="font-mono text-[11.5px] text-accent">
                    SSN stripped for privacy &middot; confirm on Step 2
                  </span>
                )}
              </div>
              {ingestion.warnings.length > 0 && (
                <ul className="mt-2 space-y-1 text-[12.5px] text-amber-900">
                  {ingestion.warnings.map((w) => (
                    <li key={w}>&bull; {w}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {ingestion?.detectedForm7004 && (
            <div
              role="alert"
              className="mt-4 rounded-[11px] border border-amber-300 bg-amber-50/80 p-4 text-[13.5px] text-amber-950"
            >
              <p className="font-semibold">
                This looks like a business Form 7004 filing (1065, 1120-S, or 1120)
              </p>
              <p className="mt-1">
                Partnerships, Multi-Member LLCs, S-Corps, and C-Corps file{" "}
                <strong>Form 7004</strong> ($9 flat), not Form 4868.{" "}
                <Link
                  href="/7004"
                  className="font-medium underline underline-offset-4"
                >
                  Switch to Form 7004 upload &rarr;
                </Link>
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Editable Form 4868 Fields */}
      <section className="overflow-hidden rounded-[14px] border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas px-5 py-4">
          <h2 className="text-[15.5px] font-semibold tracking-[-0.02em] text-ink">
            Verify Form 4868 Details (SSN Entered on Next Step)
          </h2>
          <span className="font-mono text-[11.5px] text-muted">
            {FORM_4868_PRICE_DISPLAY} Flat Retail &middot; No Subscription
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6">
          {/* Filing Status */}
          <div className="sm:col-span-2">
            <label
              htmlFor="f4868-status"
              className="block text-[12px] font-medium text-ink"
            >
              Filing status
            </label>
            <select
              id="f4868-status"
              value={fields.filing_status}
              onChange={(e) =>
                updateField(
                  "filing_status",
                  e.target.value as Form4868FilingStatus
                )
              }
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
            >
              <option value="single_or_hoh">
                Individual / Single / Head of Household / Single-Member LLC (Schedule C)
              </option>
              <option value="married_filing_jointly">
                Married Filing Jointly (Includes Spouse)
              </option>
            </select>
          </div>

          {/* Primary Name */}
          <div>
            <label
              htmlFor="f4868-first"
              className="block text-[12px] font-medium text-ink"
            >
              First name (Social Security card)
            </label>
            <input
              id="f4868-first"
              type="text"
              maxLength={20}
              value={fields.first_name}
              onChange={(e) => updateField("first_name", e.target.value)}
              placeholder="Maya"
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="f4868-last"
              className="block text-[12px] font-medium text-ink"
            >
              Last name (Social Security card)
            </label>
            <input
              id="f4868-last"
              type="text"
              maxLength={20}
              value={fields.last_name}
              onChange={(e) => updateField("last_name", e.target.value)}
              placeholder="O'Connor"
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
            />
          </div>

          {/* Spouse Name (MFJ) */}
          {fields.filing_status === "married_filing_jointly" && (
            <>
              <div>
                <label
                  htmlFor="f4868-sp-first"
                  className="block text-[12px] font-medium text-ink"
                >
                  Spouse first name
                </label>
                <input
                  id="f4868-sp-first"
                  type="text"
                  maxLength={20}
                  value={fields.spouse_first_name}
                  onChange={(e) =>
                    updateField("spouse_first_name", e.target.value)
                  }
                  className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="f4868-sp-last"
                  className="block text-[12px] font-medium text-ink"
                >
                  Spouse last name
                </label>
                <input
                  id="f4868-sp-last"
                  type="text"
                  maxLength={20}
                  value={fields.spouse_last_name}
                  onChange={(e) =>
                    updateField("spouse_last_name", e.target.value)
                  }
                  className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
                />
              </div>
            </>
          )}

          {/* Street */}
          <div className="sm:col-span-2">
            <label
              htmlFor="f4868-street"
              className="block text-[12px] font-medium text-ink"
            >
              Home street address (IRS MeF max 35 chars)
            </label>
            <input
              id="f4868-street"
              type="text"
              maxLength={35}
              value={fields.address.street}
              onChange={(e) => updateAddress("street", e.target.value)}
              placeholder="742 Evergreen Ter"
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
            />
          </div>

          {/* City */}
          <div>
            <label
              htmlFor="f4868-city"
              className="block text-[12px] font-medium text-ink"
            >
              City (max 22 chars)
            </label>
            <input
              id="f4868-city"
              type="text"
              maxLength={22}
              value={fields.address.city}
              onChange={(e) => updateAddress("city", e.target.value)}
              placeholder="Portland"
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
            />
          </div>

          {/* State & ZIP */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="f4868-state"
                className="block text-[12px] font-medium text-ink"
              >
                State
              </label>
              <input
                id="f4868-state"
                type="text"
                maxLength={2}
                value={fields.address.state}
                onChange={(e) =>
                  updateAddress("state", e.target.value.toUpperCase())
                }
                placeholder="OR"
                className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 font-mono text-[14px] uppercase text-ink focus:border-ink focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="f4868-zip"
                className="block text-[12px] font-medium text-ink"
              >
                ZIP code
              </label>
              <input
                id="f4868-zip"
                type="text"
                value={fields.address.zip}
                onChange={(e) => updateAddress("zip", e.target.value)}
                placeholder="97205"
                className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 font-mono text-[14px] text-ink focus:border-ink focus:outline-none"
              />
            </div>
          </div>

          {/* Line 4 & Line 5 */}
          <div>
            <label
              htmlFor="f4868-l4"
              className="block text-[12px] font-medium text-ink"
            >
              Line 4 — Estimated total {fields.tax_year} tax liability (USD)
            </label>
            <input
              id="f4868-l4"
              type="number"
              min={0}
              value={fields.estimated_total_tax_usd}
              onChange={(e) =>
                updateField("estimated_total_tax_usd", Number(e.target.value || 0))
              }
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 font-mono text-[14px] text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="f4868-l5"
              className="block text-[12px] font-medium text-ink"
            >
              Line 5 — Total {fields.tax_year} payments &amp; withholding (USD)
            </label>
            <input
              id="f4868-l5"
              type="number"
              min={0}
              value={fields.total_payments_usd}
              onChange={(e) =>
                updateField("total_payments_usd", Number(e.target.value || 0))
              }
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 font-mono text-[14px] text-ink focus:border-ink focus:outline-none"
            />
          </div>

          {/* Tax Year & Receipt Email */}
          <div>
            <label
              htmlFor="f4868-year"
              className="block text-[12px] font-medium text-ink"
            >
              Calendar tax year
            </label>
            <select
              id="f4868-year"
              value={fields.tax_year}
              onChange={(e) => updateField("tax_year", Number(e.target.value))}
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3 py-2.5 font-mono text-[14px] text-ink focus:border-ink focus:outline-none"
            >
              <option value={2026}>2026 (Due Apr 15, 2027)</option>
              <option value={2025}>2025</option>
              <option value={2027}>2027 (Due Apr 18, 2028)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="f4868-email"
              className="block text-[12px] font-medium text-ink"
            >
              Confirmation email (for IRS Accepted PDF)
            </label>
            <input
              id="f4868-email"
              type="email"
              value={fields.receipt_email}
              onChange={(e) => updateField("receipt_email", e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
            />
          </div>

          {/* Flags */}
          <div className="flex flex-wrap gap-5 pt-1 text-[13px] text-muted sm:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={fields.is_single_member_llc}
                onChange={(e) =>
                  updateField("is_single_member_llc", e.target.checked)
                }
                className="h-4 w-4 rounded border-line accent-accent"
              />
              <span>Single-Member LLC / Schedule C filer</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={fields.is_out_of_country}
                onChange={(e) =>
                  updateField("is_out_of_country", e.target.checked)
                }
                className="h-4 w-4 rounded border-line accent-accent"
              />
              <span>Line 8: Out of the country on April 15</span>
            </label>
          </div>
        </div>

        {/* Live Pre-Flight Summary */}
        <div className="border-t border-line bg-canvas px-5 py-5 sm:px-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-[10px] border border-line bg-surface p-3.5">
              <p className="text-[11.5px] text-muted">Individual Name Control</p>
              <p className="mt-1 font-mono text-[18px] font-semibold tracking-[0.06em] text-ink">
                {validation.derived_name_control || "—"}
              </p>
              <p className="mt-1 text-[11.5px] text-muted">
                From last name (IRS Pub. 1345)
              </p>
            </div>
            <div className="rounded-[10px] border border-line bg-surface p-3.5">
              <p className="text-[11.5px] text-muted">Line 6 Balance Due</p>
              <p className="mt-1 font-mono text-[16px] font-semibold text-ink">
                ${validation.balance_due_usd.toLocaleString("en-US")}
              </p>
              <p className="mt-1 text-[11.5px] text-muted">
                Line 7 Pay with 4868: $0
              </p>
            </div>
            <div className="rounded-[10px] border border-line bg-surface p-3.5">
              <p className="text-[11.5px] text-muted">6-Month Extended Due Date</p>
              <p className="mt-1 font-mono text-[16px] font-semibold text-accent">
                {validation.extended_due_date ?? "—"}
              </p>
              <p className="mt-1 text-[11.5px] text-muted">
                Original due: {validation.original_due_date ?? "—"}
              </p>
            </div>
          </div>

          {hasAnyInput && validation.errors.length > 0 && (
            <div className="mt-4 rounded-[10px] border border-red-200 bg-red-50/70 p-4">
              <ul className="space-y-1.5 text-[12.5px] text-red-900">
                {validation.errors.map((err) => (
                  <li key={`${err.field}-${err.code}`}>
                    <code className="font-mono text-[11.5px] font-semibold">
                      [{err.code}]
                    </code>{" "}
                    {err.message}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {validation.warnings.length > 0 && (
            <div className="mt-3 space-y-1 rounded-[10px] border border-line bg-surface p-3.5 text-[12.5px] text-muted">
              {validation.warnings.map((w) => (
                <p key={w}>{w}</p>
              ))}
            </div>
          )}

          <div className="mt-5 flex flex-col justify-between gap-4 border-t border-line pt-5 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label
                htmlFor="f4868-sandbox-scenario"
                className="block font-mono text-[11.5px] text-muted"
              >
                Pre-launch sandbox outcome selector
              </label>
              <select
                id="f4868-sandbox-scenario"
                value={sandboxScenario}
                onChange={(e) =>
                  setSandboxScenario(e.target.value as Form4868SandboxScenario)
                }
                className="mt-1.5 w-full max-w-[320px] rounded-[9px] border border-line bg-surface px-3 py-2 text-[13px] text-ink focus:border-ink focus:outline-none"
              >
                <option value="accepted">
                  Simulate IRS Accepted (Happy Path)
                </option>
                <option value="reject_ssn_name_control">
                  Simulate R0000-500-01 (SSN / Name Control Reject)
                </option>
                <option value="reject_duplicate_ssn">
                  Simulate R0000-902-01 (Duplicate Form 4868 Reject)
                </option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => void handlePrepareReview()}
              disabled={isSubmitting || !validation.valid || !emailValid}
              className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-ink px-5 py-3 text-[14px] font-medium text-canvas shadow-[0_1px_2px_rgba(17,17,17,0.12)] transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>
                {isSubmitting
                  ? "Creating hosted TLS link..."
                  : `Continue to Hosted SSN & Authorization (${FORM_4868_PRICE_DISPLAY} at launch)`}
              </span>
              <span aria-hidden="true">&rarr;</span>
            </button>
          </div>

          {submitError && (
            <p role="alert" className="mt-3 text-[13px] text-red-700">
              {submitError}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
