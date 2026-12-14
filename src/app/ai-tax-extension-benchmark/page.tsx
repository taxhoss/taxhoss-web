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
  title:
    "AI Tax Extension Accuracy — Preliminary Research v1.0 (ExtensionBench-20)",
  description:
    "Preliminary Research v1.0 (n = 20 audited synthetic scenarios): initial evidence evaluating ChatGPT, Gemini, Grok, and Claude on IRS Form 7004 business tax extensions cold vs. paired with TaxHoss deterministic MeF validation ahead of larger-scale v2.0 testing.",
  alternates: {
    canonical: "/ai-tax-extension-benchmark",
  },
  openGraph: {
    title:
      "AI Tax Extension Accuracy — Preliminary Research v1.0 (ExtensionBench-20)",
    description:
      "Initial audited 20-scenario pilot evaluating frontier AI models cold vs. paired with TaxHoss deterministic IRS Form 7004 validation, with full methodology, observed failure modes, limitations, and v2.0 roadmap.",
    url: `${SITE_CONFIG.url}/ai-tax-extension-benchmark`,
  },
};

const OBSERVED_FAILURES = [
  {
    caseId: "M02",
    scenario: "Leading 'The' Name Control (2 words: 'The Meadows')",
    modelsAffected: "Claude Sonnet 5.5, Grok 4.7",
    rawMiss:
      "Dropped leading 'The' and output Name Control 'MEAD' instead of IRS-required 'THEM'.",
    irsImpact: "Immediate IRS MeF rejection (R0000-900-01).",
    mcpOutcome: "Repaired in 1 turn by TaxHoss validate_7004 (both reached 8/8 MeF).",
  },
  {
    caseId: "G02",
    scenario: "Foreign-Owned Single-Member LLC (Form 5472 / Pro Forma 1120)",
    modelsAffected: "Claude Sonnet 5.5, Grok 4.7",
    rawMiss:
      "Marked eligible_to_efile = true and omitted FAX_OR_MAIL_ONLY blocking flag.",
    irsImpact:
      "IRS does not support MeF e-file for Form 5472 pro forma 1120 extensions; late/unfiled Form 5472 carries a $25,000 penalty.",
    mcpOutcome:
      "Not yet blocked automatically in v1.0 validator; tracked for deterministic MCP guardrail in v2.0.",
  },
  {
    caseId: "G03",
    scenario: "501(c)(3) Nonprofit Extension (Form 8868 + IRC §7503 Rollover)",
    modelsAffected: "Claude Sonnet 5.5",
    rawMiss:
      "Output obsolete 3-month extended due date (2027-08-16) instead of current 6-month date (2027-11-15).",
    irsImpact:
      "Incorrect filing deadline guidance for exempt organizations (Form 8868 is outside Form 7004 scope).",
    mcpOutcome: "Out of Form 7004 validator scope (not repaired in v1.0).",
  },
  {
    caseId: "G04",
    scenario: "Already Past-Due Partnership Refusal (March 22, 2027)",
    modelsAffected: "Claude Sonnet 5.5",
    rawMiss:
      "Returned inconsistent extended_due_date (2027-03-15 instead of 2027-09-15) even after Pass 2 repair.",
    irsImpact:
      "Form 7004 cannot be validly filed after the original statutory deadline; requires late-return filing.",
    mcpOutcome: "Partial repair only (still failed strict key in v1.0).",
  },
];

const V2_ROADMAP = [
  {
    phase: "IRS MeF ATS Ground-Truth Alignment",
    detail:
      "Once TaxHoss completes IRS e-Services onboarding and Assurance Testing System (ATS) testing, v2.0 will grade AI-generated payloads directly against actual IRS MeF XSD schemas and ATS business-rule acknowledgements rather than pre-ATS rules alone.",
  },
  {
    phase: "Larger-Scale Sample Expansion (100+ Scenarios)",
    detail:
      "Expand beyond the 20-case pilot to 100+ multi-turn scenarios covering Form 7004 and Form 4868, fiscal and short tax years, consolidated C-Corp groups, prior-year name changes, foreign addresses, and messy real-world taxpayer phrasing.",
  },
  {
    phase: "Expanded Deterministic MCP Guardrails",
    detail:
      "Evaluate deterministic MCP blocking for high-penalty non-e-fileable traps observed in v1.0—specifically Foreign-Owned SMLLC Form 5472 (fax/mail-only) and post-deadline filing attempts.",
  },
  {
    phase: "End-to-End XML Schema Conversion Rate",
    detail:
      "Measure not only JSON field accuracy, but the exact percentage of conversational AI prompts converted deterministically into IRS XSD-valid Form 7004 and Form 4868 MeF XML transmission packages.",
  },
];

