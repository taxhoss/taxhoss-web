"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { SITE_CONFIG } from "@/lib/config";

interface ParsedFiling {
  entityName: string;
  nameControl: string;
  einRaw: string;
  einMasked: string;
  address: string;
  formNumber: "Form 1065" | "Form 1120-S" | "Form 1120";
  entityLabel: string;
  formCode: "09" | "25" | "12";
  taxYear: string;
  originalDue: string;
  extendedDue: string;
  token: string;
  submissionId: string;
}

interface Scenario {
  id: string;
  label: string;
  badge: string;
  prompt: string;
}

const SCENARIOS: Scenario[] = [
  {
    id: "1065",
    label: "Partnership / LLC",
    badge: "Code 09",
    prompt:
      "File a 2026 Form 7004 for Acme Ventures LLC, EIN 84-2910456, 100 Congress Ave Austin TX 78701, Form 1065.",
  },
  {
    id: "1120s",
    label: "S-Corporation",
    badge: "Code 25",
    prompt:
      "Extend my S-Corp: Northstar Studio Inc, EIN 47-5182903, 55 Water St Brooklyn NY 11201, Form 1120-S.",
  },
  {
    id: "1120",
    label: "C-Corporation",
    badge: "Code 12",
    prompt:
      "File Form 7004 for Helios AI Corp, EIN 92-3847120, 548 Market St San Francisco CA 94104, C-Corp 1120.",
  },
];

const AGENT_CLIENTS = ["Claude", "ChatGPT", "Cursor", "Antigravity"] as const;

function deriveIrsNameControl(entityName: string): string {
  const cleaned = entityName
    .toUpperCase()
    .replace(/^THE\s+/, "")
    .replace(/[^A-Z0-9&-]/g, "");
  return (cleaned.slice(0, 4) || "CORP").padEnd(4, "X").slice(0, 4);
}

