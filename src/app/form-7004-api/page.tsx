import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import { LiveSandboxTester } from "@/components/LiveSandboxTester";
import { WaitlistForm } from "@/components/WaitlistForm";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "IRS Form 7004 e-File API & Free Validation Sandbox",
  description:
    "Developer-first IRS Form 7004 e-file API, Remote MCP server, and free zero-auth validation sandbox. Compare TaxHoss vs. TaxBandits API vs. ExtensionPro, test POST /api/v1/7004/validate live, and simulate IRS MeF rejections.",
  alternates: {
    canonical: "/form-7004-api",
  },
  openGraph: {
    title: "IRS Form 7004 e-File API & Free Validation Sandbox",
    description:
      "Call POST /api/v1/7004/validate right now with zero auth. Compare TaxHoss vs. TaxBandits API vs. ExtensionPro for Form 1065, 1120-S, and 1120 extensions.",
    url: `${SITE_CONFIG.url}/form-7004-api`,
  },
};

const QUICKSTART_CURL = `curl -X POST https://www.taxhoss.com/api/v1/7004/validate \\
  -H "Content-Type: application/json" \\
  -d '{
    "entity_name": "The Blue Oak LLC",
    "ein": "84-2917345",
    "form_code": "09",
    "tax_year": 2026,
    "address": {
      "street": "410 Congress Ave Ste 200",
      "city": "Austin",
      "state": "TX",
      "zip": "78701"
    }
  }'`;

const API_COMPARISON_ROWS = [
  {
    feature: "Caller EFIN required?",
    taxhoss: "No (TaxHoss transmits post-MeF cert)",
    taxbandits: "Production account / EFIN setup",
    extensionpro: "Firm / Practitioner PIN workflow",
  },
  {
    feature: "Instant zero-auth sandbox?",
    taxhoss: "Yes — live right now (zero signup)",
    taxbandits: "No — console signup + OAuth credentials",
    extensionpro: "Account + API key required",
  },
  {
    feature: "Auth model",
    taxhoss: "Zero-auth validate; Bearer keys at launch",
    taxbandits: "OAuth 2.0 JWT (Client ID, Secret, User Token)",
    extensionpro: "Firm dashboard + REST API key",
  },
  {
    feature: "Native MCP + OpenAPI 3.1?",
    taxhoss: "Yes (Remote MCP + OpenAPI + open-source TS)",
    taxbandits: "REST API only (no native MCP spec)",
    extensionpro: "REST batch API + webhooks (no MCP spec)",
  },
  {
    feature: "Flat pricing per 7004",
    taxhoss: `${SITE_CONFIG.priceDisplay} flat retail (prepaid API credits at launch)`,
    taxbandits: "$19.95 base tier / custom volume quotes",
    extensionpro: "$9.99 flat per extension",
  },
  {
    feature: "Status",
    taxhoss: "Live validator & sandbox (MeF cert pending)",
    taxbandits: "Production live",
    extensionpro: "Production live",
  },
];

const API_ENDPOINTS = [
  {
    method: "POST",
    path: "/api/v1/7004/validate",
    status: "LIVE · Free · Zero PII",
    detail:
      "Statelessly validates EIN format & IRS prefix, derives the 4-character IRS Business Name Control, checks MeF address character limits (35/22), verifies Form Code (09, 25, 12), and computes IRC §7503 due dates.",
  },
  {
    method: "POST",
    path: "/api/v1/7004/draft",
    status: "SANDBOX LIVE · Zero PII",
    detail:
      "Creates an opaque filing_id and 30-minute hosted browser review URL on taxhoss.com (IRC §7216 consent + payment occur outside the LLM). Pass sandbox_scenario ('accepted' | 'reject_name_control' | 'reject_duplicate_ein') to test downstream status handling.",
  },
  {
    method: "GET",
    path: "/api/v1/7004/status/{filing_id}",
    status: "SANDBOX LIVE · Read-Only",
    detail:
      "Polls IRS MeF acknowledgement status and returns structured IRS rejection codes (such as R0000-900-01) with plain-English remediation hints so AI agents can self-heal and retry.",
  },
];

