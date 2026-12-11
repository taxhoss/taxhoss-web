"use client";

import { useEffect, useRef, useState } from "react";
import { SITE_CONFIG } from "@/lib/config";

type EntityKey = "llc" | "scorp" | "ccorp";

interface SampleEntity {
  key: EntityKey;
  chipLabel: string;
  businessName: string;
  ein: string;
  formName: string;
  formCode: string;
  originalDue: string;
  extendedTo: string;
}

const ENTITIES: Record<EntityKey, SampleEntity> = {
  llc: {
    key: "llc",
    chipLabel: "LLC",
    businessName: "Juniper Supply LLC",
    ein: "84-2917345",
    formName: "Form 1065",
    formCode: "09",
    originalDue: "Mar 15, 2027",
    extendedTo: "Sep 15, 2027",
  },
  scorp: {
    key: "scorp",
    chipLabel: "S-Corp",
    businessName: "Northfield Studio Inc.",
    ein: "92-4410286",
    formName: "Form 1120-S",
    formCode: "25",
    originalDue: "Mar 15, 2027",
    extendedTo: "Sep 15, 2027",
  },
  ccorp: {
    key: "ccorp",
    chipLabel: "C-Corp",
    businessName: "Larkspur Labs Corp.",
    ein: "88-1035572",
    formName: "Form 1120",
    formCode: "12",
    originalDue: "Apr 15, 2027",
    extendedTo: "Oct 15, 2027",
  },
};

const ENTITY_ORDER: EntityKey[] = ["llc", "scorp", "ccorp"];

