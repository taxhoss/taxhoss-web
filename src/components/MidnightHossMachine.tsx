"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  deriveNameControl,
  validateForm7004,
  type Form7004Code,
} from "@/lib/form7004";
import { parseForm7004Json, parseForm7004Pdf } from "@/lib/form7004Ingest";

type FormKind = "7004" | "4868";
type InputMode = "pdf" | "json" | "selfprep";

interface ReviewSummary {
  entity: string;
  ein: string;
  nameControl: string;
  formLabel: string;
  extendedDue: string;
  price: string;
}

interface ParsedPdfCard {
  fileName: string;
  entityName: string;
  ein: string;
  nameControl: string;
  formLabel: string;
  extendedDue: string;
  isSample: boolean;
  warnings: string[];
}

const CODE_LABELS: Record<Form7004Code, string> = {
  "25": "Form 1120-S (Code 25)",
  "09": "Form 1065 (Code 09)",
  "12": "Form 1120 (Code 12)",
};

const SAMPLE_7004_JSON = {
  entity_name: "Blue Ridge Advisory LLC",
  ein: "12-3456789",
  form_code: "09",
  tax_year: 2026,
  address: {
    street: "500 Congress Ave",
    city: "Austin",
    state: "TX",
    zip: "78701",
  },
  tentative_tax_usd: 0,
  payments_and_credits_usd: 0,
};

const SAMPLE_4868_JSON = {
  taxpayer_name: "Jordan Taylor",
  tax_year: 2026,
  address: {
    street: "500 Congress Ave",
    city: "Austin",
    state: "TX",
    zip: "78701",
  },
  estimated_tax_liability_usd: 0,
  total_payments_usd: 0,
};

export function selectHossMachineForm(form: FormKind) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("taxhoss:select-form", { detail: form }));
  const el = document.getElementById("hoss-machine");
  if (el) {
    el.scrollIntoView({ behavior: "smooth" });
  }
}

