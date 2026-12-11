"use client";

import { useMemo, useState } from "react";
import {
  STATE_EXTENSION_ROWS,
  type StateConformityType,
} from "@/lib/state-extensions";

type FilterMode = "all" | "high-trap" | StateConformityType;

const FILTER_OPTIONS: { id: FilterMode; label: string }[] = [
  { id: "all", label: "All 50 States + DC" },
  { id: "high-trap", label: "High-Trap States (6)" },
  { id: "auto", label: "Auto-Honors 7004" },
  { id: "separate", label: "Separate State Form" },
  { id: "no-income-tax", label: "No Corp Income Tax" },
];

export function StateConformityTable() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterMode>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STATE_EXTENSION_ROWS.filter((row) => {
      if (filter === "high-trap" && !row.highTrap) return false;
      if (
        filter !== "all" &&
        filter !== "high-trap" &&
        row.conformity !== filter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        row.state.toLowerCase().includes(q) ||
        row.code.toLowerCase().includes(q) ||
        row.separateForm.toLowerCase().includes(q) ||
        row.trap.toLowerCase().includes(q)
      );
    });
  }, [query, filter]);

  return (
    <div>
      {/* Search + Filter Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by state, code, or form (e.g. TX, NY, F-7004)..."
          aria-label="Filter states"
          className="w-full rounded-[10px] border border-line bg-card px-3.5 py-2 text-[14px] text-ink placeholder:text-muted focus:border-accent focus:outline-none sm:max-w-[340px]"
        />
        <div className="flex flex-wrap gap-1.5">
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`rounded-full border px-3 py-1 text-[12.5px] font-medium transition ${
                  active
                    ? "border-ink bg-ink text-canvas"
                    : "border-line bg-canvas text-muted hover:border-ink/25 hover:text-ink"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-3 text-[12.5px] text-muted">
        Showing {filtered.length} of {STATE_EXTENSION_ROWS.length} jurisdictions
        &middot; Tax Year 2026 / 2027 Filing Season &middot; Last CPA-Verified:
        December 11, 2026
      </p>

      {/* Semantic HTML Table */}
      <div className="mt-3 overflow-x-auto rounded-[12px] border border-line bg-card">
        <table className="w-full min-w-[780px] border-collapse text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
              <th className="px-4 py-3">State</th>
              <th className="px-4 py-3">Auto-Honors Form 7004 ($0 Due)?</th>
              <th className="px-4 py-3">Separate State Form Needed?</th>
              <th className="px-4 py-3">Payment / Franchise Tax Trap</th>
              <th className="px-4 py-3">State DOR Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((row) => (
              <tr
                key={row.code}
                className={`align-top ${row.highTrap ? "bg-amber-bg/55" : ""}`}
              >
                <td className="whitespace-nowrap px-4 py-3 font-medium text-ink">
                  {row.state}{" "}
                  <span className="font-mono text-[12px] text-muted">
                    ({row.code})
                  </span>
                </td>
                <td
                  className={`px-4 py-3 font-medium ${
                    row.conformity === "auto"
                      ? "text-accent"
                      : row.conformity === "separate"
                        ? "text-ink"
                        : "text-muted"
                  }`}
                >
                  {row.autoHonorsLabel}
                </td>
                <td className="px-4 py-3 text-ink/85">{row.separateForm}</td>
                <td className="px-4 py-3 text-muted">{row.trap}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <a
                    href={row.dorUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-accent underline-offset-4 hover:underline"
                  >
                    {row.dorLabel} &rarr;
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
