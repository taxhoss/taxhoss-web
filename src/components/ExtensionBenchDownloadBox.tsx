"use client";

import { useState } from "react";
import type { Bench20ModelResult } from "@/lib/extension-bench";

interface Props {
  runDate: string;
  models: Bench20ModelResult[];
}

export function ExtensionBenchDownloadBox({ runDate, models }: Props) {
  const [copied, setCopied] = useState(false);

  const dateShort = runDate.slice(0, 10);
  const attribution = `TaxHoss.com, "AI Tax Extension Preparation & Deterministic MeF Validation: Preliminary Research v1.0 (ExtensionBench-20)" (reviewed by James Speroni, CPA, VA #51700), 20 synthetic federal tax extension pilot scenarios evaluating frontier AI models cold vs. paired with TaxHoss deterministic Form 7004 MeF validation (run ${dateShort}). https://www.taxhoss.com/ai-tax-extension-benchmark`;

  function handleDownloadCsv() {
    const headers = [
      "provider",
      "display_name",
      "model_id",
      "pass1_raw_pct",
      "pass2_validated_pct",
      "lift_pp",
      "core_p1",
      "core_p2",
      "mef_p1",
      "mef_p2",
      "guardrails_p1",
      "guardrails_p2",
    ];
    const rows = models.map((m) => [
      m.provider,
      `"${m.display_name.replace(/"/g, '""')}"`,
      m.model_id,
      String(m.pass1_pct),
      String(m.pass2_pct),
      String(m.lift_pp),
      `${m.by_group.core.pass1}/${m.by_group.core.total}`,
      `${m.by_group.core.pass2}/${m.by_group.core.total}`,
      `${m.by_group.mef.pass1}/${m.by_group.mef.total}`,
      `${m.by_group.mef.pass2}/${m.by_group.mef.total}`,
      `${m.by_group.guardrails.pass1}/${m.by_group.guardrails.total}`,
      `${m.by_group.guardrails.pass2}/${m.by_group.guardrails.total}`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "taxhoss-extension-bench-20-leaderboard.csv";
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
            Download Preliminary v1.0 Dataset &amp; Pilot Results
          </h3>
          <p className="mt-1 text-[13.5px] text-muted">
            100% synthetic, line-by-line audited 20-case pilot dataset open under
            CC BY 4.0 / MIT.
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
            href="/data/ai-extension-benchmark-20.json"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-[9px] border border-line bg-surface px-4 py-2 font-mono text-[12.5px] font-medium text-ink transition hover:border-ink/40"
          >
            Results JSON &rarr;
          </a>

          <a
            href="/data/extension-bench-20-cases.json"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-[9px] border border-line bg-surface px-4 py-2 font-mono text-[12.5px] font-medium text-ink transition hover:border-ink/40"
          >
            20 Cases JSON &rarr;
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