export function InteractiveTaxChat() {
  // Progressive reveal steps:
  // 0: empty, 1: user bubble, 2: typing dots, 3: bot intro, 4: tool pill running,
  // 5: check 1, 6: check 2, 7: check 3 + tool done, 8: Form 7004 card visible
  const [step, setStep] = useState<number>(0);
  const [selectedKey, setSelectedKey] = useState<EntityKey>("llc");
  const [businessName, setBusinessName] = useState<string>(
    ENTITIES.llc.businessName
  );
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string>("");

  const timersRef = useRef<number[]>([]);

  function clearTimers() {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }

  function runSequence() {
    clearTimers();
    setStep(0);
    setSelectedKey("llc");
    setBusinessName(ENTITIES.llc.businessName);
    setSubmittedRef(null);
    setSubmittedName("");

    const schedule: [number, number][] = [
      [120, 1],
      [620, 2],
      [1280, 3],
      [1950, 4],
      [2550, 5],
      [3000, 6],
      [3450, 7],
      [4050, 8],
    ];

    timersRef.current = schedule.map(([delay, nextStep]) =>
      window.setTimeout(() => setStep(nextStep), delay)
    );
  }

  useEffect(() => {
    runSequence();
    return () => clearTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSelectEntity(key: EntityKey) {
    setSelectedKey(key);
    setBusinessName(ENTITIES[key].businessName);
    if (submittedRef) {
      setSubmittedRef(null);
      setSubmittedName("");
    }
  }

  function handlePayDemo() {
    if (submittedRef) return;
    const cleanName = businessName.trim() || ENTITIES[selectedKey].businessName;
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setSubmittedName(cleanName);
    setSubmittedRef(`#TH-7004-${code}`);
  }

  const activeEntity = ENTITIES[selectedKey];
  const toolDone = step >= 7;

  return (
    <div
      role="region"
      aria-label="Interactive demo conversation"
      className="mx-auto mt-11 max-w-[680px] overflow-hidden rounded-[16px] border border-line bg-canvas text-left shadow-[0_1px_2px_rgba(17,17,17,0.03),0_24px_48px_-24px_rgba(17,17,17,0.10)] sm:mt-16 sm:rounded-[20px]"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5 text-[13px]">
        <span className="font-medium text-ink">AI Agent &rarr; Hosted Review Demo</span>
        <button
          type="button"
          onClick={runSequence}
          className="text-[13px] text-muted transition hover:text-ink"
        >
          Replay
        </button>
      </div>

      {/* Conversation Log */}
      <div className="flex min-h-[420px] flex-col gap-5 px-4 py-5 sm:px-6 sm:py-7">
        {/* 1. User Bubble */}
        {step >= 1 && (
          <div className="th-fade-msg ml-auto max-w-[80%] rounded-[18px] bg-surface px-4 py-2.5 text-[15px] text-ink">
            Prep my LLC&rsquo;s Form 7004 extension?
          </div>
        )}

        {/* 2. Typing Indicator */}
        {step === 2 && (
          <div
            aria-label="Assistant is typing"
            className="flex items-center gap-1.5 py-2"
          >
            <span className="th-typing-1 h-1.5 w-1.5 rounded-full bg-[#c9c9c4]" />
            <span className="th-typing-2 h-1.5 w-1.5 rounded-full bg-[#c9c9c4]" />
            <span className="th-typing-3 h-1.5 w-1.5 rounded-full bg-[#c9c9c4]" />
          </div>
        )}

        {/* 3. Bot Intro */}
        {step >= 3 && (
          <div className="th-fade-msg text-[15px] text-ink">
            Sure &mdash; I&rsquo;ll validate it with TaxHoss and prepare a
            hosted review link on taxhoss.com ({SITE_CONFIG.priceDisplay} flat,
            no account needed).
          </div>
        )}

        {/* 4. Tool Pill + Synced Validation Checklist */}
        {step >= 4 && (
          <div className="th-fade-msg flex flex-col items-start gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2.5 rounded-[10px] border border-line bg-surface px-3 py-2 font-mono text-[12.5px] text-ink">
                <span
                  className={`h-2 w-2 rounded-full ${
                    toolDone ? "bg-accent" : "th-dot-pulse bg-muted"
                  }`}
                />
                <span>taxhoss.validate_7004</span>
              </div>
              {toolDone && (
                <div className="inline-flex items-center gap-2 rounded-[10px] border border-line bg-surface px-3 py-2 font-mono text-[12.5px] text-muted">
                  <span className="h-2 w-2 rounded-full bg-accent" />
                  <span>taxhoss.prepare_filing_draft</span>
                </div>
              )}
            </div>

            <ul className="space-y-1.5 pl-0.5 text-[13.5px] text-muted">
              <li
                className={`th-fade-check flex items-center gap-2 ${
                  step >= 5 ? "opacity-100" : "opacity-0"
                }`}
              >
                <span className="text-accent" aria-hidden="true">
                  ✓
                </span>
                <span>EIN format valid</span>
              </li>
              <li
                className={`th-fade-check flex items-center gap-2 ${
                  step >= 6 ? "opacity-100" : "opacity-0"
                }`}
              >
                <span className="text-accent" aria-hidden="true">
                  ✓
                </span>
                <span>
                  Form code {activeEntity.formCode} &middot;{" "}
                  {activeEntity.formName}
                </span>
              </li>
              <li
                className={`th-fade-check flex items-center gap-2 ${
                  step >= 7 ? "opacity-100" : "opacity-0"
                }`}
              >
                <span className="text-accent" aria-hidden="true">
                  ✓
                </span>
                <span>Tax year 2026 &middot; on time</span>
              </li>
            </ul>
          </div>
        )}

        {/* 5. Form 7004 Summary Card */}
        {step >= 8 && (
          <div className="th-fade-msg mt-1 overflow-hidden rounded-[14px] border border-line bg-canvas">
            {/* Card Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-[18px] py-4">
              <div className="flex items-center gap-2">
                <b className="text-[14px] font-semibold text-ink">
                  Hosted Form 7004 Review
                </b>
                <span className="rounded-full border border-line bg-canvas px-2 py-0.5 font-mono text-[11px] text-muted">
                  taxhoss.com/7004/draft
                </span>
              </div>
              <span className="text-[12.5px] text-muted">
                Automatic extension &middot; 6 months
              </span>
            </div>

            {/* Entity Switcher Pills */}
            <div
              role="group"
              aria-label="Sample entity"
              className="flex flex-wrap gap-1.5 px-[18px] pt-4"
            >
              {ENTITY_ORDER.map((key) => {
                const item = ENTITIES[key];
                const active = selectedKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectEntity(key)}
                    className={`rounded-full border px-3 py-1.5 text-[13px] transition ${
                      active
                        ? "border-ink font-medium text-ink"
                        : "border-line text-muted hover:border-muted/60 hover:text-ink"
                    }`}
                  >
                    {item.chipLabel}
                  </button>
                );
              })}
            </div>

            {/* Editable Business Name */}
            <div className="px-[18px] pt-3.5">
              <label
                htmlFor="biz"
                className="mb-1.5 block text-[12px] text-muted"
              >
                Business name
              </label>
              <input
                id="biz"
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full rounded-[10px] border border-line bg-canvas px-3 py-2.5 text-[14.5px] text-ink transition focus:border-ink focus:outline-none"
              />
            </div>

            {/* Key-Value Spec Rows */}
            <dl className="mx-[18px] mt-4 divide-y divide-line text-[14px]">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted">EIN</dt>
                <dd className="font-mono text-[13px] text-ink">
                  {activeEntity.ein}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted">Return</dt>
                <dd className="font-mono text-[13px] text-ink">
                  {activeEntity.formName} &middot; code {activeEntity.formCode}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted">Original due</dt>
                <dd className="tabular-nums text-ink">
                  {activeEntity.originalDue}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted">Extended to</dt>
                <dd className="tabular-nums text-ink">
                  {activeEntity.extendedTo}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted">Total</dt>
                <dd className="font-mono text-[14px] font-medium text-ink">
                  {SITE_CONFIG.priceDisplay}.00
                </dd>
              </div>
            </dl>

            {/* Apple Pay Action */}
            <div className="flex flex-col gap-2.5 px-[18px] pb-[18px] pt-4">
              <button
                type="button"
                disabled={!!submittedRef}
                onClick={handlePayDemo}
                className={`flex h-12 w-full items-center justify-center rounded-[10px] text-[15px] font-medium text-white transition ${
                  submittedRef
                    ? "cursor-default bg-accent"
                    : "bg-ink hover:bg-ink/90"
                }`}
              >
                {submittedRef
                  ? "Consent logged · Transmitted to IRS (demo)"
                  : `Review & File on taxhoss.com · ${SITE_CONFIG.priceDisplay}`}
              </button>
              <p className="text-center text-[12px] text-muted">
                Payment &amp; IRC &sect;7216 consent happen in your browser on
                taxhoss.com &mdash; never inside AI chat. Demo only.
              </p>
            </div>
          </div>
        )}

        {/* 6. Post-Click IRS Confirmation Message */}
        {submittedRef && (
          <div className="th-fade-msg text-[15px] text-ink">
            Done. The extension for{" "}
            <strong className="font-semibold">{submittedName}</strong> is
            submitted. I&rsquo;ll let you know when the IRS acknowledgment comes
            back &mdash; usually within a few hours.{" "}
            <span className="font-mono text-[13px] text-muted">
              {submittedRef}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
