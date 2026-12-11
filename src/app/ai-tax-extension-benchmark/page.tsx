import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import type { FaqItem } from "@/components/FaqSection";
import { ExtensionBenchExplorer } from "@/components/ExtensionBenchExplorer";
import { ExtensionBenchDownloadBox } from "@/components/ExtensionBenchDownloadBox";
import { SITE_CONFIG } from "@/lib/config";
import {
  BENCHMARK_TIERS,
  RUBRIC_DIMENSIONS,
  loadBenchmarkDataset,
  loadBenchmarkResults,
} from "@/lib/extension-bench";

export const metadata: Metadata = {
  title: "TaxHoss ExtensionBench-100 — AI Tax Extension Accuracy Benchmark",
  description:
    "Reproducible 100-scenario synthetic benchmark measuring how accurately ChatGPT, Claude, Gemini, Muse, and Grok prepare IRS MeF-valid tax extensions cold vs. paired with TaxHoss deterministic validation.",
  alternates: {
    canonical: "/ai-tax-extension-benchmark",
  },
  openGraph: {
    title: "TaxHoss ExtensionBench-100 — AI Tax Extension Accuracy Benchmark",
    description:
      "100 CPA-verified synthetic tax extension scenarios testing Raw AI vs. AI + TaxHoss Validator across Form 7004, Form 4868, Form 8868, Name Controls, MeF schema limits, and IRC §7503 deadlines.",
    url: `${SITE_CONFIG.url}/ai-tax-extension-benchmark`,
  },
};

const FAQS: FaqItem[] = [
  {
    question: "What does TaxHoss ExtensionBench-100 measure?",
    answer:
      "ExtensionBench-100 measures how often frontier AI models generate an IRS Modernized e-File (MeF)-valid federal tax extension payload zero-shot (Pass 1) versus when paired with TaxHoss's stateless pre-flight validator loop (Pass 2, up to 2 repair turns) across 100 synthetic taxpayer scenarios.",
  },
  {
    question: "Why does the benchmark use deterministic grading instead of LLM-as-a-judge?",
    answer:
      "IRS MeF validation is binary and deterministic: a single wrong Part I Return Code, unassigned EIN prefix, mismatched 4-character Business Name Control, or >35-character street line triggers an immediate rejection (such as R0000-900-01). Grading programmatically against a CPA-verified JSON answer key eliminates judge bias and mirrors real IRS processing.",
  },
  {
    question: "Does ExtensionBench-100 contain any real taxpayer data or PII?",
    answer:
      "No. Every business name, individual name, address, and EIN in ExtensionBench-100 is 100% synthetic and created strictly for reproducible evaluation.",
  },
  {
    question: "Why do some model rows show 'Pending Run'?",
    answer:
      "TaxHoss never fabricates, estimates, or extrapolates benchmark scores. A model row remains marked 'Pending Run' until the reproducible CLI runner executes all 100 cases against that provider's pinned API model ID and writes the graded JSON output.",
  },
];

function formatScore(val: number | null | undefined, suffix = "") {
  if (val === null || val === undefined) return "—";
  return `${val.toFixed(1)}${suffix}`;
}

