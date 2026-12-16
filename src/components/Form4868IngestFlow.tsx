"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DragEvent, useMemo, useRef, useState } from "react";
import { SITE_CONFIG } from "@/lib/config";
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

type IntakeTab = "pdf" | "manual" | "json" | "mcp";

const AI_4868_PROMPT = `Prepare my IRS Form 4868 individual / Single-Member LLC tax extension data as a single JSON object compatible with TaxHoss.com.
CRITICAL PRIVACY RULE: Do NOT ask for or include my Social Security Number (SSN) or ITIN in this JSON—I will enter my SSN directly on TaxHoss.com's encrypted hosted review page.
Include only: filing_status ("single_or_hoh" or "married_filing_jointly"), first_name, middle_initial, last_name (matching Social Security card), spouse_first_name/spouse_last_name (if MFJ), is_single_member_llc (true/false), tax_year (2026), address ({ street, street2, city, state, zip }), estimated_total_tax_usd, total_payments_usd, is_out_of_country (false), and receipt_email.`;

function formatShortDate(iso: string | null): string {
  if (!iso) return "Oct 15, 2027";
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function CheckIcon({ ok }: { ok: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
        ok
          ? "bg-accent text-card"
          : "border border-line bg-surface text-muted"
      }`}
    >
      <svg
        viewBox="0 0 12 12"
        className="h-2.5 w-2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2.5 6.2L4.9 8.5L9.5 3.5" />
      </svg>
    </span>
  );
}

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
  const [showFieldsEditor, setShowFieldsEditor] = useState(false);
  const [showSandboxOptions, setShowSandboxOptions] = useState(false);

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

  const taxpayerOk =
    hasAnyInput &&
    !validation.errors.some(
      (e) =>
        e.field === "first_name" ||
        e.field === "last_name" ||
        e.field === "spouse_first_name" ||
        e.field === "spouse_last_name" ||
        e.field.startsWith("address")
    );
  const nameControlOk =
    hasAnyInput && Boolean(validation.derived_name_control);
  const datesOk =
    hasAnyInput &&
    Boolean(validation.extended_due_date) &&
    !validation.errors.some((e) => e.field === "tax_year");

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
    const nextVal = validateForm4868(toForm4868ValidationInput(res.fields));
    const nextEmailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      res.fields.receipt_email.trim()
    );
    if (!nextVal.valid || !nextEmailOk) {
      setShowFieldsEditor(true);
    }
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
    if (
      file.name.toLowerCase().endsWith(".json") ||
      file.type === "application/json"
    ) {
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
    if (!hasAnyInput) {
      setShowFieldsEditor(true);
      setSubmitError(
        "Drop a completed Form 4868 PDF above, or enter your details below to continue."
      );
      return;
    }
    if (!validation.valid) {
      setShowFieldsEditor(true);
      setSubmitError(
        "Fix the Form 4868 validation issues below before continuing."
      );
      return;
    }
    if (!emailValid) {
      setShowFieldsEditor(true);
      setSubmitError(
        "Enter a confirmation email address so we know where to send your IRS Accepted PDF receipt."
      );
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

  const showEditor = activeTab === "manual" || showFieldsEditor;

  return (
    <section
      aria-label="Form 4868 Hoss Machine"
      className="mx-auto overflow-hidden rounded-[18px] border border-line bg-card p-6 shadow-[0_8px_30px_rgba(20,20,19,0.06)] sm:p-8"
    >
      {/* Centered Serif Card Title */}
      <div className="text-center">
        <h1 className="font-serif text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-ink sm:text-[32px]">
          Form 4868 Hoss Machine
        </h1>
        <p className="mt-1.5 text-[13.5px] text-muted">
          Individuals, Schedule C &amp; Single-Member LLCs &middot;{" "}
          {FORM_4868_PRICE_DISPLAY} flat
        </p>
      </div>

      {/* Clean Underline Tabs (Upload Completed PDF | Quick Self-Prep) */}
      <div className="mt-6 border-b border-line">
        <div
          role="tablist"
          aria-label="Form 4868 input method"
          className="grid grid-cols-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "pdf"}
            onClick={() => setActiveTab("pdf")}
            className={`border-b-2 pb-3 text-[13.5px] font-medium transition ${
              activeTab === "pdf"
                ? "border-accent text-ink"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            Upload Completed PDF
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "manual"}
            onClick={() => {
              setActiveTab("manual");
              setShowFieldsEditor(true);
              if (!ingestion) setSourceChannel("manual");
            }}
            className={`border-b-2 pb-3 text-[13.5px] font-medium transition ${
              activeTab === "manual"
                ? "border-accent text-ink"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            Quick Self-Prep
          </button>
        </div>
      </div>

      {/* Subtle Secondary Intake Links (JSON / AI MCP) */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[12px] text-muted">
        <button
          type="button"
          onClick={() => setActiveTab(activeTab === "json" ? "pdf" : "json")}
          className={`underline decoration-line underline-offset-4 transition hover:text-ink ${
            activeTab === "json" ? "font-medium text-accent decoration-accent" : ""
          }`}
        >
          {activeTab === "json" ? "← Back to PDF upload" : "Import JSON from AI"}
        </button>
        <span aria-hidden="true" className="text-line">
          &middot;
        </span>
        <button
          type="button"
          onClick={() => setActiveTab(activeTab === "mcp" ? "pdf" : "mcp")}
          className={`underline decoration-line underline-offset-4 transition hover:text-ink ${
            activeTab === "mcp" ? "font-medium text-accent decoration-accent" : ""
          }`}
        >
          {activeTab === "mcp" ? "← Back to PDF upload" : "Connect via MCP"}
        </button>
      </div>

      {/* Primary Intake Area */}
      <div className="mt-5">
        {activeTab === "pdf" && (
          <div>
            {/* Warm-Tinted Dashed PDF Dropzone (matches /7004 & mockup) */}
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
              className={`cursor-pointer rounded-[12px] border-[1.5px] border-dashed px-6 py-9 text-center transition ${
                isDragging
                  ? "border-accent bg-accent/5"
                  : "border-amber-line bg-amber-bg/65 hover:border-accent/60 hover:bg-amber-bg"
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
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[10px] border border-amber-line/80 bg-card text-amber-ink">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z" />
                  <path d="M14 2v5h5" />
                  <path d="M12 18v-6" />
                  <path d="m9.5 14.5 2.5-2.5 2.5 2.5" />
                </svg>
              </div>
              <p className="mt-3.5 text-[15px] font-medium text-ink">
                {isParsing
                  ? "Extracting Form 4868 fields locally..."
                  : "Drop your completed IRS Form 4868 PDF here"}
              </p>
              <div className="mt-3">
                <span className="inline-flex items-center rounded-[8px] border border-line bg-card px-4 py-1.5 text-[13px] font-medium text-ink shadow-[0_1px_2px_rgba(20,20,19,0.04)]">
                  Browse PDF
                </span>
              </div>
              <p className="mt-3 text-[12px] text-muted">
                Auto-strips SSN for privacy &middot; enter SSN strictly on the
                hosted TLS review step
              </p>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-[12px] text-muted">
              <button
                type="button"
                onClick={() => void handleTestSamplePdf()}
                disabled={isParsing}
                className="underline decoration-line underline-offset-4 transition hover:text-ink disabled:opacity-50"
              >
                Try with sample Form 4868 PDF
              </button>
              <span aria-hidden="true" className="text-line">
                &middot;
              </span>
              <button
                type="button"
                onClick={() => void handleDownloadSamplePdf()}
                className="underline decoration-line underline-offset-4 transition hover:text-ink"
              >
                Download sample PDF
              </button>
            </div>
          </div>
        )}

        {activeTab === "json" && (
          <div className="space-y-3 rounded-[12px] border border-line bg-surface/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[12.5px] text-muted">
                Paste Form 4868 JSON from ChatGPT, Claude, or Gemini (any SSN
                field is stripped automatically).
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
                  className="rounded-[8px] border border-line bg-card px-2.5 py-1 text-[12px] font-medium text-ink transition hover:border-ink/40"
                >
                  Upload .json
                </button>
                <button
                  type="button"
                  onClick={handleLoadSampleJson}
                  className="rounded-[8px] border border-line bg-card px-2.5 py-1 text-[12px] text-muted transition hover:text-ink"
                >
                  Load sample
                </button>
              </div>
            </div>

            <textarea
              rows={6}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder={`{\n  "first_name": "Maya",\n  "last_name": "O'Connor",\n  "is_single_member_llc": true,\n  "tax_year": 2026,\n  "address": { "street": "742 Evergreen Ter", "city": "Portland", "state": "OR", "zip": "97205" },\n  "estimated_total_tax_usd": 14200,\n  "total_payments_usd": 14200,\n  "receipt_email": "maya@oconnorstudio.example"\n}`}
              className="w-full rounded-[10px] border border-line bg-card p-3 font-mono text-[12px] leading-[1.55] text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  applyResult(parseForm4868Json(jsonInput, "pasted-4868.json"))
                }
                className="rounded-[8px] bg-ink px-3.5 py-1.5 text-[12.5px] font-medium text-canvas transition hover:bg-ink/90"
              >
                Parse &amp; Populate Fields
              </button>
              <button
                type="button"
                onClick={() => setShowPrompt((prev) => !prev)}
                className="font-mono text-[11.5px] text-muted underline decoration-line underline-offset-4 hover:text-ink"
              >
                {showPrompt ? "Hide AI prompt" : "Copy SSN-safe AI prompt"}
              </button>
            </div>

            {showPrompt && (
              <div className="rounded-[9px] border border-line bg-card p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-accent">
                    SSN-Safe Form 4868 Export Prompt
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyPrompt()}
                    className="rounded-[6px] border border-line px-2 py-0.5 font-mono text-[11px] text-ink"
                  >
                    {copiedPrompt ? "Copied" : "Copy"}
                  </button>
                </div>
                <p className="mt-1.5 whitespace-pre-wrap font-mono text-[11.5px] leading-[1.55] text-muted">
                  {AI_4868_PROMPT}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "mcp" && <McpDirectHandoffPanel form="4868" />}

        {/* Parse Error */}
        {parseError && (
          <div
            role="alert"
            className="mt-4 rounded-[10px] border border-red-200 bg-red-50/70 px-4 py-3 text-[13px] text-red-900"
          >
            {parseError}
          </div>
        )}

        {/* Extraction Provenance Strip */}
        {ingestion && ingestion.ok && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-accent/25 bg-accent/5 px-3.5 py-2.5 text-[12.5px]">
            <div>
              <span className="font-medium text-ink">
                Imported {ingestion.extractedFields.length} fields
                {ingestion.fileName ? ` from ${ingestion.fileName}` : ""}
              </span>
              {ingestion.ssnStrippedCount > 0 && (
                <span className="ml-2 font-mono text-[11px] text-accent">
                  (SSN stripped &middot; enter on Step 2)
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowFieldsEditor((prev) => !prev)}
              className="font-medium text-accent underline underline-offset-4"
            >
              {showFieldsEditor ? "Hide fields" : "Edit extracted fields"}
            </button>
          </div>
        )}

        {/* Business Form 7004 Detection Warning */}
        {ingestion?.detectedForm7004 && (
          <div
            role="alert"
            className="mt-4 rounded-[11px] border border-amber-300 bg-amber-50/80 p-3.5 text-[13px] leading-[1.55] text-amber-950"
          >
            <p className="font-semibold">
              This looks like a business Form 7004 filing (1065, 1120-S, or
              1120)
            </p>
            <p className="mt-1">
              Partnerships, Multi-Member LLCs, S-Corps, and C-Corps use{" "}
              <strong>Form 7004 ({SITE_CONFIG.priceDisplay})</strong>, not Form
              4868.{" "}
              <Link
                href="/7004"
                className="font-semibold underline underline-offset-4"
              >
                Switch to Form 7004 &rarr;
              </Link>
            </p>
          </div>
        )}
      </div>

      {/* Editable Form 4868 Fields (Zero SSN collected here — isolated to Step 2 TLS) */}
      {showEditor && activeTab !== "mcp" && (
        <div className="mt-5 rounded-[12px] border border-line bg-surface/50 p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-[13.5px] font-semibold text-ink">
              Form 4868 Taxpayer Details (No SSN Here)
            </h2>
            {!hasAnyInput && (
              <button
                type="button"
                onClick={handleLoadSampleJson}
                className="text-[12px] font-medium text-accent underline underline-offset-4"
              >
                Fill example taxpayer
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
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
                className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 text-[13.5px] text-ink focus:border-accent focus:outline-none"
              >
                <option value="single_or_hoh">
                  Individual / Single / HOH / Single-Member LLC (Schedule C)
                </option>
                <option value="married_filing_jointly">
                  Married Filing Jointly (Includes Spouse)
                </option>
              </select>
            </div>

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
                className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 text-[13.5px] text-ink focus:border-accent focus:outline-none"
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
                className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 text-[13.5px] text-ink focus:border-accent focus:outline-none"
              />
            </div>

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
                    className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 text-[13.5px] text-ink focus:border-accent focus:outline-none"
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
                    className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 text-[13.5px] text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </>
            )}

            <div className="sm:col-span-2">
              <label
                htmlFor="f4868-street"
                className="block text-[12px] font-medium text-ink"
              >
                Home street address (MeF max 35 chars)
              </label>
              <input
                id="f4868-street"
                type="text"
                maxLength={35}
                value={fields.address.street}
                onChange={(e) => updateAddress("street", e.target.value)}
                placeholder="742 Evergreen Ter"
                className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 text-[13.5px] text-ink focus:border-accent focus:outline-none"
              />
            </div>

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
                className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 text-[13.5px] text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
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
                  className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 font-mono text-[13.5px] uppercase text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="f4868-zip"
                  className="block text-[12px] font-medium text-ink"
                >
                  ZIP
                </label>
                <input
                  id="f4868-zip"
                  type="text"
                  value={fields.address.zip}
                  onChange={(e) => updateAddress("zip", e.target.value)}
                  placeholder="97205"
                  className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 font-mono text-[13.5px] text-ink focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="f4868-l4"
                className="block text-[12px] font-medium text-ink"
              >
                Line 4 — Est. total tax (USD)
              </label>
              <input
                id="f4868-l4"
                type="number"
                min={0}
                value={fields.estimated_total_tax_usd}
                onChange={(e) =>
                  updateField(
                    "estimated_total_tax_usd",
                    Number(e.target.value || 0)
                  )
                }
                className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 font-mono text-[13.5px] text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="f4868-l5"
                className="block text-[12px] font-medium text-ink"
              >
                Line 5 — Payments &amp; withholding
              </label>
              <input
                id="f4868-l5"
                type="number"
                min={0}
                value={fields.total_payments_usd}
                onChange={(e) =>
                  updateField("total_payments_usd", Number(e.target.value || 0))
                }
                className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 font-mono text-[13.5px] text-ink focus:border-accent focus:outline-none"
              />
            </div>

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
                onChange={(e) =>
                  updateField("tax_year", Number(e.target.value))
                }
                className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 font-mono text-[13.5px] text-ink focus:border-accent focus:outline-none"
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
                Confirmation email (for IRS PDF)
              </label>
              <input
                id="f4868-email"
                type="email"
                value={fields.receipt_email}
                onChange={(e) => updateField("receipt_email", e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 text-[13.5px] text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-4 pt-1 text-[12.5px] text-muted sm:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={fields.is_single_member_llc}
                  onChange={(e) =>
                    updateField("is_single_member_llc", e.target.checked)
                  }
                  className="h-3.5 w-3.5 rounded border-line accent-accent"
                />
                <span>Single-Member LLC / Schedule C</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={fields.is_out_of_country}
                  onChange={(e) =>
                    updateField("is_out_of_country", e.target.checked)
                  }
                  className="h-3.5 w-3.5 rounded border-line accent-accent"
                />
                <span>Line 8: Out of country on April 15</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Instant Pre-Flight Validation Checklist Box (symmetric with /7004) */}
      {activeTab !== "mcp" && (
        <>
          <div className="mt-5 overflow-hidden rounded-[12px] border border-line bg-surface/60">
            <div className="flex items-center justify-between border-b border-line/80 px-4 py-2.5">
              <span className="text-[12.5px] font-semibold text-ink">
                Instant Pre-Flight Validation
              </span>
              {hasAnyInput && (
                <span
                  className={`font-mono text-[11px] font-medium ${
                    validation.valid ? "text-accent" : "text-amber-ink"
                  }`}
                >
                  {validation.valid
                    ? "IRS MeF Ready"
                    : `${validation.errors.length} issue${validation.errors.length === 1 ? "" : "s"}`}
                </span>
              )}
            </div>

            <ul className="divide-y divide-line/70 px-4 text-[13px] text-ink">
              <li className="flex items-center gap-2.5 py-2.5">
                <CheckIcon ok={hasAnyInput ? taxpayerOk : true} />
                <span>
                  {hasAnyInput && taxpayerOk ? (
                    <>
                      Taxpayer &amp; Address Verified{" "}
                      <span className="text-[12px] text-muted">
                        (Zero SSN in Step 1)
                      </span>
                    </>
                  ) : hasAnyInput ? (
                    <span className="text-red-800">
                      Check Taxpayer Name &amp; Home Address
                    </span>
                  ) : (
                    "Taxpayer Name & Address Verified (Zero SSN in Step 1)"
                  )}
                </span>
              </li>

              <li className="flex items-center gap-2.5 py-2.5">
                <CheckIcon ok={hasAnyInput ? nameControlOk : true} />
                <span>
                  IRS Name Control:{" "}
                  <strong className="font-mono font-semibold">
                    {hasAnyInput
                      ? validation.derived_name_control || "—"
                      : "Auto-Derived"}
                  </strong>
                </span>
              </li>

              <li className="flex items-center gap-2.5 py-2.5">
                <CheckIcon ok={hasAnyInput ? datesOk : true} />
                <span>
                  {hasAnyInput
                    ? `Form 1040${fields.is_single_member_llc ? " / Schedule C" : ""} · Due ${formatShortDate(validation.extended_due_date)}`
                    : "Form 1040 / Schedule C · Extended to Oct 15, 2027"}
                </span>
              </li>
            </ul>

            {hasAnyInput && validation.errors.length > 0 && (
              <div className="border-t border-red-200 bg-red-50/70 px-4 py-3 text-[12px] text-red-900">
                <ul className="space-y-1">
                  {validation.errors.map((err) => (
                    <li key={`${err.field}-${err.code}`}>
                      <code className="font-mono font-semibold">
                        [{err.code}]
                      </code>{" "}
                      {err.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Full-Width Forest-Emerald CTA Button */}
          <button
            type="button"
            onClick={() => void handlePrepareReview()}
            disabled={isSubmitting}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-[11px] bg-accent px-5 py-3.5 text-[14.5px] font-medium text-card shadow-[0_2px_6px_rgba(31,107,78,0.2)] transition hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-55"
          >
            <span>
              {isSubmitting
                ? "Creating hosted TLS review link..."
                : `Review, Enter SSN & Transmit — ${FORM_4868_PRICE_DISPLAY}`}
            </span>
          </button>

          {submitError && (
            <p
              role="alert"
              className="mt-2.5 text-center text-[12.5px] text-red-700"
            >
              {submitError}
            </p>
          )}

          {/* Centered James Speroni, CPA Trust Line */}
          <div className="mt-4 flex items-center justify-center gap-2 text-[12px] text-muted">
            <Image
              src="/images/james-speroni.jpg"
              alt={SITE_CONFIG.reviewer.displayTitle}
              width={20}
              height={20}
              className="h-5 w-5 shrink-0 rounded-full object-cover object-top ring-1 ring-line"
            />
            <span>
              Filing logic reviewed by{" "}
              <Link
                href="/about"
                className="font-medium text-ink underline-offset-4 hover:underline"
              >
                {SITE_CONFIG.reviewer.displayTitle}
              </Link>{" "}
              (VA #{SITE_CONFIG.reviewer.licenseNumber}) &middot; Encrypted TLS
            </span>
          </div>

          {/* Discreet Collapsible Sandbox Scenario Selector */}
          <div className="mt-4 border-t border-line/70 pt-3 text-center">
            <button
              type="button"
              onClick={() => setShowSandboxOptions((prev) => !prev)}
              className="font-mono text-[11px] text-muted transition hover:text-ink"
            >
              {showSandboxOptions
                ? "Hide sandbox test options"
                : "Sandbox test scenario: IRS Accepted ▾"}
            </button>

            {showSandboxOptions && (
              <div className="mt-2 flex justify-center">
                <select
                  aria-label="Pre-launch sandbox outcome selector"
                  value={sandboxScenario}
                  onChange={(e) =>
                    setSandboxScenario(
                      e.target.value as Form4868SandboxScenario
                    )
                  }
                  className="w-full max-w-[300px] rounded-[8px] border border-line bg-surface px-3 py-1.5 text-[12.5px] text-ink focus:border-accent focus:outline-none"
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
            )}
          </div>
        </>
      )}
    </section>
  );
}
