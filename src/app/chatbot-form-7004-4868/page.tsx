import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import { LiveSandboxTester } from "@/components/LiveSandboxTester";
import { WaitlistForm } from "@/components/WaitlistForm";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title:
    "MCP Server for IRS Form 7004 & Form 4868 (AI Agent Guide)",
  description:
    "Streamable HTTP MCP server (/api/mcp) and free Form 7004 validation sandbox for ChatGPT, Claude, Cursor & Gemini. Compare TaxHoss MCP vs. TaxBandits MCP vs. Terminal Tax.",
  alternates: {
    canonical: "/chatbot-form-7004-4868",
  },
  openGraph: {
    title: "MCP Server for IRS Form 7004 & Form 4868 | TaxHoss",
    description:
      "Zero-auth Form 7004 validation, hosted IRC §7216 browser handoff, and factual comparison of TaxHoss MCP vs. TaxBandits MCP vs. Terminal Tax.",
    url: `${SITE_CONFIG.url}/chatbot-form-7004-4868`,
  },
};

const MCP_COMPARISON_ROWS = [
  {
    platform: "TaxHoss MCP (/api/mcp)",
    forms: "Form 7004 (1065, 1120-S, 1120) & Form 4868",
    price: "$9 flat (7004) · $5 flat (4868 planned)",
    auth: "Zero-auth public validation & sandbox; no account for solo filers",
    handoff: "30-min hosted browser IRC §7216 consent & Apple Pay / Stripe",
    notes: "Pre-launch pending IRS MeF ATS certification.",
    highlight: true,
  },
  {
    platform: "TaxBandits MCP / API",
    forms: "Form 7004, 4868, 8868 & 1099/W-2",
    price: "$19.95 (7004) · $14.95 (4868)",
    auth: "Developer account + OAuth credentials required",
    handoff: "Account-bound API / portal billing",
    notes: "Established MeF transmitter; higher per-extension cost.",
  },
  {
    platform: "Terminal Tax",
    forms: "Individual Form 1040 focus (not Form 7004)",
    price: "$19.99+",
    auth: "User account required",
    handoff: "Consumer tax preparation flow",
    notes: "Not designed for standalone $9 business Form 7004 extensions.",
  },
];

const FAQS = [
  {
    question: "How does TaxHoss MCP compare to TaxBandits MCP and Terminal Tax?",
    answer:
      "TaxHoss MCP (/api/mcp) is built specifically for zero-friction IRS Form 7004 ($9 flat) and Form 4868 ($5 planned) extensions with zero-auth public validation, zero account signup for solo filers, and a hosted IRC §7216 browser review boundary (pre-launch pending IRS MeF certification). TaxBandits requires an account/OAuth setup and lists $19.95 per Form 7004, while Terminal Tax focuses on individual Form 1040 filings ($19.99+) rather than standalone business Form 7004 extensions.",
  },
  {
    question:
      "How does an AI agent or accounting platform file an IRS Form 7004 through TaxHoss?",
    answer:
      "The caller invokes validate_7004 (or calls prepare_7004_draft directly once receipt_email is ready) to verify the entity name, EIN, Form 7004 code, tax year, and US address, generate a short-lived hosted review URL on taxhoss.com (where the taxpayer reviews Form 7004, grants IRC §7216 consent, and completes $9 Apple Pay / Stripe payment), and polls check_7004_status using the returned opaque filing_id.",
  },
  {
    question:
      "Does payment happen inside ChatGPT or Claude, or on taxhoss.com?",
    answer:
      "Never inside an AI chat window. Consumer chatbot app policies and IRS IRC §7216 compliance both require taxpayer consent and payment to happen outside the LLM. Retail filings use a hosted taxhoss.com browser review URL, while AI accounting and tax platforms filing at volume will be able to use self-serve prepaid API keys and wholesale MeF transmission.",
  },
  {
    question: "Can AI agent builders test the API before IRS MeF certification finishes?",
    answer:
      "Yes. POST /api/v1/7004/validate is live and stateless today with zero PII persisted, and POST /api/v1/7004/draft plus GET /api/v1/7004/status/{filing_id} run in zero-PII sandbox mode—including simulated IRS MeF acceptance and rejection codes (such as R0000-901-01) so agents can test self-healing flows immediately.",
  },
  {
    question:
      "Should an AI agent ever generate IRS Form 7004 XML or ask for a user's SSN?",
    answer:
      "No. Agents should never hand-write IRS XML or ask users to paste personal Social Security Numbers into chat. Send only typed JSON to validate_7004 for business Form 7004 filings (EINs). If the user has a default Single-Member LLC or personal return, route them to Form 4868 instead of Form 7004.",
  },
  {
    question: "What IRS return codes does TaxHoss V1 support?",
    answer:
      "TaxHoss V1 supports federal $0 balance-due Form 7004 extensions for Form 1065 (Partnership / Multi-Member LLC, code 09), Form 1120-S (S-Corporation, code 25), and Form 1120 (C-Corporation, code 12). Note that TaxHoss is currently in Pre-Launch / Early Access pending IRS MeF certification.",
  },
];

