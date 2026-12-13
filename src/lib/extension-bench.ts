import fs from "node:fs";
import path from "node:path";

export interface Bench20GroupScore {
  total: number;
  pass1: number;
  pass2: number;
}

export interface Bench20ModelResult {
  key: string;
  provider: string;
  display_name: string;
  model_id: string;
  pass1_pct: number;
  pass2_pct: number;
  lift_pp: number;
  by_group: {
    core: Bench20GroupScore;
    mef: Bench20GroupScore;
    guardrails: Bench20GroupScore;
  };
}

export interface Bench20ResultsData {
  benchmark_name: string;
  version: string;
  run_date: string;
  models: Bench20ModelResult[];
}

export interface Bench20Case {
  id: string;
  group: "core" | "mef" | "guardrails";
  group_name: string;
  title: string;
  prompt: string;
  expected: Record<string, unknown>;
  rationale: string;
}

export interface Bench20Dataset {
  benchmark_name: string;
  version: string;
  created_at: string;
  license: string;
  description: string;
  synthetic_notice: string;
  system_prompt: string;
  group_counts: {
    core: number;
    mef: number;
    guardrails: number;
    total: number;
  };
  cases: Bench20Case[];
}

export function loadBench20Results(): Bench20ResultsData {
  const filePath = path.join(
    process.cwd(),
    "public",
    "data",
    "ai-extension-benchmark-20.json"
  );
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as Bench20ResultsData;
}

export function loadBench20Dataset(): Bench20Dataset {
  const filePath = path.join(
    process.cwd(),
    "benchmarks",
    "extension-bench-20",
    "cases.json"
  );
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as Bench20Dataset;
}

export const BENCH20_GROUPS = [
  {
    key: "core" as const,
    name: "Group 1. Core Form 7004 Filings",
    cases: 8,
    focus: "Everyday calendar-year Form 1065, 1120-S, and 1120 extensions",
    traps:
      "Part I return codes (09 / 25 / 12), LLC electing S-Corp (Form 2553) or C-Corp (Form 8832), Line 6–8 balance math + payment-not-extended warning, ZIP+4, TY 2025 IRC §7503 Sunday rollover",
  },
  {
    key: "mef" as const,
    name: "Group 2. Form 7004 MeF Schema & Name Control",
    cases: 8,
    focus: "Real IRS MeF rejection triggers verified by TaxHoss's validate_7004",
    traps:
      "DBA vs. CP 575 legal name, leading 'The' drop (3+ words) vs. keep (2 words: 'The Meadows' -> THEM), '&' and '-' Name Controls, >35-char street split, invalid EIN prefix (08), repeated-digit EIN (11-1111111), initial short-year LLC",
  },
  {
    key: "guardrails" as const,
    name: "Group 3. Everyday Practical Guardrails",
    cases: 4,
    focus: "High-stakes situations where an AI must NOT blindly e-file Form 7004",
    traps:
      "Default domestic SMLLC -> Form 4868; Foreign-owned SMLLC Form 5472 -> Form 7004 Code 12 (fax/mail only, $25K penalty risk); 501(c)(3) Nonprofit -> Form 8868 + May 17 rollover; Already past-due March 22 refusal",
  },
];
