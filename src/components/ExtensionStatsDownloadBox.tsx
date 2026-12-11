"use client";

import { useState } from "react";
import {
  IRS_EXTENSION_FORECAST,
  buildForecastCsv,
} from "@/lib/irs-extension-forecast";

const ATTRIBUTION_SNIPPET = `TaxHoss.com, "2026–2027 U.S. Tax Extension Forecast & IRS Filing Statistics" (CPA-reviewed by James Speroni, CPA, VA #51700), compiled from IRS SOI Publication 6186 (Rev. 12-2025), IRS Publication 6187-A, IRS Data Book, and U.S. Census Bureau Business Formation Statistics (updated ${IRS_EXTENSION_FORECAST.lastUpdated}). https://www.taxhoss.com/irs-extension-statistics`;

export function ExtensionStatsDownloadBox() {
  const [copied, setCopied] = useState(false);

  function handleDownloadCsv() {
    const csv = buildForecastCsv(IRS_EXTENSION_FORECAST);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "taxhoss-irs-extension-forecast-2026-2027.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async function handleCopyCitation() {
    try {
      await navigator.clipboard.writeText(ATTRIBUTION_SNIPPET);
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
            Cite or Download This Data
          </h3>
          <p className="mt-1 text-[13.5px] text-muted">
            Open for journalists, CPAs, and AI researchers under CC BY 4.0 with
            attribution.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-2 rounded-[9px] bg-ink px-4 py-2 text-[13.5px] font-medium text-canvas transition hover:opacity-90"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M8 2.5V10.5M5 7.5L8 10.5L11 7.5M3 13H13" />
            </svg>
            Download CSV
          </button>

          <a
            href="/data/irs-extension-forecast.json"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-[9px] border border-line bg-surface px-4 py-2 font-mono text-[13px] font-medium text-ink transition hover:border-ink/40"
          >
            View Raw JSON
            <span aria-hidden="true">&rarr;</span>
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
          {ATTRIBUTION_SNIPPET}
        </p>
      </div>
    </div>
  );
}
