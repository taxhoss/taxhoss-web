"use client";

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

type IntakeTab = "pdf" | "json" | "manual" | "mcp";

const AI_EXPORT_PROMPT = `Prepare my IRS Form 7004 business tax extension data as a single JSON object compatible with TaxHoss.com.
Include only: entity_name (exact legal name from IRS CP 575, never a DBA), ein (XX-XXXXXXX, never an SSN), form_code ("09" for Form 1065, "25" for Form 1120-S, or "12" for Form 1120), tax_year (2026), address ({ street, street2, city, state, zip }), tentative_tax_usd (0), payments_and_credits_usd (0), and receipt_email.
If my business is a default Single-Member LLC (Schedule C), stop and tell me I need Form 4868 instead of Form 7004.`;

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

  function applyIngestionResult(result: Form7004IngestionResult) {
    setIngestion(result);
    if (!result.ok) {
      setParseError(result.error ?? "Unable to parse uploaded Form 7004 file.");
      return;
    }
    setParseError(null);
    setSubmitError(null);
    setFields(result.fields);
    setSourceChannel(result.source);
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
      setParseError("Unable to read this PDF file. Please verify it is a valid Form 7004 PDF.");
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

  function updateAddressField<K extends keyof NormalizedForm7004Fields["address"]>(
    key: K,
    value: NormalizedForm7004Fields["address"][K]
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
      setSubmitError(
        "Resolve the Form 7004 validation errors below before preparing your review link."
      );
      return;
    }
    if (!emailValid) {
      setSubmitError(
        "Enter a valid confirmation email address so we know where to send the official IRS Accepted PDF receipt."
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

  return (
    <div className="space-y-8">
      {/* Step Progress Bar */}
      <ol className="grid grid-cols-3 gap-2 rounded-[12px] border border-line bg-surface p-2 text-[12.5px]">
        <li className="flex items-center gap-2 rounded-[8px] bg-canvas px-3 py-2 font-medium text-ink shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent font-mono text-[11px] text-canvas">
            1
          </span>
          <span className="truncate">Ingest &amp; Validate</span>
        </li>
        <li className="flex items-center gap-2 rounded-[8px] px-3 py-2 text-muted">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line font-mono text-[11px]">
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

      {/* Intake Card: PDF / JSON / Manual */}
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
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === "manual" && !ingestion) {
                    setSourceChannel("manual");
                  }
                }}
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
            Parsed locally in browser &middot; zero PII uploaded until Step 2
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
                    const file = e.target.files?.[0];
                    if (file) void handlePdfFile(file);
                    e.target.value = "";
                  }}
                />
                <p className="font-mono text-[12px] text-accent">
                  PDF AcroForm &amp; Flattened PDF Support
                </p>
                <p className="mt-2 text-[15px] font-medium text-ink">
                  {isParsing
                    ? "Extracting Form 7004 fields locally..."
                    : "Drop your completed IRS Form 7004 PDF here, or click to browse"}
                </p>
                <p className="mt-1.5 text-[13px] text-muted">
                  Works with official fillable IRS Form 7004 PDFs and PDFs
                  generated by ChatGPT, Claude, or Gemini (max 5 MB).
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 text-[12.5px]">
                <button
                  type="button"
                  onClick={() => void handleTestSamplePdf()}
                  disabled={isParsing}
                  className="rounded-[9px] border border-line bg-canvas px-3 py-1.5 font-medium text-ink transition hover:border-ink/40 disabled:opacity-60"
                >
                  Test with sample Form 7004 PDF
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
                  Paste standardized Form 7004 JSON from any AI assistant
                  (markdown code fences and common key aliases are normalized
                  automatically), or upload a{" "}
                  <code className="font-mono text-[12.5px] text-ink">.json</code>{" "}
                  file.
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
                rows={9}
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder={`{\n  "entity_name": "The Blue Oak LLC",\n  "ein": "84-2917345",\n  "form_code": "09",\n  "tax_year": 2026,\n  "address": { "street": "410 Congress Ave Ste 200", "city": "Austin", "state": "TX", "zip": "78701" },\n  "receipt_email": "founder@blueoak.example"\n}`}
                className="w-full rounded-[10px] border border-line bg-canvas p-3.5 font-mono text-[12.5px] leading-[1.55] text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleParsePastedJson}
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
                    ? "Hide AI export prompt"
                    : "Need JSON? Copy prompt for ChatGPT / Claude / Gemini"}
                </button>
              </div>

              {showPrompt && (
                <div className="rounded-[10px] border border-line bg-canvas p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11.5px] text-accent">
                      Prompt for ChatGPT / Claude / Gemini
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
                    {AI_EXPORT_PROMPT}
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === "manual" && (
            <div className="flex flex-wrap items-center justify-between gap-3 text-[13.5px] text-muted">
              <p>
                Enter your IRS Form 7004 business details directly below, or
                load an example to preview the hosted review &amp; IRC §7216
                authorization flow.
              </p>
              <button
                type="button"
                onClick={handleLoadSampleJson}
                className="rounded-[9px] border border-line bg-canvas px-3 py-1.5 text-[12.5px] font-medium text-ink transition hover:border-ink/40"
              >
                Fill example business
              </button>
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

          {/* Extraction Provenance Banner */}
          {ingestion && ingestion.ok && (
            <div className="mt-5 rounded-[11px] border border-line bg-canvas p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-accent" />
                  <p className="text-[13.5px] font-medium text-ink">
                    Imported {ingestion.extractedFields.length} field
                    {ingestion.extractedFields.length === 1 ? "" : "s"}
                    {ingestion.fileName ? ` from ${ingestion.fileName}` : ""}
                  </p>
                </div>
                <span className="font-mono text-[11.5px] text-muted">
                  Source:{" "}
                  {ingestion.source === "pdf_acroform"
                    ? "PDF AcroForm"
                    : ingestion.source === "pdf_text"
                      ? "Flattened PDF Text"
                      : "JSON"}
                </span>
              </div>

              {ingestion.extractedFields.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {ingestion.extractedFields.map((item) => (
                    <span
                      key={`${item.field}-${item.origin}`}
                      className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-mono text-[11px] text-muted"
                    >
                      <span className="text-ink">{item.field}</span>:{" "}
                      {item.value.length > 26
                        ? `${item.value.slice(0, 26)}…`
                        : item.value}
                    </span>
                  ))}
                </div>
              )}

              {ingestion.warnings.length > 0 && (
                <ul className="mt-3 space-y-1 text-[12.5px] text-amber-900">
                  {ingestion.warnings.map((w) => (
                    <li key={w}>&bull; {w}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Single-Member LLC / Form 4868 Trap Warning */}
          {ingestion &&
            (ingestion.detectedSingleMemberLlc || ingestion.detectedForm4868) && (
              <div
                role="alert"
                className="mt-4 rounded-[11px] border border-amber-300 bg-amber-50/80 p-4 text-[13.5px] leading-[1.6] text-amber-950"
              >
                <p className="font-semibold">
                  Wait — this looks like a Form 4868 / Single-Member LLC filing,
                  not Form 7004
                </p>
                <p className="mt-1">
                  Default Single-Member LLCs (Schedule C) and individuals file{" "}
                  <strong>Form 4868</strong> ($5 flat at launch), not Form 7004.
                  Filing Form 7004 Code 09 for a disregarded entity will not
                  extend your personal Form 1040.{" "}
                  <Link
                    href="/4868"
                    className="font-semibold underline underline-offset-4"
                  >
                    Switch to Form 4868 (/4868) &rarr;
                  </Link>{" "}
                  &middot;{" "}
                  <Link
                    href="/form-7004-vs-4868"
                    className="font-medium underline underline-offset-4"
                  >
                    Compare 7004 vs. 4868
                  </Link>
                </p>
              </div>
            )}

          {/* SSN Warning */}
          {ingestion?.detectedSsnPattern && (
            <div
              role="alert"
              className="mt-4 rounded-[11px] border border-red-200 bg-red-50/80 p-4 text-[13.5px] leading-[1.6] text-red-950"
            >
              <p className="font-semibold">
                Personal SSN pattern detected (XXX-XX-XXXX)
              </p>
              <p className="mt-1">
                IRS Form 7004 requires a 9-digit Employer Identification Number
                (EIN, formatted XX-XXXXXXX). Never submit a personal SSN on Form
                7004.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Editable Form 7004 Verification & Pre-Flight Validation */}
      <section className="overflow-hidden rounded-[14px] border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas px-5 py-4">
          <h2 className="text-[15.5px] font-semibold tracking-[-0.02em] text-ink">
            Verify Extracted Form 7004 Fields
          </h2>
          <span className="font-mono text-[11.5px] text-muted">
            IRS MeF Schema Pre-Flight
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6">
          {/* Return Code */}
          <div className="sm:col-span-2">
            <label
              htmlFor="ingest-form-code"
              className="block text-[12px] font-medium text-ink"
            >
              Part I Line 1 — IRS Form 7004 Return Code
            </label>
            <select
              id="ingest-form-code"
              value={fields.form_code}
              onChange={(e) =>
                updateField("form_code", e.target.value as Form7004Code)
              }
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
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

          {/* Legal Business Name */}
          <div className="sm:col-span-2">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="ingest-entity-name"
                className="block text-[12px] font-medium text-ink"
              >
                Legal business name (exact IRS CP 575 / SS-4 name, never a DBA)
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
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
            />
          </div>

          {/* EIN */}
          <div>
            <label
              htmlFor="ingest-ein"
              className="block text-[12px] font-medium text-ink"
            >
              Employer Identification Number (EIN)
            </label>
            <input
              id="ingest-ein"
              type="text"
              value={fields.ein}
              onChange={(e) => updateField("ein", e.target.value)}
              placeholder="84-2917345"
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 font-mono text-[14px] text-ink focus:border-ink focus:outline-none"
            />
          </div>

          {/* Tax Year */}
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
              onChange={(e) => updateField("tax_year", Number(e.target.value))}
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3 py-2.5 font-mono text-[14px] text-ink focus:border-ink focus:outline-none"
            >
              <option value={2026}>2026 (Calendar Year)</option>
              <option value={2025}>2025</option>
              <option value={2027}>2027</option>
            </select>
          </div>

          {/* Street */}
          <div className="sm:col-span-2">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="ingest-street"
                className="block text-[12px] font-medium text-ink"
              >
                Street address (IRS MeF max 35 chars)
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
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
            />
          </div>

          {/* City */}
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="ingest-city"
                className="block text-[12px] font-medium text-ink"
              >
                City (max 22 chars)
              </label>
              <span
                className={`font-mono text-[11px] ${
                  fields.address.city.trim().length > 22
                    ? "text-red-600"
                    : "text-muted"
                }`}
              >
                {fields.address.city.trim().length}/22
              </span>
            </div>
            <input
              id="ingest-city"
              type="text"
              value={fields.address.city}
              onChange={(e) => updateAddressField("city", e.target.value)}
              placeholder="Austin"
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
            />
          </div>

          {/* State & ZIP */}
          <div className="grid grid-cols-2 gap-3">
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
                className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 font-mono text-[14px] uppercase text-ink focus:border-ink focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="ingest-zip"
                className="block text-[12px] font-medium text-ink"
              >
                ZIP code
              </label>
              <input
                id="ingest-zip"
                type="text"
                value={fields.address.zip}
                onChange={(e) => updateAddressField("zip", e.target.value)}
                placeholder="78701"
                className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 font-mono text-[14px] text-ink focus:border-ink focus:outline-none"
              />
            </div>
          </div>

          {/* Optional Name Control Override */}
          <div>
            <label
              htmlFor="ingest-name-control"
              className="block text-[12px] font-medium text-ink"
            >
              IRS Name Control override (optional)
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
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 font-mono text-[14px] uppercase text-ink focus:border-ink focus:outline-none"
            />
          </div>

          {/* Receipt Email */}
          <div>
            <label
              htmlFor="ingest-receipt-email"
              className="block text-[12px] font-medium text-ink"
            >
              Confirmation email (for IRS Accepted PDF)
            </label>
            <input
              id="ingest-receipt-email"
              type="email"
              value={fields.receipt_email}
              onChange={(e) => updateField("receipt_email", e.target.value)}
              placeholder="founder@yourcompany.com"
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
            />
          </div>

          {/* Fiscal Year Toggle */}
          <div className="sm:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-muted">
              <input
                type="checkbox"
                checked={fields.is_fiscal_year}
                onChange={(e) =>
                  updateField("is_fiscal_year", e.target.checked)
                }
                className="h-4 w-4 rounded border-line accent-accent"
              />
              <span>Non-calendar fiscal year filer (Line 5a dates)</span>
            </label>

            {fields.is_fiscal_year && (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ingest-fy-start"
                    className="block text-[12px] font-medium text-ink"
                  >
                    Fiscal year start (YYYY-MM-DD)
                  </label>
                  <input
                    id="ingest-fy-start"
                    type="date"
                    value={fields.tax_year_start}
                    onChange={(e) =>
                      updateField("tax_year_start", e.target.value)
                    }
                    className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2 font-mono text-[13.5px] text-ink focus:border-ink focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ingest-fy-end"
                    className="block text-[12px] font-medium text-ink"
                  >
                    Fiscal year end (YYYY-MM-DD)
                  </label>
                  <input
                    id="ingest-fy-end"
                    type="date"
                    value={fields.tax_year_end}
                    onChange={(e) =>
                      updateField("tax_year_end", e.target.value)
                    }
                    className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2 font-mono text-[13.5px] text-ink focus:border-ink focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Live Pre-Flight Summary */}
        <div className="border-t border-line bg-canvas px-5 py-5 sm:px-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-[10px] border border-line bg-surface p-3.5">
              <p className="text-[11.5px] text-muted">Derived IRS Name Control</p>
              <p className="mt-1 font-mono text-[18px] font-semibold tracking-[0.06em] text-ink">
                {validation.derived_name_control || "—"}
              </p>
              <p className="mt-1 text-[11.5px] text-muted">
                {validation.name_control_rule || "Enter legal name"}
              </p>
            </div>
            <div className="rounded-[10px] border border-line bg-surface p-3.5">
              <p className="text-[11.5px] text-muted">Original Due Date</p>
              <p className="mt-1 font-mono text-[16px] font-semibold text-ink">
                {validation.original_due_date ?? "—"}
              </p>
              <p className="mt-1 text-[11.5px] text-muted">
                IRC §7503 rollover checked
              </p>
            </div>
            <div className="rounded-[10px] border border-line bg-surface p-3.5">
              <p className="text-[11.5px] text-muted">6-Month Extended Due Date</p>
              <p className="mt-1 font-mono text-[16px] font-semibold text-accent">
                {validation.extended_due_date ?? "—"}
              </p>
              <p className="mt-1 text-[11.5px] text-muted">
                $0 balance-due federal extension
              </p>
            </div>
          </div>

          {hasAnyInput && validation.errors.length > 0 && (
            <div className="mt-4 rounded-[10px] border border-red-200 bg-red-50/70 p-4">
              <p className="text-[12.5px] font-semibold text-red-900">
                {validation.errors.length} IRS MeF pre-flight issue
                {validation.errors.length === 1 ? "" : "s"} to fix before review
              </p>
              <ul className="mt-2 space-y-1.5 text-[12.5px] text-red-900">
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
            <div className="mt-3 rounded-[10px] border border-line bg-surface p-3.5 text-[12.5px] text-muted">
              {validation.warnings.map((w) => (
                <p key={w}>{w}</p>
              ))}
            </div>
          )}

          {/* Sandbox Scenario & CTA */}
          <div className="mt-5 flex flex-col justify-between gap-4 border-t border-line pt-5 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label
                htmlFor="ingest-sandbox-scenario"
                className="block font-mono text-[11.5px] text-muted"
              >
                Pre-launch sandbox outcome selector
              </label>
              <select
                id="ingest-sandbox-scenario"
                value={sandboxScenario}
                onChange={(e) =>
                  setSandboxScenario(e.target.value as SandboxScenario)
                }
                className="mt-1.5 w-full max-w-[320px] rounded-[9px] border border-line bg-surface px-3 py-2 text-[13px] text-ink focus:border-ink focus:outline-none"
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

            <button
              type="button"
              onClick={() => void handlePrepareReview()}
              disabled={isSubmitting || !validation.valid || !emailValid}
              className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-ink px-5 py-3 text-[14px] font-medium text-canvas shadow-[0_1px_2px_rgba(17,17,17,0.12)] transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>
                {isSubmitting
                  ? "Creating encrypted review link..."
                  : `Continue to Review & Authorization (${SITE_CONFIG.priceDisplay} at launch)`}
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
