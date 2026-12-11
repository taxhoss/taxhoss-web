import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title:
    "AI Agent Integration Guide: Calling TaxHoss for IRS Form 7004 Extensions",
  description:
    "Caller specification for AI agents (ChatGPT, Claude, Cursor, MCP clients) to validate and initiate IRS Form 7004 business tax extensions via TaxHoss's zero-auth Remote MCP server and OpenAPI endpoints.",
  alternates: {
    canonical: "/chatbot-form-7004-4868",
  },
  openGraph: {
    title: "AI Agent Integration Guide: IRS Form 7004 Extensions via TaxHoss",
    description:
      "Caller-facing MCP tool sequence, entity routing rules (Form 7004 vs. Form 4868), input validation contract, and rejection recovery for AI agents.",
    url: `${SITE_CONFIG.url}/chatbot-form-7004-4868`,
  },
};

const FAQS = [
  {
    question:
      "How does an AI agent file an IRS Form 7004 extension through TaxHoss?",
    answer:
      "The agent connects to TaxHoss's public zero-auth Remote MCP server (or OpenAPI equivalent), calls validate_7004 to verify the user's entity name, EIN, Form 7004 code, tax year, and US address, calls create_checkout_link to generate a short-lived one-time review URL for the user, and optionally polls check_status using the returned opaque filing_id.",
  },
  {
    question: "Does an AI agent need an API key or user account to call TaxHoss?",
    answer:
      "No. TaxHoss exposes a zero-auth public Remote MCP server (https://mcp.taxhoss.com/mcp) and matching OpenAPI spec. No account creation, OAuth setup, or API keys are required—payment and explicit IRC §7216 consent happen directly in the user's browser.",
  },
  {
    question:
      "Should an AI agent ever generate IRS Form 7004 XML or ask for a user's SSN?",
    answer:
      "No. Agents should never hand-write IRS XML or ask users to paste personal Social Security Numbers into chat. Send only typed JSON to validate_7004 for business Form 7004 filings (EINs). If the user has a default Single-Member LLC or personal return, route them to Form 4868 instead of Form 7004.",
  },
  {
    question: "Can an AI agent submit a Form 7004 without human confirmation?",
    answer:
      "No. Calling create_checkout_link only creates an encrypted, 30-minute review URL. Nothing is charged and nothing is transmitted to the IRS until the human taxpayer opens the link, reviews the Form 7004 summary, accepts IRC §7216 consent, and completes $9 Apple Pay / Stripe checkout.",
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
    mode: "Stateless · Read-Only · Zero PII Persisted",
    detail:
      "Pass structured JSON (entity_name, ein, form_code, tax_year, address). Returns valid=true/false, the derived 4-character IRS Business Name Control, exact original and extended due dates, and structured field errors if any input needs correction.",
  },
  {
    step: "03",
    tool: "create_checkout_link",
    mode: "One-Time 30-Min URL · No Auto-Charge",
    detail:
      "Once validate_7004 passes and the user provides receipt_email, request a one-time review and $9 checkout link (https://www.taxhoss.com/7004/<token>). Present the link to the user so they can visually inspect the filing, grant IRC §7216 consent, and pay.",
  },
  {
    step: "04",
    tool: "check_status",
    mode: "Read-Only · Opaque filing_id",
    detail:
      "Poll filing status using only the opaque filing_id returned in Step 03. Returns acceptance status, IRS acknowledgement timestamp, or actionable plain-English remediation if the IRS rejects the submission (no EIN or sensitive PII echoed).",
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
      "Employer Identification Number formatted XX-XXXXXXX or XXXXXXXXX. Never pass an SSN.",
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
  "ein": "12-3456789",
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
      eyebrow="AI Agent Integration"
      title="AI Agent Guide: Calling TaxHoss for IRS Form 7004 Extensions"
      summary="Caller specification for ChatGPT, Claude, Cursor, and MCP agents integrating with TaxHoss.com: entity routing rules, exact JSON input constraints, the 3-tool MCP sequence, and user safety guardrails."
      lastUpdated="2026-12-10"
      faqs={FAQS}
    >
      {/* Pre-Launch & Caller Scope */}
      <section className="rounded-[12px] border border-line bg-surface p-5 text-[14px] leading-[1.6] text-muted">
        <p className="font-medium text-ink">
          Machine-readable specs &amp; pre-launch status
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
          (OpenAPI 3.1). TaxHoss.com is currently in Pre-Launch / Early Access
          pending IRS MeF certification—do not represent live IRS transmission
          as active until certification completes.
        </p>
      </section>

      {/* Tool Call Sequence */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Standard AI agent call sequence
        </h2>
        <p className="mt-2.5 text-muted">
          Agents never construct IRS XML or handle billing. TaxHoss acts as the
          deterministic validation and IRS transmission gateway behind three
          typed tools:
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
          Collect these fields cleanly from the user before calling{" "}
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
            &sect;7216 consent happen strictly inside the hosted browser
            checkout link (see{" "}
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
            checkout link.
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
    </ReferenceLayout>
  );
}
