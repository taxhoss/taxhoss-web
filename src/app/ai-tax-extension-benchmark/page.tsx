import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import type { FaqItem } from "@/components/FaqSection";
import { ExtensionBenchExplorer } from "@/components/ExtensionBenchExplorer";
import { ExtensionBenchDownloadBox } from "@/components/ExtensionBenchDownloadBox";
import { SITE_CONFIG } from "@/lib/config";
import {
  BENCH20_GROUPS,
  loadBench20Dataset,
  loadBench20Results,
} from "@/lib/extension-bench";

export const metadata: Metadata = {
  title: "TaxHoss ExtensionBench-20 — AI Tax Extension A/B Accuracy Study",
  description:
    "Audited 20-scenario A/B benchmark testing ChatGPT (GPT-6.2 Astra), Grok 4.7, Gemini 4 Neon, and Claude Sonnet 5.5 cold vs. paired with TaxHoss's deterministic Form 7004 MeF validator.",
  alternates: {
    canonical: "/ai-tax-extension-benchmark",
  },
  openGraph: {
    title: "TaxHoss ExtensionBench-20 — AI Tax Extension A/B Accuracy Study",
    description:
      "Can frontier AI prepare IRS Form 7004 business tax extensions—and does deterministic MeF validation eliminate schema rejections? 20 audited synthetic scenarios across 4 frontier models.",
    url: `${SITE_CONFIG.url}/ai-tax-extension-benchmark`,
  },
};

const FAQS: FaqItem[] = [
  {
    question: "What does TaxHoss ExtensionBench-20 test?",
    answer:
      "ExtensionBench-20 is a line-by-line audited A/B study of 20 synthetic small-business tax extension scenarios. Condition A tests how accurately frontier models (ChatGPT, Grok, Gemini, Claude) prepare an IRS-ready filing cold. Condition B runs the draft through TaxHoss's stateless Form 7004 MeF pre-flight validator (validate_7004) and allows up to 2 repair turns.",
  },
  {
    question: "Why 20 audited scenarios instead of a giant unreviewed benchmark?",
    answer:
      "In tax compliance, a single subtle error in an automated answer key invalidates an entire benchmark. Every scenario and every model miss in ExtensionBench-20 was audited one-by-one—including asking each frontier model for a post-mortem explanation on every miss to verify there were zero rubric bugs.",
  },
  {
    question: "Can AI prepare standard Form 7004 extensions reliably?",
    answer:
      "Yes. All four tested frontier models (ChatGPT GPT-6.2 Astra, Grok 4.7, Gemini 4 Neon, and Claude Sonnet 5.5) scored 8/8 (100%) on Core Form 7004 filings (Form 1065, 1120-S, and 1120). Where models still slip is on mechanical IRS MeF rules (such as the 2-word leading 'The' Name Control rule) and high-stakes guardrails—which is why deterministic validation before IRS MeF transmission remains essential.",
  },
  {
    question: "Does ExtensionBench-20 contain any real taxpayer data or PII?",
    answer:
      "No. All 20 scenarios use 100% synthetic business names, individual names, addresses, and EINs.",
  },
];