function parsePromptToFiling(prompt: string): ParsedFiling {
  const lower = prompt.toLowerCase();

  // Detect form type
  let formNumber: ParsedFiling["formNumber"] = "Form 1065";
  let entityLabel = "Partnership / Multi-Member LLC";
  let formCode: ParsedFiling["formCode"] = "09";
  let originalDue = "Mar 15, 2026";
  let extendedDue = "Sep 15, 2026";

  if (
    lower.includes("1120-s") ||
    lower.includes("1120s") ||
    lower.includes("s-corp") ||
    lower.includes("s corp")
  ) {
    formNumber = "Form 1120-S";
    entityLabel = "S Corporation";
    formCode = "25";
    originalDue = "Mar 15, 2026";
    extendedDue = "Sep 15, 2026";
  } else if (
    lower.includes("1120") ||
    lower.includes("c-corp") ||
    lower.includes("c corp") ||
    lower.includes("delaware corp")
  ) {
    formNumber = "Form 1120";
    entityLabel = "C Corporation";
    formCode = "12";
    originalDue = "Apr 15, 2026";
    extendedDue = "Oct 15, 2026";
  }

  // Extract EIN (XX-XXXXXXX or 9 digits)
  const einMatch = prompt.match(/\b(\d{2})[-\s]?(\d{7})\b/);
  const einRaw = einMatch ? `${einMatch[1]}-${einMatch[2]}` : "84-2910456";
  const einMasked = `${einRaw.slice(0, 3)}••••${einRaw.slice(-3)}`;

  // Extract year
  const yearMatch = prompt.match(/\b(202[4-7])\b/);
  const taxYear = yearMatch ? yearMatch[1] : "2026";

  // Extract entity name
  let entityName = "Acme Ventures LLC";
  const entityRegex =
    /(?:for|s-corp:|c-corp:|company:|entity:)\s+([A-Z0-9][A-Za-z0-9&.'\-\s]{2,48}?)(?:,|\s+EIN\b|\s+ein\b|\s+Form\b|\s+1065|\s+1120|$)/i;
  const suffixRegex =
    /([A-Z][A-Za-z0-9&.'\-\s]{1,40}\b(?:LLC|L\.L\.C\.|Inc\.?|Corp\.?|LP|LLP|Partners|Holdings|Studio|Labs))/;

  const suffixMatch = prompt.match(suffixRegex);
  const forMatch = prompt.match(entityRegex);

  if (suffixMatch && suffixMatch[1]) {
    entityName = suffixMatch[1].trim().replace(/^(?:for|my)\s+/i, "");
  } else if (forMatch && forMatch[1]) {
    entityName = forMatch[1].trim();
  }

  // Extract address if comma-separated segment contains a 5-digit ZIP
  const zipSegment = prompt
    .split(",")
    .map((s) => s.trim())
    .find((s) => /\b\d{5}\b/.test(s));
  const address = zipSegment
    ? zipSegment.replace(/\s*(?:Form\s*)?(?:1065|1120-?S|1120|C-Corp|S-Corp).*$/i, "").trim()
    : "100 Congress Ave, Austin, TX 78701";

  const nameControl = deriveIrsNameControl(entityName);
  const hashSeed = (entityName.length * 131 + Number(einRaw.slice(-4))) % 9000 + 1000;
  const token = `tk_${nameControl.toLowerCase()}${hashSeed.toString(16)}`;
  const submissionId = `74${taxYear}074${String(hashSeed).padStart(4, "0")}00918`;

  return {
    entityName,
    nameControl,
    einRaw,
    einMasked,
    address,
    formNumber,
    entityLabel,
    formCode,
    taxYear,
    originalDue,
    extendedDue,
    token,
    submissionId,
  };
}

type RunStage = "validating" | "creating_link" | "ready" | "transmitting" | "accepted";

export function InteractiveTaxChat() {
  const [selectedClient, setSelectedClient] =
    useState<(typeof AGENT_CLIENTS)[number]>("Claude");
  const [activePrompt, setActivePrompt] = useState<string>(SCENARIOS[0].prompt);
  const [inputValue, setInputValue] = useState<string>("");
  const [filing, setFiling] = useState<ParsedFiling>(() =>
    parsePromptToFiling(SCENARIOS[0].prompt)
  );
  const [stage, setStage] = useState<RunStage>("ready");
  const [expandedTool, setExpandedTool] = useState<"validate" | "checkout" | null>(null);
  const [consentChecked, setConsentChecked] = useState<boolean>(true);
  const [showPdfPreview, setShowPdfPreview] = useState<boolean>(false);

  const timersRef = useRef<number[]>([]);

  function clearTimers() {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }

  useEffect(() => {
    return () => clearTimers();
  }, []);

  function runPrompt(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed) return;

    clearTimers();
    const parsed = parsePromptToFiling(trimmed);
    setActivePrompt(trimmed);
    setFiling(parsed);
    setExpandedTool(null);
    setShowPdfPreview(false);
    setConsentChecked(true);
    setStage("validating");

    const t1 = window.setTimeout(() => {
      setStage("creating_link");
    }, 520);

    const t2 = window.setTimeout(() => {
      setStage("ready");
    }, 1020);

    timersRef.current = [t1, t2];
  }

  function handleFormSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!inputValue.trim()) return;
    runPrompt(inputValue);
    setInputValue("");
  }

  function handleApplePayDemo() {
    if (!consentChecked || stage !== "ready") return;
    clearTimers();
    setStage("transmitting");

    const t = window.setTimeout(() => {
      setStage("accepted");
    }, 850);
    timersRef.current = [t];
  }

  const validateDone = stage !== "validating";
  const checkoutStarted = stage !== "validating";
  const checkoutDone = stage === "ready" || stage === "transmitting" || stage === "accepted";

  return (
    <div className="mx-auto mt-14 w-full max-w-4xl text-left">
      <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#121512]/90 shadow-2xl shadow-black/60 backdrop-blur-xl">
        {/* Top Window Chrome (assistant-ui + Bolt.new style) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-black/40 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-2 w-2 rounded-full bg-volt shadow-[0_0_10px_#99ff4b]" />
            <span className="text-xs font-medium text-white/90">
              TaxHoss · Form 7004 MCP Agent
            </span>
            <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-white/55 sm:inline-block">
              Interactive Preview
            </span>
          </div>

          {/* Client Switcher Pill */}
          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-0.5">
            {AGENT_CLIENTS.map((client) => {
              const active = selectedClient === client;
              return (
                <button
                  key={client}
                  type="button"
                  onClick={() => setSelectedClient(client)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                    active
                      ? "bg-white text-night"
                      : "text-white/55 hover:text-white/90"
                  }`}
                >
                  {client}
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat Thread Body */}
        <div className="space-y-4 p-4 sm:p-6">
          {/* User Message Bubble */}
          <div className="flex justify-end">
            <div className="max-w-2xl rounded-2xl rounded-tr-sm border border-white/10 bg-white/[0.07] px-4 py-3 text-sm leading-relaxed text-white/95">
              <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-white/45">
                You · via {selectedClient}
              </p>
              <p>{activePrompt}</p>
            </div>
          </div>

          {/* Assistant Turn */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-volt/40 bg-volt/10 font-mono text-[10px] font-semibold text-volt">
                74
              </span>
              <span className="text-xs font-medium text-white/80">
                {selectedClient}
              </span>
              <span className="font-mono text-[11px] text-white/40">
                · Connected to mcp.taxhoss.com
              </span>
            </div>

            {/* Collapsible MCP Tool-Call Stack (assistant-ui + Vercel AI Elements pattern) */}
            <div className="ml-0 space-y-2 sm:ml-8">
              {/* Tool 1: validate_7004 */}
              <div className="overflow-hidden rounded-xl border border-white/10 bg-black/35">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedTool(expandedTool === "validate" ? null : "validate")
                  }
                  className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs transition hover:bg-white/[0.03]"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="font-mono text-white/40">
                      {expandedTool === "validate" ? "▾" : "▸"}
                    </span>
                    <code className="font-mono text-volt">validate_7004</code>
                    <span className="truncate font-mono text-[11px] text-white/50">
                      {filing.nameControl} · {filing.formNumber} (Code {filing.formCode})
                    </span>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] ${
                      validateDone
                        ? "bg-volt/15 text-volt"
                        : "animate-pulse bg-white/10 text-white/75"
                    }`}
                  >
                    {validateDone ? "✓ Validated · 140ms" : "Validating..."}
                  </span>
                </button>

                {expandedTool === "validate" && (
                  <div className="border-t border-white/10 bg-black/50 p-3.5 font-mono text-[11px] leading-relaxed text-white/75">
                    <p className="text-[10px] uppercase tracking-wider text-white/40">
                      MCP Tool Result (Stateless · Zero PII Stored)
                    </p>
                    <pre className="mt-1.5 overflow-x-auto text-volt/90">
{JSON.stringify(
  {
    valid: true,
    entity_name: filing.entityName,
    irs_name_control: filing.nameControl,
    ein_format: "valid",
    form_code: filing.formCode,
    return_type: filing.formNumber,
    extended_due_date: filing.extendedDue,
    signature_required: false,
  },
  null,
  2
)}
                    </pre>
                  </div>
                )}
              </div>

              {/* Tool 2: create_checkout_link */}
              {checkoutStarted && (
                <div className="overflow-hidden rounded-xl border border-white/10 bg-black/35">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedTool(expandedTool === "checkout" ? null : "checkout")
                    }
                    className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs transition hover:bg-white/[0.03]"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="font-mono text-white/40">
                        {expandedTool === "checkout" ? "▾" : "▸"}
                      </span>
                      <code className="font-mono text-volt">create_checkout_link</code>
                      <span className="truncate font-mono text-[11px] text-white/50">
                        taxhoss.com/7004/{filing.token}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] ${
                        checkoutDone
                          ? "bg-volt/15 text-volt"
                          : "animate-pulse bg-white/10 text-white/75"
                      }`}
                    >
                      {checkoutDone ? "✓ Link Ready · 95ms" : "Creating link..."}
                    </span>
                  </button>

                  {expandedTool === "checkout" && (
                    <div className="border-t border-white/10 bg-black/50 p-3.5 font-mono text-[11px] leading-relaxed text-white/75">
                      <p className="text-[10px] uppercase tracking-wider text-white/40">
                        Ephemeral 30-Min Checkout Payload
                      </p>
                      <pre className="mt-1.5 overflow-x-auto text-white/85">
{JSON.stringify(
  {
    checkout_url: `https://taxhoss.com/7004/${filing.token}`,
    price_usd: SITE_CONFIG.priceUsd,
    expires_in_seconds: 1800,
    requires_account: false,
    irc_7216_consent_required: true,
  },
  null,
  2
)}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              {/* Assistant Reply + High-Contrast Light Editorial Form 7004 & Apple Pay Card */}
              {checkoutDone && (
                <div className="space-y-3 pt-1">
                  <p className="text-sm leading-relaxed text-white/85">
                    Your <strong className="font-medium text-white">{filing.formNumber}</strong>{" "}
                    extension for{" "}
                    <strong className="font-medium text-white">{filing.entityName}</strong>{" "}
                    passed IRS schema validation. Review your Form 7004 below and tap Apple
                    Pay to transmit directly via IRS MeF:
                  </p>

                  {/* Crisp Light Editorial Tax Document Card inside Dark Chat */}
                  {stage !== "accepted" ? (
                    <div className="overflow-hidden rounded-xl border border-stone60 bg-white text-night shadow-xl">
                      {/* Card Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-borderGrey bg-stone20 px-4 py-3 sm:px-5">
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded bg-night font-mono text-[10px] font-semibold text-white">
                            IRS
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-night">
                              IRS Form 7004 · Ready to e-File
                            </p>
                            <p className="font-mono text-[10px] text-inkMuted">
                              taxhoss.com/7004/{filing.token} · Expires in 30m
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full bg-mint px-2.5 py-0.5 font-mono text-[11px] font-medium text-night">
                          Code {filing.formCode} · 6-Mo Extension
                        </span>
                      </div>

                      {/* Structured Form 7004 Key-Value Grid */}
                      <div className="grid gap-x-6 gap-y-3 p-4 text-xs sm:grid-cols-2 sm:p-5">
                        <div>
                          <span className="block font-mono text-[10px] uppercase tracking-wider text-inkMuted">
                            Entity Name &amp; Name Control
                          </span>
                          <span className="mt-0.5 block font-medium text-night">
                            {filing.entityName}{" "}
                            <span className="ml-1 rounded bg-stone20 px-1.5 py-0.5 font-mono text-[10px] text-forest">
                              {filing.nameControl}
                            </span>
                          </span>
                        </div>
                        <div>
                          <span className="block font-mono text-[10px] uppercase tracking-wider text-inkMuted">
                            EIN · Tax Year
                          </span>
                          <span className="mt-0.5 block font-mono font-medium text-night">
                            {filing.einMasked} · TY {filing.taxYear}
                          </span>
                        </div>
                        <div>
                          <span className="block font-mono text-[10px] uppercase tracking-wider text-inkMuted">
                            Return &amp; Extended Deadline
                          </span>
                          <span className="mt-0.5 block font-medium text-night">
                            {filing.formNumber} →{" "}
                            <span className="text-forest">{filing.extendedDue}</span>
                          </span>
                        </div>
                        <div>
                          <span className="block font-mono text-[10px] uppercase tracking-wider text-inkMuted">
                            Balance Due (Line 8) · Signature
                          </span>
                          <span className="mt-0.5 block font-medium text-night">
                            $0.00 (V1) · Not required
                          </span>
                        </div>
                      </div>

                      {/* Optional Expandable Mini Form 7004 Preview */}
                      {showPdfPreview && (
                        <div className="mx-4 mb-4 rounded-lg border border-borderGrey bg-stone20 p-3.5 font-mono text-[11px] text-night sm:mx-5">
                          <div className="flex items-center justify-between border-b border-borderGrey pb-2">
                            <span className="font-semibold">
                              Form 7004 (Rev. 12-2018) · Dept. of the Treasury — IRS
                            </span>
                            <span className="text-[10px] text-inkMuted">OMB 1545-0233</span>
                          </div>
                          <div className="mt-2.5 grid gap-1.5 text-[11px]">
                            <p>
                              <span className="text-inkMuted">Name:</span> {filing.entityName}
                            </p>
                            <p>
                              <span className="text-inkMuted">Identifying No. (EIN):</span>{" "}
                              {filing.einRaw}
                            </p>
                            <p>
                              <span className="text-inkMuted">Address:</span> {filing.address}
                            </p>
                            <p>
                              <span className="text-inkMuted">Part I, Line 1 Form Code:</span> [
                              {filing.formCode}] ({filing.formNumber}) ·{" "}
                              <span className="text-inkMuted">Line 6–8:</span> $0 / $0 / $0
                            </p>
                          </div>
                        </div>
                      )}

                      {/* IRC §7216 Consent + Action Bar */}
                      <div className="border-t border-borderGrey bg-stone20/70 px-4 py-3.5 sm:px-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="space-y-1.5">
                            <label className="flex cursor-pointer items-center gap-2 text-xs text-inkMuted">
                              <input
                                type="checkbox"
                                checked={consentChecked}
                                onChange={(e) => setConsentChecked(e.target.checked)}
                                className="h-3.5 w-3.5 rounded border-stone60 accent-night"
                              />
                              <span>
                                Accept IRC §7216 self-file transmission consent{" "}
                                <span className="text-night/50">(simulation)</span>
                              </span>
                            </label>
                            <div className="flex items-center gap-3 text-[11px]">
                              <span className="font-semibold text-night">
                                {SITE_CONFIG.priceDisplay}.00 flat
                              </span>
                              <span className="text-inkMuted">No account required</span>
                              <button
                                type="button"
                                onClick={() => setShowPdfPreview((v) => !v)}
                                className="font-medium text-forest underline underline-offset-2 hover:text-night"
                              >
                                {showPdfPreview ? "Hide Form 7004" : "Preview Form 7004"}
                              </button>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={handleApplePayDemo}
                            disabled={!consentChecked || stage === "transmitting"}
                            className="inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-full bg-night px-5 text-xs font-semibold text-white transition hover:bg-forest disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {stage === "transmitting"
                              ? "Transmitting to IRS MeF..."
                              : `Apple Pay ${SITE_CONFIG.priceDisplay}`}
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Post-Click IRS Accepted Receipt State (Simulation) */
                    <div className="overflow-hidden rounded-xl border border-volt/40 bg-white text-night shadow-xl">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-borderGrey bg-mint/60 px-4 py-3 sm:px-5">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-forest text-[11px] font-bold text-volt">
                            ✓
                          </span>
                          <span className="text-xs font-semibold text-night">
                            Form 7004 Accepted · Interactive Demo Simulation
                          </span>
                        </div>
                        <span className="rounded-full bg-night px-2.5 py-0.5 font-mono text-[10px] text-volt">
                          check_status: accepted
                        </span>
                      </div>
                      <div className="p-4 sm:p-5">
                        <div className="grid gap-3 text-xs sm:grid-cols-3">
                          <div>
                            <span className="block font-mono text-[10px] uppercase text-inkMuted">
                              Entity
                            </span>
                            <span className="font-medium text-night">
                              {filing.entityName}
                            </span>
                          </div>
                          <div>
                            <span className="block font-mono text-[10px] uppercase text-inkMuted">
                              IRS Submission ID (Demo)
                            </span>
                            <span className="font-mono font-medium text-night">
                              {filing.submissionId}
                            </span>
                          </div>
                          <div>
                            <span className="block font-mono text-[10px] uppercase text-inkMuted">
                              Extended Due Date
                            </span>
                            <span className="font-medium text-forest">
                              {filing.extendedDue}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-borderGrey pt-3.5">
                          <p className="text-[11px] text-inkMuted">
                            Simulated preview only — live IRS MeF filing opens after IRS
                            certification.
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setStage("ready")}
                              className="rounded-full border border-borderGrey px-3.5 py-1.5 text-xs font-medium text-inkMuted transition hover:border-night hover:text-night"
                            >
                              Replay
                            </button>
                            <a
                              href="#waitlist"
                              className="rounded-full bg-night px-4 py-1.5 text-xs font-medium text-white transition hover:bg-forest"
                            >
                              Join Waitlist for Launch →
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Prompt Chips + 2-Row Composer (v0 / Vercel AI Elements pattern) */}
        <div className="border-t border-white/10 bg-black/35 p-4 sm:p-5">
          {/* Quick Scenario Pills */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-white/40">
              Try a scenario:
            </span>
            {SCENARIOS.map((scenario) => {
              const isCurrent = activePrompt === scenario.prompt;
              return (
                <button
                  key={scenario.id}
                  type="button"
                  onClick={() => runPrompt(scenario.prompt)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition ${
                    isCurrent
                      ? "border-volt/50 bg-volt/10 text-volt"
                      : "border-white/15 bg-white/[0.03] text-white/75 hover:border-white/35 hover:text-white"
                  }`}
                >
                  <span>{scenario.label}</span>
                  <span className="font-mono text-[10px] opacity-65">
                    {scenario.badge}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Interactive Composer Input */}
          <form
            onSubmit={handleFormSubmit}
            className="rounded-xl border border-white/15 bg-[#181b18] p-2.5 transition focus-within:border-volt/50"
          >
            <div className="flex items-center gap-2">
              <label htmlFor="hero-chat-input" className="sr-only">
                Try a Form 7004 prompt with your own entity name and EIN
              </label>
              <input
                id="hero-chat-input"
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder='Try typing: "File Form 7004 for Bluebird Labs Inc, EIN 12-3456789, S-Corp 1120-S"'
                className="min-h-[38px] flex-1 bg-transparent px-2 text-sm text-white placeholder:text-white/40 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Run Form 7004 preview"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-volt text-sm font-bold text-night transition hover:bg-white"
              >
                ↑
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 px-2 pt-2 font-mono text-[10px] text-white/40">
              <span>
                Zero-auth Remote MCP · Click tool pills above to inspect JSON
              </span>
              <span>Simulated preview · No data leaves your browser</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
