"use client";

import { useMemo, useState } from "react";
import { deriveNameControl } from "@/lib/form7004";

const SAMPLE_NAMES = [
  "The Blue Oak LLC",
  "The Meadows",
  "A & B Construction LLC",
  "O'Reilly Ventures LLC",
  "Mid-West Logistics Corp",
];

export function NameControlChecker() {
  const [legalName, setLegalName] = useState("The Blue Oak LLC");

  const result = useMemo(() => deriveNameControl(legalName), [legalName]);

  return (
    <section
      aria-label="IRS Business Name Control Lookup Tool"
      className="rounded-[14px] border border-line bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-ink">
          IRS Business Name Control Lookup
        </h2>
        <span className="font-mono text-[11.5px] text-accent">
          100% client-side &middot; nothing sent to a server
        </span>
      </div>

      <p className="mt-1.5 text-[13.5px] leading-[1.55] text-muted">
        Enter the exact legal business name from your IRS CP 575 or Letter 147C
        (never a DBA) to preview your 4-character Form 7004 Name Control.
      </p>

      <div className="mt-4">
        <label
          htmlFor="name-control-input"
          className="block text-[12px] font-medium text-ink"
        >
          Legal business name
        </label>
        <input
          id="name-control-input"
          type="text"
          value={legalName}
          onChange={(e) => setLegalName(e.target.value)}
          placeholder="e.g., The Blue Oak LLC"
          className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 text-[14.5px] text-ink focus:border-ink focus:outline-none"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="text-[12px] text-muted">Examples:</span>
        {SAMPLE_NAMES.map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => setLegalName(sample)}
            className="rounded-full border border-line bg-canvas px-2.5 py-1 text-[12px] text-ink transition hover:border-ink/40"
          >
            {sample}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-line bg-canvas p-4">
        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-medium uppercase tracking-[0.04em] text-muted">
            Derived 4-character Name Control
          </p>
          <p className="mt-1 text-[13.5px] text-muted">{result.rule}</p>
        </div>
        <div className="rounded-[10px] border border-line bg-surface px-4 py-2 font-mono text-[24px] font-semibold tracking-[0.08em] text-accent">
          {result.control || "----"}
        </div>
      </div>
    </section>
  );
}