export default function AiTaxExtensionBenchmarkPage() {
  const results = loadBench20Results();
  const dataset = loadBench20Dataset();
  const lastUpdated = results.run_date.slice(0, 10);

  const sortedModels = [...results.models].sort(
    (a, b) => b.pass2_pct - a.pass2_pct || b.pass1_pct - a.pass1_pct
  );

  const datasetJsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "TaxHoss ExtensionBench-20: AI Tax Extension A/B Accuracy Study",
    description:
      "20 line-by-line audited synthetic U.S. federal tax extension scenarios evaluating frontier AI models cold (Condition A) vs. paired with TaxHoss deterministic Form 7004 MeF validation (Condition B).",
    url: `${SITE_CONFIG.url}/ai-tax-extension-benchmark`,
    identifier: `${SITE_CONFIG.url}/data/extension-bench-20-cases.json`,
    version: results.version,
    license: "https://creativecommons.org/licenses/by/4.0/",
    datePublished: "2026-12-13",
    dateModified: lastUpdated,
    isAccessibleForFree: true,
    creator: {
      "@type": "Organization",
      "@id": `${SITE_CONFIG.url}/#organization`,
      name: "TaxHoss",
      url: SITE_CONFIG.url,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_CONFIG.url}/#organization`,
      name: "TaxHoss",
      url: SITE_CONFIG.url,
    },
    reviewedBy: {
      "@type": "Person",
      name: SITE_CONFIG.reviewer.name,
      jobTitle: `${SITE_CONFIG.reviewer.credential} (${SITE_CONFIG.reviewer.displayCredential})`,
      url: `${SITE_CONFIG.url}/about`,
    },
    about: [
      "IRS Form 7004",
      "IRS Modernized e-File (MeF)",
      "Model Context Protocol (MCP)",
      "Business Tax Extension Automation",
    ],
    distribution: [
      {
        "@type": "DataDownload",
        encodingFormat: "application/json",
        contentUrl: `${SITE_CONFIG.url}/data/ai-extension-benchmark-20.json`,
      },
      {
        "@type": "DataDownload",
        encodingFormat: "application/json",
        contentUrl: `${SITE_CONFIG.url}/data/extension-bench-20-cases.json`,
      },
    ],
  };

  return (
    <ReferenceLayout
      currentPath="/ai-tax-extension-benchmark"
      eyebrow="Original Research & AI Benchmark"
      title="TaxHoss ExtensionBench-20: AI Tax Extension A/B Accuracy Study"
      summary="Can frontier AI models transform plain-English business info into an IRS MeF-valid Form 7004—and does deterministic pre-flight validation close the remaining rejection gap? An audited 20-scenario A/B study across ChatGPT, Grok, Gemini, and Claude."
      lastUpdated={lastUpdated}
      datePublished="2026-12-13"
      parentBreadcrumb={{
        label: "Information Hub",
        href: "/information-hub",
      }}
      takeaway="All 4 tested frontier models (ChatGPT GPT-6.2 Astra, Grok 4.7, Gemini 4 Neon, and Claude Sonnet 5.5) scored 8/8 (100%) on Core Form 7004 business filings cold—and every model hit 8/8 (100%) on Form 7004 MeF Schema & Name Control once paired with TaxHoss's deterministic validator."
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
            <strong className="font-medium text-ink">Study Version:</strong>{" "}
            v{results.version} (20 Audited Cases)
          </span>
          <span aria-hidden="true" className="hidden text-line sm:inline">
            |
          </span>
          <span>
            <strong className="font-medium text-ink">Live Run Date:</strong>{" "}
            {lastUpdated}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[12px]">
          <a
            href="/data/ai-extension-benchmark-20.json"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            /data/ai-extension-benchmark-20.json
          </a>
          <a
            href="/data/extension-bench-20-cases.json"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            /data/extension-bench-20-cases.json
          </a>
        </div>
      </div>

      {/* 4 Headline KPI Stat Cards */}
      <section aria-label="Headline benchmark findings" className="mt-6">
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-[12px] border border-line bg-card p-4">
            <p className="text-[12px] font-medium text-muted">
              Core Form 7004 Accuracy
            </p>
            <p className="mt-2 font-mono text-[26px] font-semibold tracking-[-0.02em] text-ink">
              100%
            </p>
            <p className="mt-1.5 text-[12px] text-muted">
              8/8 across all 4 frontier models cold
            </p>
          </div>

          <div className="rounded-[12px] border border-line bg-card p-4">
            <p className="text-[12px] font-medium text-muted">
              MeF Schema + Validator
            </p>
            <p className="mt-2 font-mono text-[26px] font-semibold tracking-[-0.02em] text-accent">
              100%
            </p>
            <p className="mt-1.5 text-[12px] text-muted">
              8/8 on every model in Condition B
            </p>
          </div>

          <div className="rounded-[12px] border border-line bg-card p-4">
            <p className="text-[12px] font-medium text-muted">
              Frontier Models Tested
            </p>
            <p className="mt-2 font-mono text-[26px] font-semibold tracking-[-0.02em] text-ink">
              {results.models.length}
            </p>
            <p className="mt-1.5 text-[12px] text-muted">
              ChatGPT, Grok, Gemini, Claude
            </p>
          </div>

          <div className="rounded-[12px] border border-line bg-card p-4">
            <p className="text-[12px] font-medium text-muted">
              Audited Scenarios
            </p>
            <p className="mt-2 font-mono text-[26px] font-semibold tracking-[-0.02em] text-ink">
              {dataset.cases.length}
            </p>
            <p className="mt-1.5 text-[12px] text-muted">
              100% synthetic · AI post-mortem verified
            </p>
          </div>
        </div>
      </section>

      {/* Main A/B Leaderboard */}
      <section className="mt-10" aria-labelledby="leaderboard-heading">
        <h2
          id="leaderboard-heading"
          className="font-serif text-[26px] font-medium tracking-[-0.02em] text-ink"
        >
          1. A/B Leaderboard: Raw AI vs. AI + TaxHoss Validator
        </h2>
        <p className="mt-2 text-[15px] leading-[1.65] text-muted">
          <strong className="font-medium text-ink">Condition A (Raw AI)</strong>{" "}
          grades each model&apos;s cold zero-shot JSON output.{" "}
          <strong className="font-medium text-ink">
            Condition B (+ TaxHoss Validator)
          </strong>{" "}
          passes every Form 7004 draft through{" "}
          <Link
            href="/form-7004-api"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            <code className="font-mono text-[13px]">validate_7004</code>
          </Link>{" "}
          and feeds any structured MeF errors, warnings, or derived IRS Name
          Controls back to the model for up to 2 repair turns.
        </p>

        <div className="mt-4 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-semibold uppercase tracking-[0.03em] text-muted">
                <th className="px-4 py-3">Model (Pinned ID)</th>
                <th className="px-4 py-3 text-right">Cond. A (Raw)</th>
                <th className="px-4 py-3 text-right">Cond. B (+ Validator)</th>
                <th className="px-4 py-3 text-right">Lift</th>
                <th className="px-4 py-3 text-right">Core (8)</th>
                <th className="px-4 py-3 text-right">MeF / NC (8)</th>
                <th className="px-4 py-3 text-right">Guardrails (4)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {sortedModels.map((m) => (
                <tr key={m.key} className="hover:bg-surface/40">
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-ink">
                      {m.display_name}
                    </div>
                    <div className="font-mono text-[11.5px] text-muted">
                      {m.provider} · {m.model_id}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-ink">
                    {m.pass1_pct}% ({Math.round((m.pass1_pct / 100) * 20)}/20)
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-semibold text-ink">
                    {m.pass2_pct}% ({Math.round((m.pass2_pct / 100) * 20)}/20)
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-semibold text-accent">
                    {m.lift_pp > 0 ? `+${m.lift_pp} pp` : "0 pp"}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-muted">
                    {m.by_group.core.pass1} &rarr; {m.by_group.core.pass2}/
                    {m.by_group.core.total}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-ink">
                    {m.by_group.mef.pass1} &rarr; {m.by_group.mef.pass2}/
                    {m.by_group.mef.total}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-muted">
                    {m.by_group.guardrails.pass1} &rarr;{" "}
                    {m.by_group.guardrails.pass2}/{m.by_group.guardrails.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Scenario Groups */}
      <section className="mt-10" aria-labelledby="groups-heading">
        <h2
          id="groups-heading"
          className="font-serif text-[26px] font-medium tracking-[-0.02em] text-ink"
        >
          2. What the 20 Scenarios Test
        </h2>
        <div className="mt-4 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-semibold uppercase tracking-[0.03em] text-muted">
                <th className="px-4 py-3">Scenario Group</th>
                <th className="px-4 py-3 text-center">Cases</th>
                <th className="px-4 py-3">Focus Area</th>
                <th className="px-4 py-3">Specific IRS Rules Tested</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {BENCH20_GROUPS.map((g) => (
                <tr key={g.key}>
                  <td className="px-4 py-3.5 font-semibold text-ink whitespace-nowrap">
                    {g.name}
                  </td>
                  <td className="px-4 py-3.5 text-center font-mono text-ink">
                    {g.cases}
                  </td>
                  <td className="px-4 py-3.5 text-ink/90">{g.focus}</td>
                  <td className="px-4 py-3.5 text-muted leading-[1.55]">
                    {g.traps}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive 20-Case Explorer */}
      <section className="mt-10" aria-labelledby="cases-heading">
        <h2
          id="cases-heading"
          className="font-serif text-[26px] font-medium tracking-[-0.02em] text-ink"
        >
          3. Inspect All 20 Scenarios &amp; Ground-Truth Keys
        </h2>
        <p className="mt-2 text-[15px] leading-[1.65] text-muted">
          Every single scenario in the study is open for inspection below. Click
          any row to view the exact word problem, IRS rule rationale, and
          deterministic JSON answer key.
        </p>
        <ExtensionBenchExplorer cases={dataset.cases} />
      </section>

      {/* Methodology & Pre-Launch Transparency */}
      <section className="mt-10" aria-labelledby="methodology-heading">
        <h2
          id="methodology-heading"
          className="font-serif text-[26px] font-medium tracking-[-0.02em] text-ink"
        >
          4. Methodology, Post-Mortem Auditing &amp; Scope Notice
        </h2>
        <div className="mt-4 space-y-3 rounded-[12px] border border-line bg-card p-5 text-[14.5px] leading-[1.65] text-ink/90 sm:p-6">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="font-semibold text-ink">
                Deterministic Grading + AI Post-Mortem Audit:
              </strong>{" "}
              Every output is graded programmatically against the ground-truth
              JSON key and{" "}
              <code className="font-mono text-[13px]">validateForm7004</code>.
              During development, every single miss was audited via a candid
              post-mortem prompt to eliminate rubric ambiguities (for example,
              confirming that foreign-owned SMLLC Form 5472 Form 7004 extensions
              are fax/mail only per IRS instructions).
            </li>
            <li>
              <strong className="font-semibold text-ink">
                100% Synthetic Data:
              </strong>{" "}
              All entity names, individual names, addresses, and EINs are
              fictional.
            </li>
            <li>
              <strong className="font-semibold text-ink">
                Pre-Launch IRS Certification Notice:
              </strong>{" "}
              TaxHoss&apos;s pre-flight validator implements published IRS Form
              7004 instructions, EIN prefix tables, and IRS MeF field limits;
              full IRS MeF Assurance Testing System (ATS) certification is
              pending prior to live IRS transmission.
            </li>
          </ul>
          <pre className="mt-3 overflow-x-auto rounded-[8px] border border-line bg-surface p-3.5 font-mono text-[12.5px] leading-[1.6] text-ink">
{`# Verify all 20 ground-truth cases against packages/form-7004-validator
node scripts/run-extension-bench-20.mjs --validate-key

# Reproduce the full 4-model A/B study with post-mortem audit logs
node scripts/run-extension-bench-20.mjs`}
          </pre>
        </div>
      </section>

      {/* Download & Attribution Box */}
      <section className="mt-8" aria-label="Download benchmark data">
        <ExtensionBenchDownloadBox
          runDate={results.run_date}
          models={sortedModels}
        />
      </section>
    </ReferenceLayout>
  );
}