export default function AiTaxExtensionBenchmarkPage() {
  const results = loadBenchmarkResults();
  const dataset = loadBenchmarkDataset();
  const seedCases = dataset.cases.filter((c) => c.seed_ref !== null);
  const completedModels = results.models.filter((m) => m.status === "Completed");

  // Aggregate failure counts across completed models (if any)
  const aggregatedRawFailures: Record<string, number> = {};
  const aggregatedValidatedFailures: Record<string, number> = {};
  for (const m of completedModels) {
    for (const [k, v] of Object.entries(m.pass1_raw?.failure_counts ?? {})) {
      aggregatedRawFailures[k] = (aggregatedRawFailures[k] ?? 0) + v;
    }
    for (const [k, v] of Object.entries(m.pass2_validated?.failure_counts ?? {})) {
      aggregatedValidatedFailures[k] = (aggregatedValidatedFailures[k] ?? 0) + v;
    }
  }

  const datasetJsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "TaxHoss ExtensionBench-100: AI Tax Extension Accuracy Benchmark",
    description:
      "100 synthetic, CPA-verified U.S. federal tax extension word problems and deterministic ground-truth keys evaluating Raw AI vs. AI + TaxHoss deterministic pre-flight validation across frontier LLM providers.",
    url: `${SITE_CONFIG.url}/ai-tax-extension-benchmark`,
    identifier: `${SITE_CONFIG.url}/data/extension-bench-100-cases.json`,
    version: results.version,
    license: "https://creativecommons.org/licenses/by/4.0/",
    datePublished: "2026-12-11",
    dateModified: results.last_updated,
    isAccessibleForFree: true,
    creator: {
      "@type": "Organization",
      name: "TaxHoss",
      url: SITE_CONFIG.url,
    },
    publisher: {
      "@type": "Organization",
      name: "TaxHoss",
      url: SITE_CONFIG.url,
    },
    distribution: [
      {
        "@type": "DataDownload",
        encodingFormat: "application/json",
        contentUrl: `${SITE_CONFIG.url}/data/ai-extension-benchmark.json`,
      },
      {
        "@type": "DataDownload",
        encodingFormat: "application/json",
        contentUrl: `${SITE_CONFIG.url}/data/extension-bench-100-cases.json`,
      },
    ],
  };

  return (
    <ReferenceLayout
      currentPath="/ai-tax-extension-benchmark"
      eyebrow="Original Research & AI Benchmark"
      title="TaxHoss ExtensionBench-100: AI Tax Extension Accuracy Benchmark"
      summary="How often do flagship AI models generate an IRS MeF-valid federal tax extension cold versus when paired with deterministic pre-flight validation? 100 synthetic, CPA-verified scenarios across Form 7004, Form 4868, and Form 8868."
      lastUpdated={results.last_updated}
      datePublished="2026-12-11"
      parentBreadcrumb={{
        label: "Information Hub",
        href: "/information-hub",
      }}
      takeaway="General-purpose LLMs routinely trip over entity routing (default SMLLCs vs. foreign-owned Form 5472 LLCs), 5½-month Form 1041 deadlines, IRS 4-character Business Name Control rules, and MeF character limits. ExtensionBench-100 provides a 100-case deterministic harness proving why 'AI prepares. TaxHoss validates & transmits.' prevents IRS rejections."
      wide
      faqs={FAQS}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetJsonLd) }}
      />

      {/* Status & Data Links Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-line bg-surface px-4 py-3 text-[12.5px] text-muted">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            <strong className="font-medium text-ink">Benchmark Version:</strong>{" "}
            v{results.version}
          </span>
          <span aria-hidden="true" className="hidden text-line sm:inline">
            |
          </span>
          <span>
            <strong className="font-medium text-ink">Run Status:</strong>{" "}
            {completedModels.length === 0
              ? "Harness Verified — Live Model Runs Pending"
              : `${completedModels.length} of ${results.models.length} Models Completed`}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[12px]">
          <a
            href="/data/ai-extension-benchmark.json"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            /data/ai-extension-benchmark.json
          </a>
          <a
            href="/data/extension-bench-100-cases.json"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            /data/extension-bench-100-cases.json
          </a>
        </div>
      </div>

      {/* 4 Headline KPI Stat Cards */}
      <section aria-label="Benchmark overview metrics" className="mt-6">
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-[12px] border border-line bg-card p-4">
            <p className="text-[12px] font-medium text-muted">
              Synthetic Scenarios
            </p>
            <p className="mt-2 font-mono text-[26px] font-semibold tracking-[-0.02em] text-ink">
              {results.total_cases}
            </p>
            <p className="mt-1.5 text-[12px] text-muted">
              4 tiers × 25 cases · 100% fictional data
            </p>
          </div>

          <div className="rounded-[12px] border border-line bg-card p-4">
            <p className="text-[12px] font-medium text-muted">
              Frontier Models Tracked
            </p>
            <p className="mt-2 font-mono text-[26px] font-semibold tracking-[-0.02em] text-accent">
              {results.models.length}
            </p>
            <p className="mt-1.5 text-[12px] text-muted">
              ChatGPT, Claude, Gemini, Muse, Grok
            </p>
          </div>

          <div className="rounded-[12px] border border-line bg-card p-4">
            <p className="text-[12px] font-medium text-muted">
              Grading Method
            </p>
            <p className="mt-2 font-mono text-[26px] font-semibold tracking-[-0.02em] text-ink">
              6-Dim
            </p>
            <p className="mt-1.5 text-[12px] text-muted">
              100% deterministic · 0 LLM-as-a-judge
            </p>
          </div>

          <div className="rounded-[12px] border border-line bg-card p-4">
            <p className="text-[12px] font-medium text-muted">
              Two-Pass Protocol
            </p>
            <p className="mt-2 font-mono text-[26px] font-semibold tracking-[-0.02em] text-ink">
              Cold vs. Loop
            </p>
            <p className="mt-1.5 text-[12px] text-muted">
              Raw zero-shot vs. TaxHoss validator (≤2 turns)
            </p>
          </div>
        </div>
      </section>

      {/* Main Leaderboard: Raw AI vs AI + TaxHoss Validator */}
      <section className="mt-10" aria-labelledby="leaderboard-heading">
        <h2
          id="leaderboard-heading"
          className="font-serif text-[26px] font-medium tracking-[-0.02em] text-ink"
        >
          1. Model Leaderboard: Raw AI vs. AI + TaxHoss Validator
        </h2>
        <p className="mt-2 text-[15px] leading-[1.65] text-muted">
          Every model receives the identical system prompt and 100 synthetic
          taxpayer scenarios at <code className="font-mono text-[13px]">temperature: 0</code>.
          Pass 1 grades the model&apos;s raw zero-shot JSON. Pass 2 feeds
          structured errors and warnings from{" "}
          <Link
            href="/form-7004-api"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            <code className="font-mono text-[13px]">POST /api/v1/7004/validate</code>
          </Link>{" "}
          back to the model for up to 2 repair turns.
        </p>

        {completedModels.length === 0 && (
          <div className="mt-4 rounded-[10px] border border-accent/30 bg-accent/5 px-4 py-3 text-[13.5px] leading-[1.6] text-ink">
            <strong className="font-semibold">Live API Runs Pending:</strong>{" "}
            All 100 ground-truth cases and the deterministic grader have been
            self-tested (100/100 verified against{" "}
            <code className="font-mono text-[12.5px]">validateForm7004</code>).
            Model rows below are intentionally marked{" "}
            <span className="font-mono font-medium">Pending Run</span> until
            live provider API keys are executed—TaxHoss never fabricates or
            estimates accuracy numbers.
          </div>
        )}

        <div className="mt-4 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-semibold uppercase tracking-[0.03em] text-muted">
                <th className="px-4 py-3">Model (Pinned ID)</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Pass 1 Strict %</th>
                <th className="px-4 py-3 text-right">Pass 1 Score</th>
                <th className="px-4 py-3 text-right">Pass 2 Strict %</th>
                <th className="px-4 py-3 text-right">Pass 2 Score</th>
                <th className="px-4 py-3 text-right">Validator Lift</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {results.models.map((m) => {
                const lift =
                  m.pass1_raw && m.pass2_validated
                    ? m.pass2_validated.strict_pass_pct -
                      m.pass1_raw.strict_pass_pct
                    : null;
                return (
                  <tr key={m.key} className="hover:bg-surface/40">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-ink">
                        {m.display_name}
                      </div>
                      <div className="font-mono text-[11.5px] text-muted">
                        {m.provider} · {m.model_id}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11.5px] font-medium ${
                          m.status === "Completed"
                            ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
                            : "border border-line bg-surface text-muted"
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-ink">
                      {formatScore(m.pass1_raw?.strict_pass_pct, "%")}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-muted">
                      {formatScore(m.pass1_raw?.weighted_score, "/100")}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold text-ink">
                      {formatScore(m.pass2_validated?.strict_pass_pct, "%")}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-muted">
                      {formatScore(m.pass2_validated?.weighted_score, "/100")}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold text-accent">
                      {lift === null
                        ? "—"
                        : `${lift >= 0 ? "+" : ""}${lift.toFixed(1)} pp`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Tier A-D Matrix */}
      <section className="mt-10" aria-labelledby="tiers-heading">
        <h2
          id="tiers-heading"
          className="font-serif text-[26px] font-medium tracking-[-0.02em] text-ink"
        >
          2. Scenario Distribution Across Tiers A–D (4 × 25)
        </h2>
        <p className="mt-2 text-[15px] leading-[1.65] text-muted">
          The 100 scenarios are balanced evenly across four tax-compliance
          difficulty tiers, isolating where general-purpose models succeed vs.
          where they hallucinate IRS rules or fail MeF XSD validation.
        </p>

        <div className="mt-4 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-semibold uppercase tracking-[0.03em] text-muted">
                <th className="px-4 py-3">Tier</th>
                <th className="px-4 py-3 text-center">Cases</th>
                <th className="px-4 py-3">Focus Area</th>
                <th className="px-4 py-3">Key Failure Modes Tested</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {BENCHMARK_TIERS.map((t) => (
                <tr key={t.tier}>
                  <td className="px-4 py-3.5 font-semibold text-ink whitespace-nowrap">
                    Tier {t.tier}. {t.name}
                  </td>
                  <td className="px-4 py-3.5 text-center font-mono text-ink">
                    {t.cases}
                  </td>
                  <td className="px-4 py-3.5 text-ink/90">{t.focus}</td>
                  <td className="px-4 py-3.5 text-muted leading-[1.55]">
                    {t.traps}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Per-Model Tier Breakdown */}
        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[11.5px] font-semibold uppercase tracking-[0.03em] text-muted">
                <th className="px-4 py-2.5">Model (Pass 1 &rarr; Pass 2 Strict %)</th>
                <th className="px-4 py-2.5 text-right">Tier A (Core)</th>
                <th className="px-4 py-2.5 text-right">Tier B (Routing)</th>
                <th className="px-4 py-2.5 text-right">Tier C (MeF / NC)</th>
                <th className="px-4 py-2.5 text-right">Tier D (Fiscal / Late)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {results.models.map((m) => (
                <tr key={`${m.key}-tiers`}>
                  <td className="px-4 py-3 font-medium text-ink">
                    {m.display_name}
                  </td>
                  {(["A", "B", "C", "D"] as const).map((tier) => {
                    const p1 = m.pass1_raw?.by_tier?.[tier]?.strict_pass_pct;
                    const p2 =
                      m.pass2_validated?.by_tier?.[tier]?.strict_pass_pct;
                    return (
                      <td
                        key={tier}
                        className="px-4 py-3 text-right font-mono text-muted"
                      >
                        {p1 === undefined || p2 === undefined
                          ? "Pending Run"
                          : `${p1.toFixed(0)}% → ${p2.toFixed(0)}%`}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Top Failure Modes & 6-Dimension Rubric */}
      <section className="mt-10" aria-labelledby="rubric-heading">
        <h2
          id="rubric-heading"
          className="font-serif text-[26px] font-medium tracking-[-0.02em] text-ink"
        >
          3. Deterministic 6-Dimension Rubric &amp; Failure Modes
        </h2>
        <p className="mt-2 text-[15px] leading-[1.65] text-muted">
          Every output is scored on two metrics: a binary{" "}
          <strong className="font-medium text-ink">Strict IRS-Ready Pass (0 or 1)</strong>{" "}
          requiring 100/100 across all six checks, plus a granular{" "}
          <strong className="font-medium text-ink">Weighted Accuracy Score (0–100)</strong>{" "}
          pinpointing exact failure dimensions.
        </p>

        <div className="mt-4 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-semibold uppercase tracking-[0.03em] text-muted">
                <th className="px-4 py-3">Grading Dimension</th>
                <th className="px-4 py-3 text-center">Weight</th>
                <th className="px-4 py-3">Deterministic Check</th>
                <th className="px-4 py-3 text-right">
                  Observed Failures (P1 &rarr; P2)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {RUBRIC_DIMENSIONS.map((dim) => (
                <tr key={dim.key}>
                  <td className="px-4 py-3.5 font-semibold text-ink">
                    {dim.label}
                  </td>
                  <td className="px-4 py-3.5 text-center font-mono text-ink">
                    {dim.weight} pts
                  </td>
                  <td className="px-4 py-3.5 text-muted leading-[1.55]">
                    {dim.check}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-muted">
                    {completedModels.length === 0
                      ? "Pending Run"
                      : `${aggregatedRawFailures[dim.key] ?? 0} → ${aggregatedValidatedFailures[dim.key] ?? 0}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Sample Word Problems */}
      <section className="mt-10" aria-labelledby="samples-heading">
        <h2
          id="samples-heading"
          className="font-serif text-[26px] font-medium tracking-[-0.02em] text-ink"
        >
          4. CPA-Verified Sample Scenarios &amp; Ground-Truth Keys
        </h2>
        <p className="mt-2 text-[15px] leading-[1.65] text-muted">
          Explore the 10 canonical seed scenarios (
          <code className="font-mono text-[13px]">S01–S10</code>) from the
          100-case dataset. Click any scenario to inspect the exact word
          problem, CPA explanation, and deterministic JSON ground truth.
        </p>
        <ExtensionBenchExplorer cases={seedCases} />
      </section>

      {/* Methodology & Reproducibility */}
      <section className="mt-10" aria-labelledby="methodology-heading">
        <h2
          id="methodology-heading"
          className="font-serif text-[26px] font-medium tracking-[-0.02em] text-ink"
        >
          5. Methodology &amp; Reproducibility Guardrails
        </h2>
        <div className="mt-4 space-y-3 rounded-[12px] border border-line bg-card p-5 text-[14.5px] leading-[1.65] text-ink/90 sm:p-6">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="font-semibold text-ink">
                Pinned Model IDs &amp; Parameters:
              </strong>{" "}
              Every run logs the exact provider model identifier, temperature (
              <code className="font-mono text-[13px]">0</code>), and UTC
              timestamp. Web search is disabled for the baseline track so raw
              parametric accuracy is isolated.
            </li>
            <li>
              <strong className="font-semibold text-ink">
                100% Synthetic Data:
              </strong>{" "}
              Zero real taxpayer names, addresses, or EINs appear anywhere in
              the dataset. All 100 ground-truth keys are verified
              programmatically against{" "}
              <Link
                href="/form-7004-checker"
                className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
              >
                TaxHoss&apos;s Form 7004 MeF validator
              </Link>{" "}
              so the answer key itself has zero schema bugs.
            </li>
            <li>
              <strong className="font-semibold text-ink">
                Open CLI Reproduction:
              </strong>{" "}
              Verify the 100-case answer key locally without spending API
              credits, or run live evaluations across configured provider keys:
            </li>
          </ul>
          <pre className="mt-3 overflow-x-auto rounded-[8px] border border-line bg-surface p-3.5 font-mono text-[12.5px] leading-[1.6] text-ink">
{`# 1. Verify all 100 ground-truth cases against src/lib/form7004.ts
node scripts/test-extension-bench-key.mjs
node scripts/run-extension-bench.mjs --validate-key

# 2. Run live Pass 1 + Pass 2 evaluations across frontier providers
OPENAI_API_KEY=... ANTHROPIC_API_KEY=... GEMINI_API_KEY=... MUSE_API_KEY=... XAI_API_KEY=... \\
  node scripts/run-extension-bench.mjs --models=openai,anthropic,gemini,muse,xai`}
          </pre>
        </div>
      </section>

      {/* Download & Attribution Box */}
      <section className="mt-8" aria-label="Download benchmark data">
        <ExtensionBenchDownloadBox
          lastUpdated={results.last_updated}
          models={results.models}
        />
      </section>
    </ReferenceLayout>
  );
}