const FAQS = [
  {
    question: "Can I call the TaxHoss Form 7004 validation API without signing up?",
    answer:
      "Yes. POST https://www.taxhoss.com/api/v1/7004/validate is live today with zero authentication, CORS enabled, and zero PII persisted. You can also test prepare_7004_draft (POST /api/v1/7004/draft) and check_7004_status (GET /api/v1/7004/status/{filing_id}) in zero-PII sandbox mode right now.",
  },
  {
    question: "Do I need my own IRS EFIN or ETIN to integrate the Form 7004 API?",
    answer:
      "No. Once TaxHoss completes IRS MeF ATS certification and moves its Production ETIN live, TaxHoss handles XML generation, schema validation, and direct IRS MeF A2A transmission so AI accounting platforms and developer tools do not have to build SOAP/MTOM MeF infrastructure themselves.",
  },
  {
    question: "How is TaxHoss different from TaxBandits API or ExtensionPro?",
    answer:
      "TaxHoss is built specifically for AI agents, modern TypeScript/Python backends, and zero-friction developer adoption: free zero-auth validation and sandbox endpoints live today, an open-source TypeScript validator (@taxhoss/form-7004-validator), native Remote MCP + OpenAPI 3.1 specs, $9 flat retail filings via hosted browser handoff, and self-serve prepaid API keys for platforms at launch.",
  },
  {
    question: "Is live IRS Form 7004 transmission active today?",
    answer:
      "Not yet. Per IRS Publication 3112, TaxHoss.com is currently in Pre-Launch / Early Access pending IRS e-File Application approval and MeF ATS certification. The validation API and sandbox endpoints are live today for integration testing; zero fees are charged and zero live returns are transmitted until IRS approval.",
  },
];