const AGENT_CALL_SEQUENCE = [
  {
    step: "01",
    tool: "Entity Routing (Pre-Call Check)",
    mode: "Agent logic",
    detail:
      "Confirm the user needs Form 7004 before calling any tool. Multi-Member LLC / Partnership -> code 09; S-Corp (or LLC with Form 2553) -> code 25; C-Corp (or LLC with Form 8832) -> code 12. Default Single-Member LLCs (Schedule C) and individuals use Form 4868—never submit code 09 for them.",
  },
  {
    step: "02",
    tool: "validate_7004",
    mode: "LIVE & FREE · POST /api/v1/7004/validate · Zero PII Persisted",
    detail:
      "Pass structured JSON (entity_name, ein, form_code, tax_year, address). Returns valid=true/false, the derived 4-character IRS Business Name Control, exact IRC §7503 original and extended due dates, and structured field errors if any input needs correction.",
  },
  {
    step: "03",
    tool: "prepare_7004_draft",
    mode: "SANDBOX LIVE · POST /api/v1/7004/draft · 30-Min Hosted URL",
    detail:
      "Once validate_7004 passes and receipt_email is provided, prepare an encrypted hosted review URL (https://www.taxhoss.com/7004/<token>). Nothing is charged and nothing is transmitted inside the LLM—the taxpayer reviews the Form 7004 summary, grants IRC §7216 consent, and completes $9 filing on taxhoss.com. In sandbox mode, pass sandbox_scenario ('accepted' | 'reject_name_control' | 'reject_duplicate_ein') to test downstream status handling.",
  },
  {
    step: "04",
    tool: "check_7004_status",
    mode: "SANDBOX LIVE · GET /api/v1/7004/status/{filing_id}",
    detail:
      "Poll filing status using only the opaque filing_id returned in Step 03. Returns acceptance status, IRS acknowledgement timestamp, or structured IRS rejection codes (like R0000-900-01) with plain-English remediation hints so your agent can self-heal and re-validate.",
  },
];

const INPUT_CONTRACT_ROWS = [
  {
    field: "entity_name",
    type: "string (2–75 chars)",
    requirement:
      "Exact IRS legal business name from CP 575 or Form SS-4. Never substitute a DBA or marketing brand name.",
  },
  {
    field: "ein",
    type: "string (9 digits)",
    requirement:
      "Employer Identification Number formatted XX-XXXXXXX or XXXXXXXXX. Validated against IRS assigned EIN prefixes. Never pass an SSN.",
  },
  {
    field: "name_control",
    type: "string (1–4 chars, optional)",
    requirement:
      "Omit unless the taxpayer has confirmed a specific 4-character IRS Name Control; TaxHoss derives it deterministically.",
  },
  {
    field: "form_code",
    type: 'enum ("09" | "25" | "12")',
    requirement:
      '"09" = Form 1065, "25" = Form 1120-S, "12" = Form 1120. One code per Form 7004 filing.',
  },
  {
    field: "tax_year",
    type: "integer (2025–2027)",
    requirement:
      "Calendar tax year (e.g., 2026). Set is_fiscal_year=true with tax_year_start and tax_year_end only for non-calendar fiscal years.",
  },
  {
    field: "address",
    type: "object { street, street2?, city, state, zip }",
    requirement:
      "US mailing address: street/street2 max 35 chars, city max 22 chars, 2-letter uppercase state code, 5-digit or ZIP+4 postal code.",
  },
  {
    field: "tentative_tax_usd / payments_and_credits_usd",
    type: "whole-dollar numbers (default 0)",
    requirement:
      "V1 supports $0 balance-due extensions. Remind users that Form 7004 extends time to file, not time to pay.",
  },
];

const VALIDATE_EXAMPLE = `{
  "entity_name": "The Blue Oak LLC",
  "ein": "84-2917345",
  "form_code": "09",
  "tax_year": 2026,
  "address": {
    "street": "410 Congress Ave Ste 200",
    "city": "Austin",
    "state": "TX",
    "zip": "78701"
  },
  "tentative_tax_usd": 0,
  "payments_and_credits_usd": 0
}`;

