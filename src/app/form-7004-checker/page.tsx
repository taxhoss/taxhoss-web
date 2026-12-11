import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import { Form7004Checker } from "@/components/Form7004Checker";
import { WaitlistForm } from "@/components/WaitlistForm";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Free IRS Form 7004 Pre-Flight Checker & MeF Schema Validator",
  description:
    "Free client-side IRS Form 7004 pre-flight validator for Form 1065, 1120-S, and 1120. Check EIN format, 4-character Business Name Control, MeF address length limits, return codes, and IRC §7503 due dates before e-filing.",
  alternates: {
    canonical: "/form-7004-checker",
  },
  openGraph: {
    title: "Free IRS Form 7004 Pre-Flight Checker & MeF Schema Validator",
    description:
      "Validate Form 7004 business tax extensions against IRS MeF schema rules in your browser (zero PII stored) or via open-source TypeScript & REST API.",
    url: `${SITE_CONFIG.url}/form-7004-checker`,
  },
};

const PREFLIGHT_RULES = [
  {
    check: "Entity vs. Form 7004 routing",
    irsLimit: "Codes 09, 25, 12 only",
    prevents:
      "Filing Form 7004 for a default Single-Member LLC (Schedule C must use Form 4868).",
  },
  {
    check: "4-Character Business Name Control",
    irsLimit: "^[A-Z0-9&-]{1,4}$ (from CP 575)",
    prevents:
      "IRS MeF rejection R0000-900-01 / R0000-901-01 from DBA names or 'The' rule errors.",
  },
  {
    check: "IRS-assigned EIN prefix",
    irsLimit: "9 digits; valid IRS campus prefix",
    prevents:
      "Immediate header rejection from typos, placeholder EINs (00-xxxxxxx), or SSNs.",
  },
  {
    check: "Street & city character limits",
    irsLimit: "Street <= 35 chars; City <= 22 chars",
    prevents:
      "IRS MeF XSD schema validation failures on long suite/building addresses.",
  },
  {
    check: "IRC §7503 due date rollovers",
    irsLimit: "Weekend & DC holiday adjustments",
    prevents:
      "Misstated original or 6-month extended due dates across 2025–2027 tax years.",
  },
  {
    check: "Balance due check (Line 6 - Line 7)",
    irsLimit: "$0 balance due for V1 self-file",
    prevents:
      "Assuming Form 7004 extends payment—remit tax owed separately via IRS Direct Pay / EFTPS.",
  },
];

const FAQS = [
  {
    question: "Does this Form 7004 pre-flight checker store my EIN or business name?",
    answer:
      "No. The interactive checker runs 100% locally in your browser using deterministic TypeScript rules—nothing is sent to or stored on a server. Our matching REST API (POST /api/v1/7004/validate) is also stateless and persists zero PII.",
  },
  {
    question: "Can developers and AI agents use the exact same Form 7004 validation rules?",
    answer:
      "Yes. The identical validation engine is published as an open-source, zero-dependency TypeScript package (github.com/taxhoss/form-7004-validator) and exposed live with zero authentication at POST https://www.taxhoss.com/api/v1/7004/validate.",
  },
  {
    question: "What are the most common reasons an IRS Form 7004 e-file gets rejected?",
    answer:
      "The top three rejections are: (1) R0000-900-01 caused by an EIN/Name Control mismatch (using a DBA instead of your CP 575 legal name), (2) R0000-932-02 duplicate filing for the same EIN and tax period, and (3) submitting the wrong Part I Form Code (e.g., code 09 for an S-Corp or Single-Member LLC).",
  },
  {
    question: "Does passing pre-flight validation automatically file my Form 7004 with the IRS?",
    answer:
      "No. Pre-flight validation only checks your inputs against IRS MeF formatting and business rules. Electronic transmission requires explicit taxpayer review and IRC §7216 consent once TaxHoss completes IRS MeF certification.",
  },
];

export default function Form7004CheckerPage() {
  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "TaxHoss Free IRS Form 7004 Pre-Flight Checker",
    url: `${SITE_CONFIG.url}/form-7004-checker`,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    description:
      "Free client-side IRS Form 7004 pre-flight validator for Form 1065, 1120-S, and 1120 business tax extensions.",
  };

  return (
    <ReferenceLayout
      currentPath="/form-7004-checker"
      eyebrow="Pre-Flight Validation"
      title="Free IRS Form 7004 Pre-Flight Checker"
      summary="Check your business tax extension inputs against IRS Modernized e-File (MeF) schema limits, EIN prefix rules, 4-character Business Name Control rules, and IRC §7503 due dates before e-filing Form 1065, 1120-S, or 1120."
      lastUpdated="2026-12-11"
      faqs={FAQS}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />

      {/* Interactive Client-Side Pre-Flight Checker */}
      <Form7004Checker />

      {/* What Pre-Flight Checks Cover */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          What this Form 7004 MeF validator checks
        </h2>
        <p className="mt-2.5 text-muted">
          Every electronic Form 7004 must pass IRS Modernized e-File (MeF) XML
          schema validation and header matching rules before acceptance. This
          checker catches the most common rejection triggers upfront:
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-[14px]">
            <thead>
              <tr className="border-b border-line text-[12px] font-medium text-muted">
                <th className="py-3 pr-4 text-left">Pre-Flight Check</th>
                <th className="py-3 pr-4 text-left">IRS MeF Rule</th>
                <th className="py-3 text-left">Rejection Prevented</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {PREFLIGHT_RULES.map((row) => (
                <tr key={row.check}>
                  <td className="py-3.5 pr-4 align-top font-medium text-ink">
                    {row.check}
                  </td>
                  <td className="py-3.5 pr-4 align-top font-mono text-[12.5px] text-accent">
                    {row.irsLimit}
                  </td>
                  <td className="py-3.5 align-top text-muted">
                    {row.prevents}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Open-Source Code & API Callout for Developers / AI Agents */}
      <section className="rounded-[12px] border border-line bg-surface p-5">
        <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-ink">
          Use these exact validation rules in your codebase or AI agent
        </h2>
        <p className="mt-2 text-[14px] leading-[1.6] text-muted">
          Building an AI accounting agent or converting business return data to
          IRS Form 7004 schema? The same zero-dependency validation engine is
          available both as open-source TypeScript and as a live zero-auth REST
          endpoint:
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-[13.5px]">
          <a
            href={SITE_CONFIG.validatorRepo}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center rounded-[9px] border border-line bg-canvas px-3.5 font-mono text-[12.5px] font-medium text-ink transition hover:border-ink"
          >
            github.com/taxhoss/form-7004-validator &rarr;
          </a>
          <Link
            href="/developers#sandbox"
            className="inline-flex h-9 items-center rounded-[9px] border border-line bg-canvas px-3.5 font-mono text-[12.5px] text-muted transition hover:border-ink hover:text-ink"
          >
            POST /api/v1/7004/validate &rarr;
          </Link>
        </div>
      </section>
      {/* Early Access Waitlist */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Ready to e-file Form 7004 when IRS MeF opens?
        </h2>
        <p className="mt-2 text-muted">
          Join early access for {SITE_CONFIG.priceDisplay} flat business
          extensions (no account required) or self-serve API keys for AI
          accounting agents:
        </p>
        <div className="mt-4">
          <WaitlistForm defaultTrack="filer" sourcePrefix="checker" />
        </div>
      </section>
    </ReferenceLayout>
  );
}
