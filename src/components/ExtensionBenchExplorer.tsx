"use client";

import { useState } from "react";
import type { BenchmarkCase } from "@/lib/extension-bench";

interface Props {
  cases: BenchmarkCase[];
}

export function ExtensionBenchExplorer({ cases }: Props) {
  const [selectedTier, setSelectedTier] = useState<"ALL" | "A" | "B" | "C" | "D">("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(cases[0]?.id ?? null);

  const filtered =
    selectedTier === "ALL"
      ? cases
      : cases.filter((c) => c.tier === selectedTier);

  return (
    <div className="mt-4">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(["ALL", "A", "B", "C", "D"] as const).map((tier) => {
          const active = selectedTier === tier;
          const label =
            tier === "ALL"
              ? `All Seed Cases (${cases.length})`
              : `Tier ${tier}`;
          return (
            <button
              key={tier}
              type="button"
              onClick={() => setSelectedTier(tier)}
              className={`rounded-[8px] border px-3 py-1.5 text-[12.5px] font-medium transition ${
                active
                  ? "border-ink bg-ink text-canvas"
                  : "border-line bg-card text-muted hover:border-ink/40 hover:text-ink"
              }`}
            >
              {label}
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
                      {item.seed_ref ? `${item.seed_ref} · ${item.id}` : item.id}
                    </span>
                    <span className="rounded-[6px] border border-accent/25 bg-accent/10 px-2 py-0.5 text-[11.5px] font-medium text-accent">
                      Tier {item.tier}
                    </span>
                    <span className="text-[12px] text-muted">
                      {item.failure_mode}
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
                    CPA-Verified Explanation
                  </p>
                  <p className="mt-1 text-[14px] leading-[1.6] text-ink/90">
                    {item.explanation}
                  </p>

                  <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.04em] text-muted">
                    Deterministic Ground-Truth Key (JSON)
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
