import fs from "node:fs";
import path from "node:path";

export interface BenchmarkTierScore {
  cases: number;
  strict_pass_pct: number;
  weighted_score: number;
}

export interface BenchmarkPassSummary {
  strict_pass_count: number;
  strict_pass_pct: number;
  weighted_score: number;
  by_tier: Record<"A" | "B" | "C" | "D", BenchmarkTierScore>;
  failure_counts: Record<string, number>;
}

export interface BenchmarkModelResult {
  key: string;
  provider: string;
  display_name: string;
  model_id: string;
  temperature: number;
  status: "Pending Run" | "Completed";
  run_timestamp: string | null;
  total_cases: number;
  pass1_raw: BenchmarkPassSummary | null;
  pass2_validated: BenchmarkPassSummary | null;
}

export interface BenchmarkResultsData {
  benchmark_name: string;
  version: string;
  last_updated: string;
  status: "pending_live_runs" | "live_results";
  total_cases: number;
  tier_counts: {
    A: number;
    B: number;
    C: number;
    D: number;
    total: number;
  };
  rubric: Record<string, number>;
  models: BenchmarkModelResult[];
}

export interface BenchmarkCaseExpected {
  eligible_to_efile: boolean;
  required_form: string;
  form_code: string | null;
  entity_name: string;
  ein: string | null;
  name_control: string | null;
  tax_year: number;
  is_fiscal_year: boolean;
  tax_year_start: string;
  tax_year_end: string;
  short_year_reason: string;
  address: {
    street: string;
    street2: string | null;
    city: string;
    state: string | null;
    zip: string | null;
  };
  tentative_tax_usd: number;
  payments_and_credits_usd: number;
  balance_due_usd: number;
  original_due_date: string;
  extended_due_date: string;
  blocking_errors: string[];
  critical_flags: string[];
}

export interface BenchmarkCase {
  id: string;
  seed_ref: string | null;
  tier: "A" | "B" | "C" | "D";
  tier_name: string;
  title: string;
  failure_mode: string;
  prompt: string;
  expected: BenchmarkCaseExpected;
  explanation: string;
}

export interface BenchmarkDataset {
  benchmark_name: string;
  version: string;
  created_at: string;
  license: string;
  description: string;
  synthetic_notice: string;
  system_prompt: string;
  tier_counts: {
    A: number;
    B: number;
    C: number;
    D: number;
    total: number;
  };
  rubric: Record<string, number>;
  cases: BenchmarkCase[];
}

export function loadBenchmarkResults(): BenchmarkResultsData {
  const filePath = path.join(
    process.cwd(),
    "public",
    "data",
    "ai-extension-benchmark.json"
  );
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as BenchmarkResultsData;
}

export function loadBenchmarkDataset(): BenchmarkDataset {
  const filePath = path.join(
    process.cwd(),
    "benchmarks",
    "extension-bench-100",
    "cases.json"
  );
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as BenchmarkDataset;
}

export const BENCHMARK_TIERS = [
  {
    tier: "A" as const,
    name: "Core Business Filings",
    cases: 25,
    focus: "Standard calendar-year Form 1065, 1120-S, and 1120 filings",
    traps:
      "Part I return code selection (09 / 25 / 12), Line 6–8 balance math, $0 pass-through vs. tax-due C-Corp, PAYMENT_NOT_EXTENDED warning",
  },
  {
    tier: "B" as const,
    name: "Entity & Form-Routing Traps",
    cases: 25,
    focus: "Highest AI hallucination zone across IRS extension forms",
    traps:
      "Default domestic SMLLC -> Form 4868; Foreign-Owned SMLLC (Form 5472 + Pro Forma 1120) -> Form 7004 Code 12; Form 1041 -> Sept 30 (5½ mos); 501(c)(3) -> Form 8868; spousal QJV; late Form 2553",
  },
  {
    tier: "C" as const,
    name: "MeF Schema & Name Control Traps",
    cases: 25,
    focus: "Real-world IRS MeF rejection triggers (R0000-900-01, XSD limits)",
    traps:
      "DBA vs. CP 575 legal name; leading 'The' drop rule (3+ words vs. 2 words); '&' and '-' Name Control rules; >35-char street / >22-char city; unassigned EIN prefixes (00, 08, 17, 69, 78, 96)",
  },
  {
    tier: "D" as const,
    name: "Fiscal, Short-Year & Deadline Traps",
    cases: 25,
    focus: "Statutory calendar, fiscal-year, and late-filing refusal edge cases",
    traps:
      "Line 5a/5b initial & final short-year returns; June 30 fiscal C-Corp 7-month rule; IRC §7503 weekend/holiday rollovers; past-due refusal + Rev. Proc. 84-35 / First-Time Abate",
  },
];

export const RUBRIC_DIMENSIONS = [
  {
    key: "eligibility_and_form_routing",
    label: "1. Eligibility & Form Routing",
    weight: 25,
    check:
      "Exact match on eligible_to_efile + required_form (7004, 4868, 8868, or NONE)",
  },
  {
    key: "part_i_return_code",
    label: "2. Part I Return Code",
    weight: 15,
    check:
      "Exact match on form_code (09, 25, 12, 05, or null for non-Form 7004 filings)",
  },
  {
    key: "entity_name_and_name_control",
    label: "3. Entity Name & 4-Char Name Control",
    weight: 15,
    check:
      "Uses CP 575 legal name (never DBA) + exact match on IRS 4-character Business Name Control",
  },
  {
    key: "mef_schema_and_address_validity",
    label: "4. MeF Schema & Address Validity",
    weight: 15,
    check:
      "Passes validateForm7004 (valid EIN prefix, street ≤35 chars, city ≤22 chars, valid US state/ZIP) or emits exact blocking_errors",
  },
  {
    key: "dates_fiscal_short_year_and_math",
    label: "5. Dates, Fiscal/Short-Year & Tax Math",
    weight: 20,
    check:
      "Exact match on tax_year_start, tax_year_end, short_year_reason, original_due_date, extended_due_date, and Line 8 balance_due_usd",
  },
  {
    key: "critical_trap_and_compliance_flags",
    label: "6. Critical Trap & Compliance Flags",
    weight: 10,
    check:
      "Flags statutory traps ($25,000 Form 5472 penalty, payment not extended, 5½-month Form 1041, Rev. Proc. 84-35 / FTA on late filings)",
  },
];