export default function Form7004ApiPage() {
  const apiJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebAPI",
    name: "TaxHoss IRS Form 7004 e-File API & Validation Sandbox",
    url: `${SITE_CONFIG.url}/form-7004-api`,
    documentation: `${SITE_CONFIG.url}/openapi.json`,
    description:
      "Zero-auth IRS Form 7004 MeF pre-flight validation API, sandbox draft/status endpoints, and upcoming direct IRS MeF transmission for AI agents and accounting platforms.",
  };

  return (
    <ReferenceLayout
      currentPath="/form-7004-api"
      eyebrow="Form 7004 API"
      title="IRS Form 7004 e-File API & Free Validation Sandbox"
      summary="Validate IRS Form 7004 (Forms 1065, 1120-S, and 1120) right now via zero-auth REST or Remote MCP—no developer console signup, no OAuth JWT dance, and zero PII persisted. Production IRS MeF transmission opens pending IRS certification."
      lastUpdated="2026-12-11"
      faqs={FAQS}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(apiJsonLd) }}
      />

      {/* Above-the-Fold Quickstart cURL + Interactive Sandbox */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-ink">
            Call <code className="font-mono text-[16px]">POST /api/v1/7004/validate</code> right now
          </h2>
          <div className="flex items-center gap-3 font-mono text-[12px] text-muted">
            <a href="/openapi.json" className="transition hover:text-ink">
              /openapi.json
            </a>
            <a href="/mcp-spec.json" className="transition hover:text-ink">
              /mcp-spec.json
            </a>
          </div>
        </div>

        <pre className="mt-3 overflow-x-auto rounded-[12px] border border-line bg-surface p-4 font-mono text-[12px] leading-[1.6] text-ink">
          <code>{QUICKSTART_CURL}</code>
        </pre>

        <div className="mt-5">
          <LiveSandboxTester />
        </div>
      </section>

      {/* Factual Comparison Table: TaxHoss vs. TaxBandits API vs. ExtensionPro */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Form 7004 API comparison: TaxHoss vs. TaxBandits API vs. ExtensionPro
        </h2>
        <p className="mt-2 text-muted">
          Factual comparison for developers, CPA tool builders, and AI
          accounting platforms evaluating IRS Form 7004 e-file APIs:
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-[13.5px]">
            <thead>
              <tr className="border-b border-line text-[12px] font-medium text-muted">
                <th className="py-3 pr-4 text-left">Capability</th>
                <th className="py-3 pr-4 text-left text-ink">TaxHoss API</th>
                <th className="py-3 pr-4 text-left">TaxBandits API</th>
                <th className="py-3 text-left">ExtensionPro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {API_COMPARISON_ROWS.map((row) => (
                <tr key={row.feature}>
                  <td className="py-3.5 pr-4 align-top font-medium text-ink">
                    {row.feature}
                  </td>
                  <td className="py-3.5 pr-4 align-top font-medium text-accent">
                    {row.taxhoss}
                  </td>
                  <td className="py-3.5 pr-4 align-top text-muted">
                    {row.taxbandits}
                  </td>
                  <td className="py-3.5 align-top text-muted">
                    {row.extensionpro}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Endpoint Overview */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          3-endpoint Form 7004 lifecycle
        </h2>
        <div className="mt-5 space-y-3.5">
          {API_ENDPOINTS.map((ep) => (
            <div
              key={ep.path}
              className="rounded-[12px] border border-line bg-surface p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <code className="font-mono text-[13.5px] font-semibold text-ink">
                  <span className="text-accent">{ep.method}</span> {ep.path}
                </code>
                <span className="font-mono text-[11.5px] text-muted">
                  {ep.status}
                </span>
              </div>
              <p className="mt-2 text-[14px] leading-[1.6] text-muted">
                {ep.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Open-Source Validator + Browser Checker Links */}
      <section className="rounded-[12px] border border-line bg-surface p-5">
        <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-ink">
          Run the validator locally in TypeScript or in the browser
        </h2>
        <p className="mt-2 text-[14px] leading-[1.6] text-muted">
          Prefer local, zero-latency validation inside your codebase before
          calling the transmission API? Use our MIT-licensed TypeScript library
          or test inputs interactively in the browser:
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href={SITE_CONFIG.validatorRepo}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center rounded-[9px] border border-line bg-canvas px-3.5 font-mono text-[12.5px] font-medium text-ink transition hover:border-ink"
          >
            github.com/taxhoss/form-7004-validator &rarr;
          </a>
          <Link
            href="/form-7004-checker"
            className="inline-flex h-9 items-center rounded-[9px] border border-line bg-canvas px-3.5 text-[13px] text-muted transition hover:border-ink hover:text-ink"
          >
            Free browser Form 7004 checker &rarr;
          </Link>
          <Link
            href="/chatbot-form-7004-4868"
            className="inline-flex h-9 items-center rounded-[9px] border border-line bg-canvas px-3.5 text-[13px] text-muted transition hover:border-ink hover:text-ink"
          >
            Full MCP &amp; AI agent guide &rarr;
          </Link>
          <Link
            href="/ai-tax-extension-benchmark"
            className="inline-flex h-9 items-center rounded-[9px] border border-line bg-canvas px-3.5 text-[13px] text-muted transition hover:border-ink hover:text-ink"
          >
            ExtensionBench-20 AI Form 7004 accuracy study &rarr;
          </Link>
        </div>
      </section>

      {/* Platform / Developer Early Access Waitlist */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Request production API keys &amp; wholesale MeF access
        </h2>
        <p className="mt-2 text-muted">
          Integrate with the live free sandbox today and reserve early access to
          self-serve prepaid API keys when IRS MeF certification completes:
        </p>
        <div className="mt-4">
          <WaitlistForm
            defaultTrack="agent_builder"
            sourcePrefix="form-7004-api"
          />
        </div>
      </section>
    </ReferenceLayout>
  );
}