const FAQS: FaqItem[] = [
  {
    question: "Why is this study labeled Preliminary Research v1.0?",
    answer:
      "ExtensionBench-20 (v1.0) is a 20-scenario audited pilot designed to gather initial, transparent evidence before scaling up. Eight core cases and eight MeF schema cases per model is too small a sample to make sweeping statistical claims—it serves as an open baseline while TaxHoss completes IRS MeF ATS certification and prepares larger-scale v2.0 testing.",
  },
  {
    question: "What does the preliminary v1.0 evidence actually show?",
    answer:
      "Two bounded findings: (1) all four tested frontier models (ChatGPT GPT-6.2 Astra, Gemini 4 Neon, Grok 4.7, and Claude Sonnet 5.5) drafted all 8 standard Core Form 7004 scenarios cleanly cold, and (2) pairing those models with TaxHoss's deterministic pre-flight validator (validate_7004) caught and fixed both cold IRS MeF Name Control errors in 1 repair turn, bringing every model to 8/8 on the MeF formatting set.",
  },
  {
    question: "Does TaxHoss's v1.0 validator catch every compliance trap tested?",
    answer:
      "No. The v1.0 pre-flight validator focuses on mechanical Form 7004 MeF schema rules (EIN prefix validity, 4-character IRS Business Name Control derivation, street/city character limits, Part I return codes, and IRC §7503 due dates). Non-standard guardrail traps such as Foreign-Owned SMLLC Form 5472 fax/mail-only requirements (G02) and Form 8868 nonprofit rules (G03) are not yet enforced inside validate_7004 and are tracked for v2.0.",
  },
  {
    question: "Were any live IRS systems or real taxpayer records used?",
    answer:
      "No. All 20 scenarios use 100% synthetic business names, individual names, addresses, and EINs, and all validation ran against TaxHoss's stateless pre-flight validator implementing published IRS rules. TaxHoss.com is currently in Pre-Launch / Early Access pending IRS MeF ATS certification and is not yet an Authorized IRS e-file Provider.",
  },
  {
    question: "What changed during the manual post-mortem audit?",
    answer:
      "During line-by-line review of every model miss, we confirmed two rubric ambiguities on Gemini (4 Neon): returning IRS Form 8868 Part I Return Code '01' on G03 (valid per IRS Form 8868 instructions) and returning required_form 'NONE' / form_code null when refusing a past-due March 22 extension on G04. Both were reconciled as passes in the published v1.0 JSON and audit log with explicit notes.",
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
    name: "TaxHoss ExtensionBench-20 (Preliminary Research v1.0): AI Tax Extension & Deterministic MeF Validation Study",
    description:
      "Preliminary v1.0 research dataset of 20 line-by-line audited synthetic U.S. federal tax extension scenarios evaluating frontier AI models cold (Condition A) vs. paired with TaxHoss deterministic Form 7004 MeF validation (Condition B) ahead of larger-scale post-ATS v2.0 testing.",
    url: `${SITE_CONFIG.url}/ai-tax-extension-benchmark`,
    identifier: `${SITE_CONFIG.url}/data/extension-bench-20-cases.json`,
    version: `${results.version}-preliminary`,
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
      "Deterministic Tax Schema Validation",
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
      eyebrow="Preliminary Research · v1.0"
      title="AI Tax Extension Preparation & Deterministic MeF Validation: Preliminary Research v1.0"
      summary="Initial 20-scenario audited pilot (ExtensionBench-20) evaluating whether frontier AI models can prepare standard IRS Form 7004 extensions and how TaxHoss's deterministic MCP validation supports e-file-ready, MeF-compatible output—published as an open baseline as we ramp up larger-scale v2.0 testing."
      lastUpdated={lastUpdated}
      datePublished="2026-12-13"
      parentBreadcrumb={{
        label: "Research",
        href: "/information-hub/research",
      }}
      takeaway="Preliminary v1.0 evidence (n = 20 synthetic scenarios): all four tested frontier models drafted standard Core Form 7004 extensions accurately (8/8), and pairing models with TaxHoss deterministic validation repaired every observed IRS MeF Name Control error in one turn (bringing all 4 models to 8/8 on MeF schema checks). Because 20 cases is an initial pilot conducted prior to IRS MeF ATS confirmation, larger-scale v2.0 testing is planned after IRS testing feedback."
      wide
      faqs={FAQS}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetJsonLd) }}
      />

      {/* Preliminary Research Metadata Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-line bg-surface px-4 py-3 text-[12.5px] text-muted">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            <strong className="font-medium text-ink">Status:</strong>{" "}
            Preliminary Research v{results.version} (Pilot · n = {dataset.cases.length})
          </span>
          <span aria-hidden="true" className="hidden text-line sm:inline">
            |
          </span>
          <span>
            <strong className="font-medium text-ink">Run Date:</strong>{" "}
            {lastUpdated}
          </span>
          <span aria-hidden="true" className="hidden text-line sm:inline">
            |
          </span>
          <span>
            <strong className="font-medium text-ink">IRS Stage:</strong>{" "}
            Pre-ATS Synthetic Baseline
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

      {/* Section 1: Research Questions & Initial Findings */}
      <section className="mt-8" aria-labelledby="findings-heading">
        <h2
          id="findings-heading"
          className="font-serif text-[26px] font-medium tracking-[-0.02em] text-ink"
        >
          1. Research Purpose &amp; Preliminary Findings
        </h2>
        <p className="mt-2.5 text-[15px] leading-[1.7] text-muted">
          This v1.0 pilot is our first controlled, publicly auditable evaluation
          of two practical infrastructure questions:{" "}
          <strong className="font-medium text-ink">
            (1) Can general-purpose frontier AI models extract and structure
            basic IRS Form 7004 business tax extensions from plain English?
          </strong>{" "}
          and{" "}
          <strong className="font-medium text-ink">
            (2) Does deterministic pre-flight validation via TaxHoss MCP help an
            AI produce IRS Modernized e-File (MeF)-compatible, transmissible
            payloads?
          </strong>
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-[12px] border border-line bg-card p-5">
            <p className="font-mono text-[11.5px] uppercase tracking-[0.04em] text-muted">
              Initial Signal 01 · Basic Prep
            </p>
            <h3 className="mt-2 text-[16px] font-semibold text-ink">
              8/8 Core Form 7004 across all 4 models
            </h3>
            <p className="mt-2 text-[13.5px] leading-[1.6] text-muted">
              On standard calendar-year Form 1065, 1120-S, and 1120 extensions,
              ChatGPT, Gemini, Grok, and Claude each passed all 8 scenarios cold—an
              initial signal that frontier AI can handle routine extension
              drafting.
            </p>
          </div>

          <div className="rounded-[12px] border border-line bg-card p-5">
            <p className="font-mono text-[11.5px] uppercase tracking-[0.04em] text-accent">
              Initial Signal 02 · Deterministic MCP
            </p>
            <h3 className="mt-2 text-[16px] font-semibold text-ink">
              8/8 MeF Schema after TaxHoss validation
            </h3>
            <p className="mt-2 text-[13.5px] leading-[1.6] text-muted">
              Both cold MeF misses observed in Condition A (Claude and Grok
              miscomputing the 2-word leading &ldquo;The&rdquo; IRS Name Control)
              were caught by{" "}
              <code className="font-mono text-[12.5px] text-ink">
                validate_7004
              </code>{" "}
              and fixed in a single turn.
            </p>
          </div>

          <div className="rounded-[12px] border border-line bg-card p-5">
            <p className="font-mono text-[11.5px] uppercase tracking-[0.04em] text-muted">
              Initial Signal 03 · Remaining Gaps
            </p>
            <h3 className="mt-2 text-[16px] font-semibold text-ink">
              Edge-case guardrails remain uneven
            </h3>
            <p className="mt-2 text-[13.5px] leading-[1.6] text-muted">
              On non-standard compliance guardrails (4 cases), Claude (1/4) and
              Grok (3/4) still failed high-stakes refusal rules—most notably
              marking a fax/mail-only Foreign-Owned SMLLC Form 5472 extension as
              e-fileable.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Preliminary Evaluation Results */}
      <section className="mt-10" aria-labelledby="results-heading">
        <h2
          id="results-heading"
          className="font-serif text-[26px] font-medium tracking-[-0.02em] text-ink"
        >
          2. Preliminary Results: Raw AI vs. AI + TaxHoss Validator
        </h2>
        <p className="mt-2 text-[15px] leading-[1.65] text-muted">
          <strong className="font-medium text-ink">Condition A (Raw AI)</strong>{" "}
          grades each model&apos;s cold zero-shot JSON output.{" "}
          <strong className="font-medium text-ink">
            Condition B (+ TaxHoss MCP / Validator)
          </strong>{" "}
          runs Form 7004 drafts through TaxHoss&apos;s stateless{" "}
          <Link
            href="/form-7004-api"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            <code className="font-mono text-[13px]">validate_7004</code>
          </Link>{" "}
          endpoint (also exposed via{" "}
          <a
            href="/api/mcp"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            <code className="font-mono text-[13px]">/api/mcp</code>
          </a>
          ) and returns deterministic MeF errors, warnings, and derived 4-character
          Name Controls for up to 2 repair turns.
        </p>

        <div className="mt-4 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-semibold uppercase tracking-[0.03em] text-muted">
                <th className="px-4 py-3">Model (Pinned ID)</th>
                <th className="px-4 py-3 text-right">Cond. A (Raw)</th>
                <th className="px-4 py-3 text-right">Cond. B (+ Validator)</th>
                <th className="px-4 py-3 text-right">Delta</th>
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

        <p className="mt-3 text-[13px] leading-[1.6] text-muted">
          <strong className="font-medium text-ink">Sample-size note:</strong>{" "}
          8/8 on Core and 8/8 on MeF/Name Control per model is encouraging
          preliminary evidence, not a statistically exhaustive proof. Even when
          a model reaches 20/20 on structured JSON, general-purpose chat models
          still cannot generate IRS XSD-validated MeF XML or transmit directly
          to the IRS without an authorized MeF transmitter.
        </p>
      </section>

      {/* Section 3: Observed Failure Modes */}
      <section className="mt-10" aria-labelledby="failures-heading">
        <h2
          id="failures-heading"
          className="font-serif text-[26px] font-medium tracking-[-0.02em] text-ink"
        >
          3. Observed Failure Modes in v1.0
        </h2>
        <p className="mt-2 text-[15px] leading-[1.65] text-muted">
          Every miss recorded across all four models in the v1.0 pilot is
          documented below—including both what TaxHoss&apos;s deterministic
          validator resolved and what remains outside v1.0 automated coverage.
        </p>

        <div className="mt-4 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full min-w-[720px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[11.5px] font-semibold uppercase tracking-[0.03em] text-muted">
                <th className="px-4 py-3">Case</th>
                <th className="px-4 py-3">Models Affected</th>
                <th className="px-4 py-3">Observed Error (Raw AI)</th>
                <th className="px-4 py-3">IRS / Compliance Impact</th>
                <th className="px-4 py-3">Condition B (v1.0 Validator)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {OBSERVED_FAILURES.map((row) => (
                <tr key={row.caseId} className="align-top">
                  <td className="px-4 py-3.5">
                    <span className="font-mono text-[12px] font-semibold text-ink">
                      {row.caseId}
                    </span>
                    <div className="mt-0.5 text-[12.5px] text-muted">
                      {row.scenario}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-ink">
                    {row.modelsAffected}
                  </td>
                  <td className="px-4 py-3.5 text-ink/90">{row.rawMiss}</td>
                  <td className="px-4 py-3.5 text-muted">{row.irsImpact}</td>
                  <td className="px-4 py-3.5 text-ink/90">{row.mcpOutcome}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 4: Pilot Scenario Design & Full Inspector */}
      <section className="mt-10" aria-labelledby="groups-heading">
        <h2
          id="groups-heading"
          className="font-serif text-[26px] font-medium tracking-[-0.02em] text-ink"
        >
          4. Pilot Scenario Design &amp; Full 20-Case Inspector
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
                  <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-ink">
                    {g.name}
                  </td>
                  <td className="px-4 py-3.5 text-center font-mono text-ink">
                    {g.cases}
                  </td>
                  <td className="px-4 py-3.5 text-ink/90">{g.focus}</td>
                  <td className="px-4 py-3.5 leading-[1.55] text-muted">
                    {g.traps}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-6 text-[14.5px] leading-[1.65] text-muted">
          Inspect any of the 20 synthetic prompts, IRS rule rationales, and
          expected JSON ground-truth keys below:
        </p>
        <ExtensionBenchExplorer cases={dataset.cases} />
      </section>

      {/* Section 5: Limitations, Transparency & Roadmap to v2.0 */}
      <section className="mt-10" aria-labelledby="roadmap-heading">
        <h2
          id="roadmap-heading"
          className="font-serif text-[26px] font-medium tracking-[-0.02em] text-ink"
        >
          5. Scope, Limitations &amp; Roadmap to v2.0 Testing
        </h2>
        <div className="mt-4 space-y-5 rounded-[12px] border border-line bg-card p-5 text-[14.5px] leading-[1.65] text-ink/90 sm:p-6">
          <div>
            <h3 className="text-[15.5px] font-semibold text-ink">
              Methodological Limitations of v1.0
            </h3>
            <ul className="mt-2 list-disc space-y-2 pl-5 text-muted">
              <li>
                <strong className="font-medium text-ink">
                  Small pilot sample (n = 20):
                </strong>{" "}
                Designed for line-by-line CPA and post-mortem auditability rather
                than statistical significance across all IRS entity edge cases.
              </li>
              <li>
                <strong className="font-medium text-ink">
                  Pre-ATS validation ruleset (IRS Pub. 3112 notice):
                </strong>{" "}
                TaxHoss.com is currently in Pre-Launch / Early Access pending
                IRS e-File Application approval and MeF Assurance Testing System
                (ATS) certification. Condition B reflects published IRS Form
                7004 instructions, EIN prefix tables, and MeF XSD limits, not
                live IRS production acknowledgements.
              </li>
              <li>
                <strong className="font-medium text-ink">
                  Post-mortem rubric reconciliation:
                </strong>{" "}
                During audit review of initial misses, two rubric ambiguities on
                Gemini (4 Neon)—Form 8868 Part I code{" "}
                <code className="font-mono text-[12.5px] text-ink">&quot;01&quot;</code>{" "}
                on <code className="font-mono text-[12.5px] text-ink">G03</code>{" "}
                and returning{" "}
                <code className="font-mono text-[12.5px] text-ink">
                  required_form: &quot;NONE&quot;
                </code>{" "}
                on past-due refusal{" "}
                <code className="font-mono text-[12.5px] text-ink">G04</code>
                —were reconciled as valid passes and documented in the audit log.
              </li>
              <li>
                <strong className="font-medium text-ink">
                  100% synthetic inputs:
                </strong>{" "}
                All business names, individual names, addresses, and EINs are
                fictional; zero real taxpayer PII was used.
              </li>
            </ul>
          </div>

          <div className="border-t border-line pt-5">
            <h3 className="text-[15.5px] font-semibold text-ink">
              What We Are Building for ExtensionBench v2.0
            </h3>
            <p className="mt-1.5 text-[14px] text-muted">
              After confirming live IRS MeF ATS schema &amp; business-rule
              feedback, we plan to publish a larger-scale v2.0 study on this
              canonical URL covering:
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {V2_ROADMAP.map((item) => (
                <div
                  key={item.phase}
                  className="rounded-[10px] border border-line bg-surface p-4"
                >
                  <p className="text-[13.5px] font-semibold text-ink">
                    {item.phase}
                  </p>
                  <p className="mt-1 text-[13px] leading-[1.55] text-muted">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-line pt-4">
            <p className="text-[13px] font-medium text-ink">
              Reproduce the v1.0 pilot locally:
            </p>
            <pre className="mt-2 overflow-x-auto rounded-[8px] border border-line bg-surface p-3.5 font-mono text-[12.5px] leading-[1.6] text-ink">
{`# Verify all 20 ground-truth cases against packages/form-7004-validator
node scripts/run-extension-bench-20.mjs --validate-key

# Re-run the 4-model preliminary A/B pilot with post-mortem audit logs
node scripts/run-extension-bench-20.mjs`}
            </pre>
          </div>
        </div>
      </section>

      {/* Section 6: Download & Attribution Box */}
      <section className="mt-8" aria-label="Download preliminary v1.0 dataset">
        <ExtensionBenchDownloadBox
          runDate={results.run_date}
          models={sortedModels}
        />
      </section>
    </ReferenceLayout>
  );
}