export default function ChatbotForm7004AgentGuidePage() {
  return (
    <ReferenceLayout
      currentPath="/chatbot-form-7004-4868"
      eyebrow="AI Agent & Platform Integration"
      title="AI Agent Integration Guide & Live Form 7004 Sandbox"
      summary="IRS MeF Form 7004 transmission spec and live zero-PII sandbox for AI accounting platforms, Claude, Cursor, Antigravity, and MCP agents: entity routing, live validate_7004, prepare_7004_draft handoff, and IRS rejection recovery."
      lastUpdated="2026-12-15"
      faqs={FAQS}
    >
      {/* Pre-Launch & Live Sandbox Scope */}
      <section className="rounded-[12px] border border-line bg-surface p-5 text-[14px] leading-[1.6] text-muted">
        <p className="font-medium text-ink">
          Live free validator &amp; sandbox active today (pre-launch MeF notice)
        </p>
        <p className="mt-1.5">
          Full tool schemas are published at{" "}
          <a
            href="/mcp-spec.json"
            className="font-mono text-[13px] text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            /mcp-spec.json
          </a>{" "}
          (Remote MCP, streamable HTTP) and{" "}
          <a
            href="/openapi.json"
            className="font-mono text-[13px] text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            /openapi.json
          </a>{" "}
          (OpenAPI 3.1). Stateless validation (
          <code className="font-mono text-[12.5px] text-ink">
            POST /api/v1/7004/validate
          </code>
          ) and zero-PII sandbox endpoints are live today. Production IRS MeF
          transmission activates only after IRS e-File Application approval and
          ATS certification.
        </p>
      </section>

      {/* TaxHoss MCP vs. TaxBandits MCP vs. Terminal Tax */}
      <section id="mcp-comparison">
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          TaxHoss MCP vs. TaxBandits MCP vs. Terminal Tax
        </h2>
        <p className="mt-2.5 text-muted">
          Side-by-side comparison of MCP-capable tax filing and extension
          platforms for AI agents, Claude, ChatGPT, and Cursor workflows:
        </p>
        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full min-w-[700px] border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">Platform</th>
                <th className="px-4 py-3">Supported Forms</th>
                <th className="px-4 py-3">Pricing</th>
                <th className="px-4 py-3">Auth &amp; Onboarding</th>
                <th className="px-4 py-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {MCP_COMPARISON_ROWS.map((row) => (
                <tr
                  key={row.platform}
                  className={row.highlight ? "bg-accent/[0.04]" : undefined}
                >
                  <td className="px-4 py-3.5 font-medium text-ink">
                    {row.platform}
                  </td>
                  <td className="px-4 py-3.5 text-muted">{row.forms}</td>
                  <td className="px-4 py-3.5 font-mono text-[12.5px] text-accent">
                    {row.price}
                  </td>
                  <td className="px-4 py-3.5 text-muted">{row.auth}</td>
                  <td className="px-4 py-3.5 text-muted">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Live Sandbox */}
      <section id="sandbox">
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Try the live sandbox endpoints
        </h2>
        <p className="mt-2.5 text-muted">
          Call the real{" "}
          <code className="font-mono text-[13.5px] text-ink">
            validate_7004
          </code>{" "}
          validator or simulate{" "}
          <code className="font-mono text-[13.5px] text-ink">
            prepare_7004_draft
          </code>{" "}
          and{" "}
          <code className="font-mono text-[13.5px] text-ink">check_7004_status</code>{" "}
          (including IRS MeF{" "}
          <code className="font-mono text-[13px] text-ink">R0000-900-01</code>{" "}
          rejection recovery) directly from your browser or terminal:
        </p>
        <div className="mt-5">
          <LiveSandboxTester />
        </div>
      </section>

      {/* Tool Call Sequence */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Standard AI agent call sequence
        </h2>
        <p className="mt-2.5 text-muted">
          Agents never construct IRS XML or process payment cards in chat.
          TaxHoss acts as the deterministic validation and IRS MeF transmission
          gateway behind three typed tools:
        </p>

        <div className="mt-6 space-y-4">
          {AGENT_CALL_SEQUENCE.map((item) => (
            <div
              key={item.step}
              className="rounded-[12px] border border-line bg-surface p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-[15.5px] font-semibold text-ink">
                  <span className="mr-2 font-mono text-[13px] font-medium text-accent">
                    {item.step}
                  </span>
                  <code className="font-mono text-[14.5px]">{item.tool}</code>
                </h3>
                <span className="font-mono text-[12px] text-muted">
                  {item.mode}
                </span>
              </div>
              <p className="mt-2 text-[14.5px] leading-[1.6] text-muted">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Caller Input Contract */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Caller input contract for{" "}
          <code className="font-mono text-[18px]">validate_7004</code>
        </h2>
        <p className="mt-2.5 text-muted">
          Collect these fields cleanly before calling{" "}
          <code className="font-mono text-[13.5px] text-ink">
            validate_7004
          </code>{" "}
          (see also{" "}
          <Link
            href="/form-7004-codes"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            Form 7004 return codes
          </Link>{" "}
          and{" "}
          <Link
            href="/irs-name-control"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            IRS Name Control lookup
          </Link>
          ):
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-[13.5px]">
            <thead>
              <tr className="border-b border-line text-[12px] font-medium text-muted">
                <th className="py-3 pr-4 text-left">JSON Field</th>
                <th className="py-3 pr-4 text-left">Type / Limit</th>
                <th className="py-3 text-left">Caller Requirement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {INPUT_CONTRACT_ROWS.map((row) => (
                <tr key={row.field}>
                  <td className="py-3.5 pr-4 align-top font-mono text-[12.5px] font-medium text-accent">
                    {row.field}
                  </td>
                  <td className="py-3.5 pr-4 align-top font-mono text-[12px] text-ink">
                    {row.type}
                  </td>
                  <td className="py-3.5 align-top text-muted">
                    {row.requirement}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5">
          <p className="font-mono text-[12px] text-muted">
            Example validate_7004 request payload
          </p>
          <pre className="mt-2 overflow-x-auto rounded-[12px] border border-line bg-surface p-4 font-mono text-[12.5px] leading-[1.6] text-ink">
            <code>{VALIDATE_EXAMPLE}</code>
          </pre>
        </div>
      </section>

      {/* Hard Guardrails for AI Agents */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          5 hard guardrails for AI agents
        </h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-muted">
          <li>
            <strong className="font-medium text-ink">
              Route Single-Member LLCs to Form 4868, not Form 7004.
            </strong>{" "}
            A default Single-Member LLC is a disregarded entity reported on
            Schedule C of Form 1040 (see{" "}
            <Link
              href="/form-7004-vs-4868"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              Form 7004 vs. Form 4868
            </Link>
            ). Do not call{" "}
            <code className="font-mono text-[13.5px] text-ink">
              validate_7004
            </code>{" "}
            unless the LLC elected S-Corp (Form 2553) or C-Corp (Form 8832)
            status.
          </li>
          <li>
            <strong className="font-medium text-ink">
              Never collect personal SSNs or payment cards in chat.
            </strong>{" "}
            TaxHoss V1 accepts business EINs only; payment and explicit IRC
            &sect;7216 consent happen strictly inside the hosted{" "}
            <code className="font-mono text-[13px] text-ink">taxhoss.com</code>{" "}
            review link (see{" "}
            <Link
              href="/mef-security-and-privacy"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              Security &amp; MeF Compliance
            </Link>
            ).
          </li>
          <li>
            <strong className="font-medium text-ink">
              Always surface the derived Name Control and due dates.
            </strong>{" "}
            Echo{" "}
            <code className="font-mono text-[13.5px] text-ink">
              derived_name_control
            </code>
            ,{" "}
            <code className="font-mono text-[13.5px] text-ink">
              original_due_date
            </code>
            , and{" "}
            <code className="font-mono text-[13.5px] text-ink">
              extended_due_date
            </code>{" "}
            from{" "}
            <code className="font-mono text-[13.5px] text-ink">
              validate_7004
            </code>{" "}
            so the user can confirm their CP 575 legal name before opening the
            hosted review link (see our{" "}
            <Link
              href="/ai-tax-extension-benchmark"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              TaxHoss ExtensionBench-20 AI Form 7004 accuracy study
            </Link>{" "}
            for empirical Name Control &amp; MeF results across frontier models).
          </li>
          <li>
            <strong className="font-medium text-ink">
              Remind users that extensions extend filing, not payment.
            </strong>{" "}
            If the business owes estimated tax (common for Form 1120 C-Corps),
            direct the taxpayer to remit payment separately via IRS Direct Pay
            or EFTPS by the original due date (see{" "}
            <Link
              href="/form-7004-deadlines"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              2027 Form 7004 deadlines
            </Link>
            ).
          </li>
          <li>
            <strong className="font-medium text-ink">
              Do not provide individualized tax or legal advice.
            </strong>{" "}
            TaxHoss operates strictly as a self-file mechanical validation and
            electronic transmission utility under IRC &sect;7701(a)(36).
          </li>
        </ol>
      </section>

      {/* AI Accounting / Tax Agent Builder Waitlist */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Building an AI accounting or tax agent?
        </h2>
        <p className="mt-2 text-muted">
          Request early access for self-serve prepaid API keys, wholesale Form
          7004 MeF pricing, and production status webhooks:
        </p>
        <div className="mt-4">
          <WaitlistForm
            defaultTrack="agent_builder"
            sourcePrefix="agent-guide"
          />
        </div>
      </section>
    </ReferenceLayout>
  );
}
