"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DragEvent, useMemo, useRef, useState } from "react";
import { SITE_CONFIG } from "@/lib/config";
import {
  Form7004Code,
  SandboxScenario,
  validateForm7004,
} from "@/lib/form7004";
import {
  EMPTY_FORM_7004_FIELDS,
  Form7004IngestionResult,
  IngestionSource,
  NormalizedForm7004Fields,
  SAMPLE_FORM_7004_JSON,
  generateSampleForm7004Pdf,
  parseForm7004Json,
  parseForm7004Pdf,
  toValidationInput,
} from "@/lib/form7004Ingest";
import { McpDirectHandoffPanel } from "@/components/McpDirectHandoffPanel";

type IntakeTab = "pdf" | "manual" | "json" | "mcp";

const AI_EXPORT_PROMPT = `Prepare my IRS Form 7004 business tax extension data as a single JSON object compatible with TaxHoss.com.
Include only: entity_name (exact legal name from IRS CP 575, never a DBA), ein (XX-XXXXXXX, never an SSN), form_code ("09" for Form 1065, "25" for Form 1120-S, or "12" for Form 1120), tax_year (2026), address ({ street, street2, city, state, zip }), tentative_tax_usd (0), payments_and_credits_usd (0), and receipt_email.
If my business is a default Single-Member LLC (Schedule C), stop and tell me I need Form 4868 instead of Form 7004.`;