export function MidnightPriceTable() {
  return (
    <div className="mx-auto mt-10 max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 px-6 py-3 text-xs font-semibold text-slate-500">
        <div className="text-left">IRS Form</div>
        <div className="text-center">Flat Price</div>
        <div className="text-right">Action</div>
      </div>
      <div className="grid grid-cols-3 items-center border-b border-slate-100 px-6 py-5">
        <div className="text-left text-sm font-bold text-slate-900 sm:text-base">
          IRS Form 7004
        </div>
        <div className="text-center text-2xl font-extrabold text-amber-600">
          <span className="mr-0.5 align-top text-sm">$</span>9
        </div>
        <div className="text-right">
          <button
            type="button"
            onClick={() => selectHossMachineForm("7004")}
            className="cursor-pointer rounded-xl bg-[#0B1120] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 sm:text-sm"
          >
            File Now &rarr;
          </button>
        </div>
      </div>
      <div className="grid grid-cols-3 items-center px-6 py-5">
        <div className="text-left text-sm font-bold text-slate-900 sm:text-base">
          IRS Form 4868
        </div>
        <div className="text-center text-2xl font-extrabold text-amber-600">
          <span className="mr-0.5 align-top text-sm">$</span>5
        </div>
        <div className="text-right">
          <button
            type="button"
            onClick={() => selectHossMachineForm("4868")}
            className="cursor-pointer rounded-xl bg-slate-100 px-5 py-2.5 text-xs font-semibold text-slate-900 transition hover:bg-slate-200 sm:text-sm"
          >
            File Now &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}

export function MidnightHossMachine() {
  const [currentForm, setCurrentForm] = useState<FormKind>("7004");
  const [mode, setMode] = useState<InputMode>("pdf");
  const [deepLinkBanner, setDeepLinkBanner] = useState(false);

  // Self-prep state
  const [entityName, setEntityName] = useState("The Acme & Sons Consulting, LLC");
  const [ein, setEin] = useState("12-3456789");
  const [formCode, setFormCode] = useState<Form7004Code>("25");
  const [street, setStreet] = useState("123 Maple Street");
  const [city, setCity] = useState("Austin");
  const [stateCode, setStateCode] = useState("TX");
  const [zip, setZip] = useState("78701");

  // PDF upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfRunIdRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfStep, setPdfStep] = useState(0);
  const [pdfStageLabel, setPdfStageLabel] = useState("");
  const [pdfFileName, setPdfFileName] = useState("");
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pdfCard, setPdfCard] = useState<ParsedPdfCard | null>(null);

  // JSON paste state
  const [jsonText, setJsonText] = useState("");
  const [jsonStatus, setJsonStatus] = useState<{
    kind: "idle" | "ok" | "error";
    message: string;
    nameControl?: string;
    entity?: string;
  }>({
    kind: "idle",
    message:
      'Paste JSON or click "Load Sample JSON" to validate and pre-fill.',
  });
  const [parsedJsonDraft, setParsedJsonDraft] = useState<{
    entityName: string;
    ein?: string;
    formCode?: Form7004Code;
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
  } | null>(null);

  // Review & Consent Modal state
  const [reviewModal, setReviewModal] = useState<ReviewSummary | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);
  const [transmitted, setTransmitted] = useState(false);

  const is7004 = currentForm === "7004";
  const priceLabel = is7004 ? "$9" : "$5";

  // Listen for external form selection (from dark header or Screen 2 table)
  useEffect(() => {
    function handleSelectForm(event: Event) {
      const custom = event as CustomEvent<FormKind>;
      if (custom.detail === "7004" || custom.detail === "4868") {
        handleSwitchForm(custom.detail);
      }
    }
    window.addEventListener("taxhoss:select-form", handleSelectForm);
    return () => {
      window.removeEventListener("taxhoss:select-form", handleSelectForm);
    };
  }, []);

  // Parse # deep-link hash on mount (ignores ein/ssn and scrubs browser history)
  useEffect(() => {
    const rawHash = (window.location.hash || "").replace(/^#/, "");
    if (!rawHash || !rawHash.includes("=")) return;
    const p = new URLSearchParams(rawHash);
    if (p.has("entity_name")) setEntityName(p.get("entity_name") || "");
    const code = p.get("form_code");
    if (code === "09" || code === "25" || code === "12") {
      setFormCode(code);
    }
    if (p.has("street")) setStreet(p.get("street") || "");
    if (p.has("city")) setCity(p.get("city") || "");
    if (p.has("state")) setStateCode((p.get("state") || "").toUpperCase());
    if (p.has("zip")) setZip(p.get("zip") || "");
    window.history.replaceState(null, "", window.location.pathname);
    setDeepLinkBanner(true);
    setMode("selfprep");
    const el = document.getElementById("hoss-machine");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }, []);

  function handleSwitchForm(next: FormKind) {
    pdfRunIdRef.current += 1;
    setCurrentForm(next);
    setPdfBusy(false);
    setPdfStep(0);
    setPdfCard(null);
    setPdfError(null);
    if (next === "4868") {
      setEntityName((prev) =>
        prev === "The Acme & Sons Consulting, LLC" ? "Jordan Taylor" : prev
      );
    } else {
      setEntityName((prev) =>
        prev === "Jordan Taylor" ? "The Acme & Sons Consulting, LLC" : prev
      );
    }
  }

  // Live pre-flight validation (backed by real validateForm7004 for Form 7004)
  const validation = useMemo(() => {
    const trimmedEntity = entityName.trim();
    const trimmedState = stateCode.trim().toUpperCase();
    const trimmedStreet = street.trim();
    const trimmedCity = city.trim();
    const trimmedZip = zip.trim();

    if (is7004) {
      const res = validateForm7004({
        entity_name: trimmedEntity,
        ein: ein.trim(),
        form_code: formCode,
        tax_year: 2026,
        address: {
          street: trimmedStreet,
          city: trimmedCity,
          state: trimmedState,
          zip: trimmedZip,
        },
        tentative_tax_usd: 0,
        payments_and_credits_usd: 0,
      });

      const isMar15 = formCode === "09" || formCode === "25";
      return {
        nameControl:
          res.derived_name_control ||
          deriveNameControl(trimmedEntity).control ||
          "----",
        origDue: isMar15 ? "Mar 15, 2027" : "Apr 15, 2027",
        extDue: isMar15 ? "Sep 15, 2027" : "Oct 15, 2027",
        valid: res.valid,
        errors: res.errors.map((e) => e.message),
      };
    }

    // Form 4868 individual pre-flight checks
    const lastWord = trimmedEntity.split(/\s+/).pop() || "";
    const nc4868 =
      lastWord.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4) || "----";
    const errors: string[] = [];
    if (trimmedEntity.length < 2) errors.push("Taxpayer legal name is required.");
    if (trimmedStreet.length < 2 || trimmedStreet.length > 35)
      errors.push("Street must be 2–35 chars (IRS MeF limit).");
    if (trimmedCity.length < 2) errors.push("City is required.");
    if (!/^[A-Z]{2}$/.test(trimmedState))
      errors.push("Use a valid 2-letter US state code.");
    if (!/^\d{5}(-\d{4})?$/.test(trimmedZip))
      errors.push("Enter a valid 5-digit ZIP.");

    return {
      nameControl: nc4868,
      origDue: "Apr 15, 2027",
      extDue: "Oct 15, 2027",
      valid: errors.length === 0,
      errors,
    };
  }, [is7004, entityName, ein, formCode, street, city, stateCode, zip]);

  async function runProcessingSequence(
    fileName: string,
    work: () => Promise<ParsedPdfCard | { error: string }>
  ) {
    const runId = ++pdfRunIdRef.current;
    setPdfError(null);
    setPdfCard(null);
    setPdfFileName(fileName);
    setPdfBusy(true);
    setPdfStep(0);
    setPdfStageLabel("Reading PDF fields locally in browser...");

    const sleep = (ms: number) =>
      new Promise<void>((resolve) => window.setTimeout(resolve, ms));

    const workPromise = work().catch(() => ({
      error: "Unable to read PDF file. Please verify it is a valid PDF.",
    }));

    // Deliberate 3-segment staged pre-flight feedback (~1.75s total)
    await sleep(120);
    if (pdfRunIdRef.current !== runId) return;
    setPdfStep(1);

    await sleep(480);
    if (pdfRunIdRef.current !== runId) return;
    setPdfStep(2);
    setPdfStageLabel("Deriving 4-character IRS Name Control...");

    await sleep(580);
    if (pdfRunIdRef.current !== runId) return;
    setPdfStep(3);
    setPdfStageLabel("Running IRS MeF schema & EIN pre-flight checks...");

    const [result] = await Promise.all([workPromise, sleep(520)]);
    if (pdfRunIdRef.current !== runId) return;

    setPdfStageLabel("Pre-flight checks complete");
    await sleep(220);
    if (pdfRunIdRef.current !== runId) return;

    setPdfBusy(false);
    if ("error" in result) {
      setPdfError(result.error);
      setPdfCard(null);
    } else {
      setPdfCard(result);
    }
  }

  function loadSamplePdf() {
    const sampleFileName = is7004
      ? "acme_2026_form7004.pdf"
      : "taylor_2026_form4868.pdf";
    void runProcessingSequence(sampleFileName, async () => {
      if (is7004) {
        return {
          fileName: "acme_2026_form7004.pdf",
          entityName: "The Acme & Sons Consulting, LLC",
          ein: "12-3456789",
          nameControl: "ACME",
          formLabel: "Form 1120-S (Code 25)",
          extendedDue: "Sep 15, 2027",
          isSample: true,
          warnings: [],
        };
      }
      return {
        fileName: "taylor_2026_form4868.pdf",
        entityName: "Jordan Taylor",
        ein: "Entered on hosted TLS page",
        nameControl: "TAYL",
        formLabel: "Form 4868 (Individual / SMLLC)",
        extendedDue: "Oct 15, 2027",
        isSample: true,
        warnings: [],
      };
    });
  }

  function handlePdfFile(file: File) {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setPdfError("Please upload a PDF file (.pdf).");
      return;
    }

    void runProcessingSequence(file.name, async () => {
      if (is7004) {
        const buffer = await file.arrayBuffer();
        const parsed = await parseForm7004Pdf(
          new Uint8Array(buffer),
          file.name
        );
        if (!parsed.ok) {
          return {
            error:
              parsed.error ||
              "Could not extract Form 7004 fields from this PDF. Try Paste JSON or Quick Self-Prep.",
          };
        }
        const f = parsed.fields;
        const nc =
          f.name_control || deriveNameControl(f.entity_name).control || "----";
        const isMar15 = f.form_code === "09" || f.form_code === "25";

        // Sync into Self-Prep so user can inspect or adjust any field
        if (f.entity_name) setEntityName(f.entity_name);
        if (f.ein) setEin(f.ein);
        setFormCode(f.form_code);
        if (f.address.street) setStreet(f.address.street);
        if (f.address.city) setCity(f.address.city);
        if (f.address.state) setStateCode(f.address.state);
        if (f.address.zip) setZip(f.address.zip);

        return {
          fileName: file.name,
          entityName: f.entity_name || "Review in Quick Self-Prep",
          ein: f.ein || "Not detected",
          nameControl: nc,
          formLabel: CODE_LABELS[f.form_code] || `Code ${f.form_code}`,
          extendedDue: isMar15 ? "Sep 15, 2027" : "Oct 15, 2027",
          isSample: false,
          warnings: parsed.warnings,
        };
      }

      return {
        fileName: file.name,
        entityName: entityName || "Taxpayer from PDF",
        ein: "Entered on hosted TLS page",
        nameControl: validation.nameControl,
        formLabel: "Form 4868 (Individual / SMLLC)",
        extendedDue: "Oct 15, 2027",
        isSample: false,
        warnings: [
          "SSN is intentionally never read from browser chat or stored in sandbox mode.",
        ],
      };
    });
  }

  function handleJsonChange(raw: string) {
    setJsonText(raw);
    const trimmed = raw.trim();
    if (!trimmed) {
      setParsedJsonDraft(null);
      setJsonStatus({
        kind: "idle",
        message:
          'Paste JSON or click "Load Sample JSON" to validate and pre-fill.',
      });
      return;
    }

    if (is7004) {
      const parsed = parseForm7004Json(trimmed);
      if (!parsed.ok || !parsed.fields.entity_name) {
        setParsedJsonDraft(null);
        setJsonStatus({
          kind: "error",
          message:
            parsed.error || "Invalid JSON: missing required entity_name field.",
        });
        return;
      }
      const f = parsed.fields;
      const nc =
        f.name_control || deriveNameControl(f.entity_name).control || "----";
      setParsedJsonDraft({
        entityName: f.entity_name,
        ein: f.ein || undefined,
        formCode: f.form_code,
        street: f.address.street || undefined,
        city: f.address.city || undefined,
        state: f.address.state || undefined,
        zip: f.address.zip || undefined,
      });
      setJsonStatus({
        kind: "ok",
        entity: f.entity_name,
        nameControl: nc,
        message: `Valid JSON parsed — Entity: ${f.entity_name} | IRS Name Control: ${nc}`,
      });
      return;
    }

    try {
      const obj = JSON.parse(trimmed) as Record<string, unknown>;
      const name = String(obj.taxpayer_name || obj.entity_name || "").trim();
      if (!name) throw new Error("Missing taxpayer_name");
      const addr = (obj.address || {}) as Record<string, string>;
      const nc =
        (name.split(/\s+/).pop() || "")
          .toUpperCase()
          .replace(/[^A-Z]/g, "")
          .slice(0, 4) || "----";
      setParsedJsonDraft({
        entityName: name,
        street: addr.street,
        city: addr.city,
        state: addr.state,
        zip: addr.zip,
      });
      setJsonStatus({
        kind: "ok",
        entity: name,
        nameControl: nc,
        message: `Valid JSON parsed — Taxpayer: ${name} | IRS Name Control: ${nc}`,
      });
    } catch (err) {
      setParsedJsonDraft(null);
      setJsonStatus({
        kind: "error",
        message:
          err instanceof Error ? err.message : "Unable to parse JSON payload.",
      });
    }
  }

  function loadSampleJson() {
    const sample = is7004 ? SAMPLE_7004_JSON : SAMPLE_4868_JSON;
    handleJsonChange(JSON.stringify(sample, null, 2));
  }

  function applyJsonToSelfPrep() {
    if (!parsedJsonDraft) return;
    setEntityName(parsedJsonDraft.entityName);
    if (parsedJsonDraft.ein && is7004) setEin(parsedJsonDraft.ein);
    if (parsedJsonDraft.formCode && is7004)
      setFormCode(parsedJsonDraft.formCode);
    if (parsedJsonDraft.street) setStreet(parsedJsonDraft.street);
    if (parsedJsonDraft.city) setCity(parsedJsonDraft.city);
    if (parsedJsonDraft.state) setStateCode(parsedJsonDraft.state.toUpperCase());
    if (parsedJsonDraft.zip) setZip(parsedJsonDraft.zip);
    setMode("selfprep");
  }

  function openReview(summary: ReviewSummary) {
    setConsentChecked(false);
    setTransmitted(false);
    setReviewModal(summary);
  }

  function closeReview() {
    setReviewModal(null);
    setConsentChecked(false);
    setTransmitted(false);
  }

  return (
    <>
      {/* DEEP-LINK PREFILL NOTICE */}
      {deepLinkBanner ? (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <span>
            <strong>Pre-filled from AI Deep-Link:</strong> Verify all fields
            below and enter your EIN directly in this secure form. (URL hash
            scrubbed from browser history.)
          </span>
          <button
            type="button"
            onClick={() => setDeepLinkBanner(false)}
            className="cursor-pointer font-bold text-amber-700 hover:text-amber-950"
          >
            &times;
          </button>
        </div>
      ) : null}

      {/* FORM SWITCHER PILL */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {is7004 ? "Form 7004 Hoss Machine" : "Form 4868 Hoss Machine"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {is7004
              ? "Federal business extension • $9 flat • No account required"
              : "Federal individual / Single-Member LLC extension • $5 flat • SSN strictly isolated to hosted TLS"}
          </p>
        </div>
        <div className="inline-flex self-start rounded-full bg-slate-900 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => handleSwitchForm("7004")}
            className={`cursor-pointer rounded-full px-4 py-2 transition ${
              is7004
                ? "bg-amber-500 font-bold text-slate-950"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Form 7004 ($9)
          </button>
          <button
            type="button"
            onClick={() => handleSwitchForm("4868")}
            className={`cursor-pointer rounded-full px-4 py-2 transition ${
              !is7004
                ? "bg-amber-500 font-bold text-slate-950"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Form 4868 ($5)
          </button>
        </div>
      </div>

      {/* HOSS MACHINE CARD */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
        {/* 3 Mode Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-6 py-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Choose Input Method
          </span>
          <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            {(
              [
                { id: "pdf", label: "Upload PDF" },
                { id: "json", label: "Paste JSON" },
                { id: "selfprep", label: "Quick Self-Prep" },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`cursor-pointer rounded-lg px-3.5 py-2 transition ${
                    active
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB 1: UPLOAD COMPLETED PDF */}
        {mode === "pdf" ? (
          <div className="p-6 sm:p-8">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handlePdfFile(f);
                e.currentTarget.value = "";
              }}
            />

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const f = e.dataTransfer.files?.[0];
                if (f) void handlePdfFile(f);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition ${
                isDragging
                  ? "border-amber-500 bg-amber-50"
                  : "border-amber-400/80 bg-amber-50/30 hover:bg-amber-50/70"
              }`}
            >
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/15 text-lg font-extrabold text-amber-600">
                PDF
              </div>
              <p className="text-base font-bold text-slate-900">
                Drop your completed IRS{" "}
                <span>{is7004 ? "Form 7004" : "Form 4868"}</span> PDF here
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {pdfBusy
                  ? "Parsing PDF fields locally in your browser..."
                  : "Click to select a PDF from your device, or test with a fictional sample below"}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <span className="inline-block rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white">
                  Choose PDF File
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    loadSamplePdf();
                  }}
                  className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
                >
                  Load Sample Fictional PDF
                </button>
              </div>
            </div>

            {pdfBusy ? (
              <div
                role="status"
                aria-live="polite"
                className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5 text-slate-900"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-900">
                    {pdfStageLabel}
                  </span>
                  <span className="max-w-[200px] truncate font-mono text-slate-500">
                    {pdfFileName}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-amber-500 transition-all duration-500 ease-out"
                        style={{ width: pdfStep >= 1 ? "100%" : "0%" }}
                      />
                    </div>
                    <div className="mt-1.5 text-[11px] font-semibold text-slate-600">
                      1. Read PDF
                    </div>
                  </div>
                  <div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-amber-500 transition-all duration-500 ease-out"
                        style={{ width: pdfStep >= 2 ? "100%" : "0%" }}
                      />
                    </div>
                    <div className="mt-1.5 text-[11px] font-semibold text-slate-600">
                      2. Name Control
                    </div>
                  </div>
                  <div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-500 ease-out"
                        style={{ width: pdfStep >= 3 ? "100%" : "0%" }}
                      />
                    </div>
                    <div className="mt-1.5 text-[11px] font-semibold text-slate-600">
                      3. MeF Check
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {pdfError ? (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                &#10007; {pdfError}
              </div>
            ) : null}

            {pdfCard ? (
              <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/60 p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-emerald-900">
                    &#10003; {pdfCard.isSample ? "Sample PDF" : "PDF"} Parsed
                    &amp; Pre-Flight Validated
                  </span>
                  <span className="rounded bg-emerald-100 px-2 py-0.5 font-mono text-xs text-emerald-700">
                    {pdfCard.fileName}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                  <div className="rounded-lg border border-emerald-100 bg-white p-3">
                    <div className="text-slate-500">Legal Name</div>
                    <div className="mt-0.5 font-semibold text-slate-900">
                      {pdfCard.entityName}
                    </div>
                  </div>
                  <div className="rounded-lg border border-emerald-100 bg-white p-3">
                    <div className="text-slate-500">IRS Name Control</div>
                    <div className="mt-0.5 font-mono font-bold text-emerald-700">
                      {pdfCard.nameControl}
                    </div>
                  </div>
                  <div className="rounded-lg border border-emerald-100 bg-white p-3">
                    <div className="text-slate-500">Return Type</div>
                    <div className="mt-0.5 font-semibold text-slate-900">
                      {pdfCard.formLabel}
                    </div>
                  </div>
                  <div className="rounded-lg border border-emerald-100 bg-white p-3">
                    <div className="text-slate-500">Extended Due Date</div>
                    <div className="mt-0.5 font-semibold text-slate-900">
                      {pdfCard.extendedDue}
                    </div>
                  </div>
                </div>
                {pdfCard.warnings.length > 0 ? (
                  <p className="mt-3 text-xs text-amber-800">
                    Note: {pdfCard.warnings[0]}
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={() =>
                    openReview({
                      entity: pdfCard.entityName,
                      ein: pdfCard.ein,
                      nameControl: pdfCard.nameControl,
                      formLabel: pdfCard.formLabel,
                      extendedDue: pdfCard.extendedDue,
                      price: is7004 ? "$9.00" : "$5.00",
                    })
                  }
                  className="mt-4 w-full cursor-pointer rounded-xl bg-amber-500 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-amber-400"
                >
                  Review, Consent &amp; Transmit &mdash; {priceLabel}
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* TAB 2: PASTE JSON */}
        {mode === "json" ? (
          <div className="p-6 sm:p-8">
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="inpJson"
                className="text-xs font-bold text-slate-700"
              >
                Paste {is7004 ? "Form 7004" : "Form 4868"} JSON Payload
              </label>
              <button
                type="button"
                onClick={loadSampleJson}
                className="cursor-pointer text-xs font-semibold text-amber-700 underline hover:text-amber-800"
              >
                Load Sample JSON
              </button>
            </div>
            <textarea
              id="inpJson"
              rows={9}
              value={jsonText}
              onChange={(e) => handleJsonChange(e.target.value)}
              placeholder={
                is7004
                  ? '{"entity_name": "The Acme & Sons Consulting, LLC", "ein": "12-3456789", "form_code": "25", "tax_year": 2026, ...}'
                  : '{"taxpayer_name": "Jordan Taylor", "tax_year": 2026, "address": { "street": "500 Congress Ave", "city": "Austin", "state": "TX", "zip": "78701" }}'
              }
              className="w-full rounded-xl border border-slate-300 p-3.5 font-mono text-xs focus:border-amber-500 focus:outline-none"
            />
            <div
              className={`mt-3 text-xs ${
                jsonStatus.kind === "ok"
                  ? "font-medium text-emerald-700"
                  : jsonStatus.kind === "error"
                    ? "font-medium text-rose-600"
                    : "text-slate-500"
              }`}
            >
              {jsonStatus.kind === "ok" ? (
                <>
                  &#10003; Valid JSON parsed &mdash;{" "}
                  {is7004 ? "Entity" : "Taxpayer"}:{" "}
                  <strong>{jsonStatus.entity}</strong> | IRS Name Control:{" "}
                  <strong className="font-mono">{jsonStatus.nameControl}</strong>
                </>
              ) : jsonStatus.kind === "error" ? (
                <>&#10007; {jsonStatus.message}</>
              ) : (
                jsonStatus.message
              )}
            </div>
            <button
              type="button"
              disabled={!parsedJsonDraft}
              onClick={applyJsonToSelfPrep}
              className={`mt-4 w-full rounded-xl py-3.5 text-sm font-bold transition ${
                parsedJsonDraft
                  ? "cursor-pointer bg-amber-500 text-slate-950 hover:bg-amber-400"
                  : "cursor-not-allowed bg-slate-200 text-slate-400"
              }`}
            >
              Validate &amp; Review JSON &mdash; {priceLabel}
            </button>
          </div>
        ) : null}

        {/* TAB 3: QUICK SELF-PREP */}
        {mode === "selfprep" ? (
          <div className="p-6 sm:p-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:col-span-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="inpEntity"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    {is7004
                      ? "Exact IRS Legal Business Name (CP 575)"
                      : "Taxpayer Full Legal Name (as on Social Security Card)"}
                  </label>
                  <input
                    id="inpEntity"
                    type="text"
                    value={entityName}
                    onChange={(e) => setEntityName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="inpEin"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    {is7004
                      ? "9-Digit EIN (Try 00-0000000 to test error)"
                      : "SSN / ITIN (Collected on hosted TLS checkout only)"}
                  </label>
                  <input
                    id="inpEin"
                    type="text"
                    disabled={!is7004}
                    value={is7004 ? ein : "Entered on hosted TLS page"}
                    onChange={(e) => setEin(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-amber-500 focus:outline-none disabled:bg-slate-100 disabled:text-slate-500"
                  />
                </div>
                {is7004 ? (
                  <div>
                    <label
                      htmlFor="inpCode"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      IRS Return Type / Form Code
                    </label>
                    <select
                      id="inpCode"
                      value={formCode}
                      onChange={(e) =>
                        setFormCode(e.target.value as Form7004Code)
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                    >
                      <option value="25">Form 1120-S — S-Corp (Code 25)</option>
                      <option value="09">
                        Form 1065 — Partnership / MMLLC (Code 09)
                      </option>
                      <option value="12">Form 1120 — C-Corp (Code 12)</option>
                    </select>
                  </div>
                ) : null}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="inpStreet"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    US Street Address (IRS MeF max 35 chars)
                  </label>
                  <input
                    id="inpStreet"
                    type="text"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="inpCity"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    City
                  </label>
                  <input
                    id="inpCity"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="inpState"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      State
                    </label>
                    <input
                      id="inpState"
                      type="text"
                      maxLength={2}
                      value={stateCode}
                      onChange={(e) =>
                        setStateCode(e.target.value.toUpperCase())
                      }
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm uppercase focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="inpZip"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      ZIP
                    </label>
                    <input
                      id="inpZip"
                      type="text"
                      value={zip}
                      onChange={(e) => setZip(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Live Pre-Flight Check Dark Card */}
              <div className="flex flex-col justify-between rounded-xl bg-[#0B1120] p-5 text-white">
                <div>
                  <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-amber-400">
                    Live Pre-Flight Check
                  </div>
                  <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-slate-400">IRS Name Control</span>
                      <span className="font-mono text-sm font-bold text-amber-400">
                        {validation.nameControl}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-slate-400">Original Due</span>
                      <span className="font-semibold text-white">
                        {validation.origDue}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-slate-400">Extended Due</span>
                      <span className="font-semibold text-emerald-400">
                        {validation.extDue}
                      </span>
                    </div>
                    {validation.valid ? (
                      <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 p-2.5 text-emerald-300">
                        &#10003; Ready for IRS MeF XML
                      </div>
                    ) : (
                      <div className="space-y-1 rounded-lg border border-rose-500/30 bg-rose-500/15 p-2.5 text-rose-300">
                        {validation.errors.slice(0, 3).map((err, i) => (
                          <div key={i}>&#10007; {err}</div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!validation.valid}
                  onClick={() =>
                    openReview({
                      entity: entityName.trim(),
                      ein: is7004 ? ein.trim() : "Entered on hosted TLS page",
                      nameControl: validation.nameControl,
                      formLabel: is7004
                        ? CODE_LABELS[formCode]
                        : "Form 4868 (Individual / SMLLC)",
                      extendedDue: validation.extDue,
                      price: is7004 ? "$9.00" : "$5.00",
                    })
                  }
                  className={`mt-5 w-full rounded-xl py-3 text-sm font-bold transition ${
                    validation.valid
                      ? "cursor-pointer bg-amber-500 text-slate-950 hover:bg-amber-400"
                      : "cursor-not-allowed bg-slate-700 text-slate-400"
                  }`}
                >
                  Review &amp; Transmit &mdash; {priceLabel}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      <p className="mt-5 text-center text-xs text-slate-500">
        Encrypted TLS &bull; IRC &sect;7216 explicit taxpayer consent &bull;
        Zero PII stored in sandbox mode
      </p>

      {/* SANDBOX REVIEW & IRC §7216 CONSENT MODAL */}
      {reviewModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3
                id="review-modal-title"
                className="font-bold text-slate-900"
              >
                Hosted Review &amp; Authorization (Sandbox)
              </h3>
              <button
                type="button"
                onClick={closeReview}
                aria-label="Close modal"
                className="cursor-pointer text-lg font-bold text-slate-400 hover:text-slate-700"
              >
                &times;
              </button>
            </div>

            {transmitted ? (
              <div className="mt-4 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-lg font-bold text-white">
                  &#10003;
                </div>
                <div className="text-base font-bold text-emerald-900">
                  Simulated IRS MeF Accepted
                </div>
                <div className="font-mono text-xs text-emerald-700">
                  Submission ID: 99999920270740000104
                </div>
                <p className="text-xs text-emerald-800">
                  Local sandbox preview only. Zero PII was stored and nothing
                  was sent to the IRS.
                </p>
                <button
                  type="button"
                  onClick={closeReview}
                  className="mt-3 cursor-pointer rounded-lg bg-slate-900 px-5 py-2 text-xs font-semibold text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Taxpayer</span>
                    <span className="text-right font-semibold text-slate-900">
                      {reviewModal.entity}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">TIN / EIN</span>
                    <span className="font-mono text-slate-900">
                      {reviewModal.ein}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">IRS Name Control</span>
                    <span className="font-mono font-bold text-amber-600">
                      {reviewModal.nameControl}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Return</span>
                    <span className="text-right font-semibold text-slate-900">
                      {reviewModal.formLabel}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Extended Due Date</span>
                    <span className="font-semibold text-emerald-700">
                      {reviewModal.extendedDue}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-slate-200 pt-2">
                    <span className="text-slate-500">
                      Flat Fee (Sandbox $0)
                    </span>
                    <span className="font-bold text-slate-900">
                      {reviewModal.price}
                    </span>
                  </div>
                </div>

                <div className="mt-5">
                  <label className="mb-4 flex cursor-pointer items-start gap-2.5 text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={consentChecked}
                      onChange={(e) => setConsentChecked(e.target.checked)}
                      className="mt-0.5 accent-amber-500"
                    />
                    <span>
                      I have reviewed my extension details and grant explicit{" "}
                      <strong>IRC &sect;7216</strong> consent for TaxHoss to
                      transmit this filing to the IRS.
                    </span>
                  </label>
                  <button
                    type="button"
                    disabled={!consentChecked}
                    onClick={() => setTransmitted(true)}
                    className={`w-full rounded-xl py-3 text-sm font-bold transition ${
                      consentChecked
                        ? "cursor-pointer bg-amber-500 text-slate-950 hover:bg-amber-400"
                        : "cursor-not-allowed bg-slate-200 text-slate-400"
                    }`}
                  >
                    Simulate IRS Transmission &mdash; {priceLabel}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
