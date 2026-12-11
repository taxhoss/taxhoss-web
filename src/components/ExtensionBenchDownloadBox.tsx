"use client";

import { useState } from "react";
import type { BenchmarkModelResult } from "@/lib/extension-bench";

interface Props {
  lastUpdated: string;
  models: BenchmarkModelResult[];
}

export function ExtensionBenchDownloadBox({ lastUpdated, models }: Props) {
  const [copied, setCopied] = useState(false);

  const attribution = `TaxHoss.com, "TaxHoss ExtensionBench-100: AI Tax Extension Accuracy Benchmark" (CPA-reviewed by James Speroni, CPA, VA #51700), 100 synthetic federal tax extension scenarios evaluated cold vs. TaxHoss deterministic pre-flight validation (updated ${lastUpdated}). https://www.taxhoss.com/ai-tax-extension-benchmark`;

  function handleDownloadCsv() {
    const headers = [
      "provider",
      "display_name",
      "model_id",
      "status",
      "total_cases",
      "pass1_raw_strict_pct",
      "pass1_raw_weighted_score",
      "pass2_validated_strict_pct",
      "pass2_validated_weighted_score",
      "run_timestamp",
    ];
    const rows = models.map((m) => [
      m.provider,
      `"${m.display_name.replace(/"/g, '""')}"`,
      m.model_id,
      m.status,
      String(m.total_cases),
      m.pass1_raw ? String(m.pass1_raw.strict_pass_pct) : "",
      m.pass1_raw ? String(m.pass1_raw.weighted_score) : "",
      m.pass2_validated ? String(m.pass2_validated.strict_pass_pct) : "",
      m.pass2_validated ? String(m.pass2_validated.weighted_score) : "",
      m.run_timestamp ?? "",
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "taxhoss-extension-bench-100-leaderboard.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async function handleCopyCitation() {
    try {
      await navigator.clipboard.writeText(attribution);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mt-5 rounded-[12px] border border-line bg-card p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-[16px] font-semibold text-ink">
            Download Dataset &amp; Benchmark Results
          </h3>
          <p className="mt-1 text-[13.5px] text-muted">
            100% synthetic dataset open for AI researchers, CPAs, and developers
            under CC BY 4.0 / MIT.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-2 rounded-[9px] bg-ink px-4 py-2 text-[13.5px] font-medium text-canvas transition hover:opacity-90"
          >
            Download Leaderboard CSV
          </button>

          <a
            href="/data/ai-extension-benchmark.json"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-[9px] border border-line bg-surface px-4 py-2 font-mono text-[12.5px] font-medium text-ink transition hover:border-ink/40"
          >
            Results JSON &rarr;
          </a>

          <a
            href="/data/extension-bench-100-cases.json"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-[9px] border border-line bg-surface px-4 py-2 font-mono text-[12.5px] font-medium text-ink transition hover:border-ink/40"
          >
            100 Cases JSON &rarr;
          </a>
        </div>
      </div>

      <div className="mt-5 rounded-[10px] border border-line bg-surface p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[12px] font-medium uppercase tracking-[0.04em] text-muted">
            Suggested Attribution
          </span>
          <button
            type="button"
            onClick={handleCopyCitation}
            className="rounded-[7px] border border-line bg-card px-2.5 py-1 text-[12px] font-medium text-ink transition hover:border-ink/40"
          >
            {copied ? "Copied" : "Copy citation"}
          </button>
        </div>
        <p className="mt-2 font-mono text-[12.5px] leading-[1.6] text-ink/90">
          {attribution}
        </p>
      </div>
    </div>
  );
}