function formatShortDate(iso: string | null): string {
  if (!iso) return "Sep 15, 2027";
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function shortFormLabel(code: Form7004Code): string {
  if (code === "25") return "Form 1120-S (Code 25)";
  if (code === "12") return "Form 1120 (Code 12)";
  return "Form 1065 (Code 09)";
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

export function Form7004IngestFlow() {
  const router = useRouter();
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const jsonFileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<IntakeTab>("pdf");
  const [fields, setFields] = useState<NormalizedForm7004Fields>({
    ...EMPTY_FORM_7004_FIELDS,
    address: { ...EMPTY_FORM_7004_FIELDS.address },
  });
  const [sourceChannel, setSourceChannel] = useState<IngestionSource>("manual");
  const [ingestion, setIngestion] = useState<Form7004IngestionResult | null>(
    null
  );
  const [jsonInput, setJsonInput] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [showFieldsEditor, setShowFieldsEditor] = useState(false);
  const [showSandboxOptions, setShowSandboxOptions] = useState(false);

  const [sandboxScenario, setSandboxScenario] =
    useState<SandboxScenario>("accepted");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const hasAnyInput = Boolean(
    fields.entity_name.trim() ||
      fields.ein.trim() ||
      fields.address.street.trim() ||
      fields.address.city.trim() ||
      ingestion
  );

  const validation = useMemo(() => {
    return validateForm7004(toValidationInput(fields));
  }, [fields]);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    fields.receipt_email.trim()
  );

  const entityAndEinOk =
    hasAnyInput &&
    !validation.errors.some(
      (e) => e.field === "entity_name" || e.field === "ein"
    );
  const nameControlOk =
    hasAnyInput &&
    Boolean(validation.derived_name_control) &&
    !validation.errors.some((e) => e.field === "name_control");
  const formAndDateOk =
    hasAnyInput &&
    Boolean(validation.extended_due_date) &&
    !validation.errors.some(
      (e) => e.field === "form_code" || e.field === "tax_year"
    );

  function applyIngestionResult(result: Form7004IngestionResult) {
    setIngestion(result);
    if (!result.ok) {
      setParseError(
        result.error ?? "Unable to parse uploaded Form 7004 file."
      );
      return;
    }
    setParseError(null);
    setSubmitError(null);
    setFields(result.fields);
    setSourceChannel(result.source);
    // Expand editable verification drawer if any fields still need attention or email is empty
    const nextVal = validateForm7004(toValidationInput(result.fields));
    const nextEmailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      result.fields.receipt_email.trim()
    );
    if (!nextVal.valid || !nextEmailOk) {
      setShowFieldsEditor(true);
    }
  }

  async function handlePdfFile(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      setParseError("PDF exceeds the 5 MB limit.");
      return;
    }
    setIsParsing(true);
    setParseError(null);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const result = await parseForm7004Pdf(bytes, file.name);
      applyIngestionResult(result);
    } catch {
      setParseError(
        "Unable to read this PDF file. Please verify it is a valid Form 7004 PDF."
      );
    } finally {
      setIsParsing(false);
    }
  }

  async function handleJsonFile(file: File) {
    if (file.size > 2 * 1024 * 1024) {
      setParseError("JSON file exceeds the 2 MB limit.");
      return;
    }
    setIsParsing(true);
    setParseError(null);
    try {
      const text = await file.text();
      setJsonInput(text);
      const result = parseForm7004Json(text, file.name);
      applyIngestionResult(result);
    } catch {
      setParseError("Could not read JSON file.");
    } finally {
      setIsParsing(false);
    }
  }

  function handleParsePastedJson() {
    const result = parseForm7004Json(jsonInput, "pasted-form-7004.json");
    applyIngestionResult(result);
  }

  async function handleTestSamplePdf() {
    setIsParsing(true);
    setParseError(null);
    try {
      const bytes = await generateSampleForm7004Pdf();
      const result = await parseForm7004Pdf(bytes, "sample-form-7004.pdf");
      applyIngestionResult(result);
    } catch {
      setParseError("Could not generate sample PDF.");
    } finally {
      setIsParsing(false);
    }
  }

  async function handleDownloadSamplePdf() {
    const bytes = await generateSampleForm7004Pdf();
    const copy = new Uint8Array(bytes);
    const blob = new Blob([copy], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample-form-7004.pdf";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleLoadSampleJson() {
    const pretty = JSON.stringify(SAMPLE_FORM_7004_JSON, null, 2);
    setJsonInput(pretty);
    const result = parseForm7004Json(pretty, "sample-form-7004.json");
    applyIngestionResult(result);
  }

  async function handleCopyPrompt() {
    try {
      await navigator.clipboard.writeText(AI_EXPORT_PROMPT);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const lower = file.name.toLowerCase();
    if (lower.endsWith(".json") || file.type === "application/json") {
      setActiveTab("json");
      void handleJsonFile(file);
    } else {
      setActiveTab("pdf");
      void handlePdfFile(file);
    }
  }

  function updateField<K extends keyof NormalizedForm7004Fields>(
    key: K,
    value: NormalizedForm7004Fields[K]
  ) {
    setSubmitError(null);
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  function updateAddressField<
    K extends keyof NormalizedForm7004Fields["address"],
  >(key: K, value: NormalizedForm7004Fields["address"][K]) {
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
        "Drop a completed Form 7004 PDF above, or enter your business details below to continue."
      );
      return;
    }
    if (!validation.valid) {
      setShowFieldsEditor(true);
      setSubmitError(
        "Resolve the Form 7004 validation issues below before continuing."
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
      const res = await fetch("/api/v1/7004/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...toValidationInput(fields),
          receipt_email: fields.receipt_email.trim().toLowerCase(),
          sandbox_scenario: sandboxScenario,
          source_channel: sourceChannel,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const firstErr =
          Array.isArray(data?.errors) && data.errors[0]?.message
            ? data.errors[0].message
            : data?.message || "Could not prepare review draft.";
        setSubmitError(firstErr);
        return;
      }

      if (typeof data?.review_path === "string") {
        router.push(data.review_path);
      } else {
        setSubmitError("Draft created, but no hosted review link was returned.");
      }
    } catch {
      setSubmitError("Network error preparing review link. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const showEditor = activeTab === "manual" || showFieldsEditor;

  return (
    <section
      aria-label="Form 7004 Hoss Machine"
      className="mx-auto overflow-hidden rounded-[18px] border border-line bg-card p-6 shadow-[0_8px_30px_rgba(20,20,19,0.06)] sm:p-8"
    >
      {/* Centered Serif Card Title */}
      <div className="text-center">
        <h1 className="font-serif text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-ink sm:text-[32px]">
          Form 7004 Hoss Machine
        </h1>
        <p className="mt-1.5 text-[13.5px] text-muted">
          S-Corps, C-Corps, Partnerships &amp; Multi-Member LLCs &middot;{" "}
          {SITE_CONFIG.priceDisplay} flat
        </p>
      </div>

      {/* Clean Underline Tabs (Upload Completed PDF | Quick Self-Prep) */}
      <div className="mt-6 border-b border-line">
        <div
          role="tablist"
          aria-label="Form 7004 input method"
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
            {/* Warm-Tinted Dashed PDF Dropzone (matches mockup) */}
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
                  const file = e.target.files?.[0];
                  if (file) void handlePdfFile(file);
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
                  ? "Extracting Form 7004 fields locally..."
                  : "Drop your completed IRS Form 7004 PDF here"}
              </p>
              <div className="mt-3">
                <span className="inline-flex items-center rounded-[8px] border border-line bg-card px-4 py-1.5 text-[13px] font-medium text-ink shadow-[0_1px_2px_rgba(20,20,19,0.04)]">
                  Browse PDF
                </span>
              </div>
              <p className="mt-3 text-[12px] text-muted">
                Parsed locally in your browser &middot; zero PII uploaded until
                review
              </p>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-[12px] text-muted">
              <button
                type="button"
                onClick={() => void handleTestSamplePdf()}
                disabled={isParsing}
                className="underline decoration-line underline-offset-4 transition hover:text-ink disabled:opacity-50"
              >
                Try with sample Form 7004 PDF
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
                Paste Form 7004 JSON from ChatGPT, Claude, or Gemini, or upload
                a <code className="font-mono text-ink">.json</code> file.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={jsonFileInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleJsonFile(file);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  onClick={() => jsonFileInputRef.current?.click()}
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
              placeholder={`{\n  "entity_name": "The Blue Oak LLC",\n  "ein": "84-2917345",\n  "form_code": "09",\n  "tax_year": 2026,\n  "address": { "street": "410 Congress Ave Ste 200", "city": "Austin", "state": "TX", "zip": "78701" },\n  "receipt_email": "founder@blueoak.example"\n}`}
              className="w-full rounded-[10px] border border-line bg-card p-3 font-mono text-[12px] leading-[1.55] text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleParsePastedJson}
                className="rounded-[8px] bg-ink px-3.5 py-1.5 text-[12.5px] font-medium text-canvas transition hover:bg-ink/90"
              >
                Parse &amp; Populate Fields
              </button>
              <button
                type="button"
                onClick={() => setShowPrompt((prev) => !prev)}
                className="font-mono text-[11.5px] text-muted underline decoration-line underline-offset-4 hover:text-ink"
              >
                {showPrompt ? "Hide AI prompt" : "Copy AI JSON prompt"}
              </button>
            </div>

            {showPrompt && (
              <div className="rounded-[9px] border border-line bg-card p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-accent">
                    Prompt for ChatGPT / Claude / Gemini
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
                  {AI_EXPORT_PROMPT}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "mcp" && <McpDirectHandoffPanel form="7004" />}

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
            <span className="font-medium text-ink">
              Imported {ingestion.extractedFields.length} fields
              {ingestion.fileName ? ` from ${ingestion.fileName}` : ""}
            </span>
            <button
              type="button"
              onClick={() => setShowFieldsEditor((prev) => !prev)}
              className="font-medium text-accent underline underline-offset-4"
            >
              {showFieldsEditor ? "Hide fields" : "Edit extracted fields"}
            </button>
          </div>
        )}

        {/* Single-Member LLC / Form 4868 Trap Warning */}
        {ingestion &&
          (ingestion.detectedSingleMemberLlc || ingestion.detectedForm4868) && (
            <div
              role="alert"
              className="mt-4 rounded-[11px] border border-amber-300 bg-amber-50/80 p-3.5 text-[13px] leading-[1.55] text-amber-950"
            >
              <p className="font-semibold">
                This looks like a Form 4868 / Single-Member LLC filing
              </p>
              <p className="mt-1">
                Default Single-Member LLCs (Schedule C) use{" "}
                <strong>Form 4868 ($5)</strong>, not Form 7004.{" "}
                <Link
                  href="/4868"
                  className="font-semibold underline underline-offset-4"
                >
                  Switch to Form 4868 &rarr;
                </Link>
              </p>
            </div>
          )}

        {/* SSN Warning */}
        {ingestion?.detectedSsnPattern && (
          <div
            role="alert"
            className="mt-4 rounded-[11px] border border-red-200 bg-red-50/80 p-3.5 text-[13px] leading-[1.55] text-red-950"
          >
            <p className="font-semibold">
              Personal SSN detected (XXX-XX-XXXX)
            </p>
            <p className="mt-0.5">
              Form 7004 requires a 9-digit business EIN (XX-XXXXXXX), never an
              SSN.
            </p>
          </div>
        )}
      </div>

      {/* Editable Form Fields (shown on Quick Self-Prep or when editing/fixing uploaded PDF) */}
      {showEditor && activeTab !== "mcp" && (
        <div className="mt-5 rounded-[12px] border border-line bg-surface/50 p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-[13.5px] font-semibold text-ink">
              Form 7004 Business Details
            </h2>
            {!hasAnyInput && (
              <button
                type="button"
                onClick={handleLoadSampleJson}
                className="text-[12px] font-medium text-accent underline underline-offset-4"
              >
                Fill example business
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="ingest-form-code"
                className="block text-[12px] font-medium text-ink"
              >
                IRS Form 7004 Return Code
              </label>
              <select
                id="ingest-form-code"
                value={fields.form_code}
                onChange={(e) =>
                  updateField("form_code", e.target.value as Form7004Code)
                }
                className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 text-[13.5px] text-ink focus:border-accent focus:outline-none"
              >
                <option value="09">
                  Code 09 &mdash; Form 1065 (Partnership / Multi-Member LLC)
                </option>
                <option value="25">
                  Code 25 &mdash; Form 1120-S (S-Corporation)
                </option>
                <option value="12">
                  Code 12 &mdash; Form 1120 (C-Corporation)
                </option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="ingest-entity-name"
                  className="block text-[12px] font-medium text-ink"
                >
                  Legal business name (CP 575, never DBA)
                </label>
                <span
                  className={`font-mono text-[11px] ${
                    fields.entity_name.trim().length > 75
                      ? "text-red-600"
                      : "text-muted"
                  }`}
                >
                  {fields.entity_name.trim().length}/75
                </span>
              </div>
              <input
                id="ingest-entity-name"
                type="text"
                value={fields.entity_name}
                onChange={(e) => updateField("entity_name", e.target.value)}
                placeholder="The Blue Oak LLC"
                className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 text-[13.5px] text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ingest-ein"
                className="block text-[12px] font-medium text-ink"
              >
                Business EIN
              </label>
              <input
                id="ingest-ein"
                type="text"
                value={fields.ein}
                onChange={(e) => updateField("ein", e.target.value)}
                placeholder="84-2917345"
                className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 font-mono text-[13.5px] text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ingest-tax-year"
                className="block text-[12px] font-medium text-ink"
              >
                Tax year
              </label>
              <select
                id="ingest-tax-year"
                value={fields.tax_year}
                onChange={(e) =>
                  updateField("tax_year", Number(e.target.value))
                }
                className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 font-mono text-[13.5px] text-ink focus:border-accent focus:outline-none"
              >
                <option value={2026}>2026 (Calendar Year)</option>
                <option value={2025}>2025</option>
                <option value={2027}>2027</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="ingest-street"
                  className="block text-[12px] font-medium text-ink"
                >
                  Street address (MeF max 35 chars)
                </label>
                <span
                  className={`font-mono text-[11px] ${
                    fields.address.street.trim().length > 35
                      ? "text-red-600"
                      : "text-muted"
                  }`}
                >
                  {fields.address.street.trim().length}/35
                </span>
              </div>
              <input
                id="ingest-street"
                type="text"
                value={fields.address.street}
                onChange={(e) => updateAddressField("street", e.target.value)}
                placeholder="410 Congress Ave Ste 200"
                className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 text-[13.5px] text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ingest-city"
                className="block text-[12px] font-medium text-ink"
              >
                City (max 22 chars)
              </label>
              <input
                id="ingest-city"
                type="text"
                value={fields.address.city}
                onChange={(e) => updateAddressField("city", e.target.value)}
                placeholder="Austin"
                className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 text-[13.5px] text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="ingest-state"
                  className="block text-[12px] font-medium text-ink"
                >
                  State
                </label>
                <input
                  id="ingest-state"
                  type="text"
                  maxLength={2}
                  value={fields.address.state}
                  onChange={(e) =>
                    updateAddressField("state", e.target.value.toUpperCase())
                  }
                  placeholder="TX"
                  className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 font-mono text-[13.5px] uppercase text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="ingest-zip"
                  className="block text-[12px] font-medium text-ink"
                >
                  ZIP
                </label>
                <input
                  id="ingest-zip"
                  type="text"
                  value={fields.address.zip}
                  onChange={(e) => updateAddressField("zip", e.target.value)}
                  placeholder="78701"
                  className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 font-mono text-[13.5px] text-ink focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="ingest-name-control"
                className="block text-[12px] font-medium text-ink"
              >
                Name Control override (optional)
              </label>
              <input
                id="ingest-name-control"
                type="text"
                maxLength={4}
                value={fields.name_control}
                onChange={(e) =>
                  updateField("name_control", e.target.value.toUpperCase())
                }
                placeholder={validation.derived_name_control || "Auto-derived"}
                className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 font-mono text-[13.5px] uppercase text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ingest-receipt-email"
                className="block text-[12px] font-medium text-ink"
              >
                Confirmation email (for IRS PDF)
              </label>
              <input
                id="ingest-receipt-email"
                type="email"
                value={fields.receipt_email}
                onChange={(e) => updateField("receipt_email", e.target.value)}
                placeholder="founder@yourcompany.com"
                className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-2 text-[13.5px] text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] text-muted">
                <input
                  type="checkbox"
                  checked={fields.is_fiscal_year}
                  onChange={(e) =>
                    updateField("is_fiscal_year", e.target.checked)
                  }
                  className="h-3.5 w-3.5 rounded border-line accent-accent"
                />
                <span>Non-calendar fiscal year filer (Line 5a dates)</span>
              </label>

              {fields.is_fiscal_year && (
                <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="ingest-fy-start"
                      className="block text-[12px] font-medium text-ink"
                    >
                      Fiscal year start
                    </label>
                    <input
                      id="ingest-fy-start"
                      type="date"
                      value={fields.tax_year_start}
                      onChange={(e) =>
                        updateField("tax_year_start", e.target.value)
                      }
                      className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-1.5 font-mono text-[13px] text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ingest-fy-end"
                      className="block text-[12px] font-medium text-ink"
                    >
                      Fiscal year end
                    </label>
                    <input
                      id="ingest-fy-end"
                      type="date"
                      value={fields.tax_year_end}
                      onChange={(e) =>
                        updateField("tax_year_end", e.target.value)
                      }
                      className="mt-1 w-full rounded-[9px] border border-line bg-card px-3 py-1.5 font-mono text-[13px] text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Instant Pre-Flight Validation Checklist Box (matches mockup) */}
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
                <CheckIcon ok={hasAnyInput ? entityAndEinOk : true} />
                <span>
                  {hasAnyInput && entityAndEinOk ? (
                    <>
                      Entity &amp; EIN Verified{" "}
                      <span className="font-mono text-[12px] text-muted">
                        ({fields.ein.trim()})
                      </span>
                    </>
                  ) : hasAnyInput ? (
                    <span className="text-red-800">
                      Check Legal Business Name &amp; EIN format
                    </span>
                  ) : (
                    "Entity & EIN Verified"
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
                <CheckIcon ok={hasAnyInput ? formAndDateOk : true} />
                <span>
                  {hasAnyInput
                    ? `${shortFormLabel(fields.form_code)} · Due ${formatShortDate(validation.extended_due_date)}`
                    : "Form 1065 / 1120-S / 1120 · IRC §7503 Due Date"}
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

          {/* Full-Width Forest-Emerald CTA Button (matches mockup) */}
          <button
            type="button"
            onClick={() => void handlePrepareReview()}
            disabled={isSubmitting}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-[11px] bg-accent px-5 py-3.5 text-[14.5px] font-medium text-card shadow-[0_2px_6px_rgba(31,107,78,0.2)] transition hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-55"
          >
            <span>
              {isSubmitting
                ? "Creating encrypted review link..."
                : `Review, Consent & Transmit — ${SITE_CONFIG.priceDisplay}`}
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

          {/* Centered James Speroni, CPA Trust Line (matches mockup) */}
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

          {/* Discreet Collapsible Sandbox Scenario Selector (for developer testing) */}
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
                    setSandboxScenario(e.target.value as SandboxScenario)
                  }
                  className="w-full max-w-[300px] rounded-[8px] border border-line bg-surface px-3 py-1.5 text-[12.5px] text-ink focus:border-accent focus:outline-none"
                >
                  <option value="accepted">
                    Simulate IRS Accepted (Happy Path)
                  </option>
                  <option value="reject_name_control">
                    Simulate R0000-900-01 (Name Control Reject)
                  </option>
                  <option value="reject_duplicate_ein">
                    Simulate R0000-932-02 (Duplicate Filing Reject)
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
