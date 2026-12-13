"use client";

import { useState } from "react";
import type { Bench20Case } from "@/lib/extension-bench";

interface Props {
  cases: Bench20Case[];
}

export function ExtensionBenchExplorer({ cases }: Props) {
  const [selectedGroup, setSelectedGroup] = useState<
    "all" | "core" | "mef" | "guardrails"
  >("all");
  const [expandedId, setExpandedId] = useState<string | null>(
    cases[0]?.id ?? null
  );

  const filtered =
    selectedGroup === "all"
      ? cases
      : cases.filter((c) => c.group === selectedGroup);

  return (
    <div className="mt-4">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(
          [
            { key: "all", label: `All 20 Scenarios (${cases.length})` },
            { key: "core", label: "Core Form 7004 (8)" },
            { key: "mef", label: "MeF Schema & Name Control (8)" },
            { key: "guardrails", label: "Guardrails (4)" },
          ] as const
        ).map((tab) => {
          const active = selectedGroup === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSelectedGroup(tab.key)}
              className={`rounded-[8px] border px-3 py-1.5 text-[12.5px] font-medium transition ${
                active
                  ? "border-ink bg-ink text-canvas"
                  : "border-line bg-card text-muted hover:border-ink/40 hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {filtered.map((item) => {
          const isOpen = expandedId === item.id;
          return (
            <div
              key={item.id}
              className="overflow-hidden rounded-[12px] border border-line bg-card"
            >
              <button
                type="button"
                onClick={() => setExpandedId(isOpen ? null : item.id)}
                className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition hover:bg-surface/60"
                aria-expanded={isOpen}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-[6px] border border-line bg-surface px-2 py-0.5 font-mono text-[11.5px] font-semibold text-ink">
                      {item.id}
                    </span>
                    <span className="rounded-[6px] border border-accent/25 bg-accent/10 px-2 py-0.5 text-[11.5px] font-medium text-accent">
                      {item.group_name}
                    </span>
                  </div>
                  <h3 className="mt-2 text-[15.5px] font-semibold text-ink">
                    {item.title}
                  </h3>
                </div>
                <span
                  aria-hidden="true"
                  className="mt-1 shrink-0 font-mono text-[13px] text-muted"
                >
                  {isOpen ? "−" : "+"}
                </span>
              </button>

              {isOpen && (
                <div className="border-t border-line bg-surface/50 px-5 py-4">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.04em] text-muted">
                    Word Problem Prompt
                  </p>
                  <p className="mt-1.5 rounded-[8px] border border-line bg-card p-3.5 text-[14px] leading-[1.6] text-ink">
                    &ldquo;{item.prompt}&rdquo;
                  </p>

                  <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.04em] text-muted">
                    IRS Rule Rationale
                  </p>
                  <p className="mt-1 text-[14px] leading-[1.6] text-ink/90">
                    {item.rationale}
                  </p>

                  <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.04em] text-muted">
                    Expected Ground-Truth Key (JSON)
                  </p>
                  <pre className="mt-1.5 overflow-x-auto rounded-[8px] border border-line bg-card p-3.5 font-mono text-[12px] leading-[1.55] text-ink">
                    {JSON.stringify(item.expected, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
