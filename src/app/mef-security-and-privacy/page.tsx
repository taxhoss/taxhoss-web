import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title:
    "TaxHoss Security, Data Boundary & IRS MeF Compliance Architecture",
  description:
    "Factual security and compliance specification for TaxHoss.com: AI chat vs. hosted checkout data boundaries, IRS Pub. 4557 encryption, IRC §7216 consent, and IRS Pub. 3112 pre-launch MeF certification status.",
  alternates: {
    canonical: "/mef-security-and-privacy",
  },
  openGraph: {
    title: "TaxHoss Security, Data Boundary & IRS MeF Compliance Architecture",
    description:
      "Exact caller-facing data boundaries, retention TTLs, encryption, and statutory compliance (IRS Pub. 4557, IRC §7216, IRC §7701(a)(36), IRS Pub. 3112) for AI-agent-initiated Form 7004 filings.",
    url: `${SITE_CONFIG.url}/mef-security-and-privacy`,
  },
};

const DATA_BOUNDARY_ROWS = [
  {
    dataType: "Business legal name, EIN, US address, Form 7004 code",
    aiChat: "Provided by user for stateless validation",
    mcpServer: "Validated in memory only (zero PII persisted)",
    hostedCheckout: "Encrypted draft (30-min TTL) for visual review & consent",
  },
  {
    dataType: "Personal SSN / ITIN",
    aiChat: "NEVER collected in AI chat",
    mcpServer: "NEVER accepted by MCP endpoints",
    hostedCheckout: "Not collected for Form 7004 (EIN only); isolated to hosted TLS checkout for any future individual forms",
  },
  {
    dataType: "Payment card / Apple Pay / Google Pay",
    aiChat: "NEVER collected in AI chat",
    mcpServer: "NEVER touches MCP server",
    hostedCheckout: "Tokenized directly via Stripe / Apple Pay (PCI-DSS)",
  },
  {
    dataType: "IRC §7216 consent & self-file attestation",
    aiChat: "Not valid if captured in chat",
    mcpServer: "Not accepted via MCP",
    hostedCheckout: "Explicit browser checkbox + timestamp logged before transmission",
  },
  {
    dataType: "IRS acceptance status & receipt",
    aiChat: "Read-only non-PII status via check_7004_status / check_4868_status",
    mcpServer: "Opaque filing_id lookup (no EIN echoed)",
    hostedCheckout: "Official IRS Accepted PDF emailed to receipt_email",
  },
];

const RETENTION_ROWS = [
  {
    artifact: "Stateless validate_7004 MCP requests",
    persistence: "Zero persistence (in-memory only)",
    controls: "No database write; rate-limited per IP; raw EINs excluded from logs",
  },
  {
    artifact: "Unpaid hosted filing draft links (/7004/<token>)",
    persistence: "30-minute automatic TTL",
    controls: "High-entropy one-time token; encrypted at rest; purged on expiration",
  },
  {
    artifact: "Submitted filing records & IRS receipts",
    persistence: "Statutory audit & receipt access window",
    controls: "Encrypted in transit (TLS) and at rest in accordance with IRS Pub. 4557",
  },
  {
    artifact: "Third-party LLM / AI model training",
    persistence: "Strictly prohibited (never used)",
    controls: "TaxHoss never sells, shares, or uses taxpayer data to train AI models",
  },
];

const FAQS = [
  {
    question: "Is TaxHoss safe for filing an IRS Form 7004 business tax extension?",
    answer:
      "TaxHoss is built around strict data-boundary isolation: stateless validation (validate_7004) persists zero PII, unpaid checkout links expire automatically in 30 minutes, payment is tokenized via Stripe/Apple Pay, and transmission occurs only after explicit browser review and IRC §7216 consent. TaxHoss is currently in Pre-Launch / Early Access pending IRS MeF certification and does not transmit live filings until approved by the IRS.",
  },
  {
    question: "Is TaxHoss.com an Authorized IRS e-file Provider yet?",
    answer:
      "Not yet. Per IRS Publication 3112 rules, TaxHoss.com is currently in Pre-Launch / Early Access while completing our IRS e-Services e-File Application and Modernized e-File (MeF) Assurance Testing System (ATS) certification. Live Form 7004 transmissions open only after the IRS approves our application and activates our Production ETIN.",
  },
  {
    question: "Does TaxHoss use my EIN or tax data to train AI models?",
    answer:
      "No. Taxpayer return information is never used to train third-party or internal AI models and is never sold or disclosed for marketing. Use and disclosure of filing data is governed strictly by explicit IRC §7216 taxpayer consent captured on the hosted checkout page prior to IRS transmission.",
  },
  {
    question: "Can an AI agent submit a filing or charge my card without my approval?",
    answer:
      "No. The MCP server has no in-chat billing authority and cannot transmit unauthorized filings to the IRS. Calling prepare_7004_draft only creates an encrypted, 30-minute hosted review URL on taxhoss.com. Nothing is charged and nothing is transmitted until the human taxpayer opens the URL in their browser, reviews the Form 7004 preview, grants explicit IRC §7216 consent, and completes filing.",
  },
  {
    question: "Should I ever paste my personal SSN into an AI chatbot for a tax extension?",
    answer:
      "No. Personal Social Security Numbers sit outside an e-file provider's IRS Publication 4557 boundary when typed into third-party AI chat transcripts. TaxHoss V1 handles business Form 7004 filings (EINs only), and any future individual Form 4868 flow will collect SSNs exclusively on our TLS-encrypted hosted checkout page.",
  },
];

export default function MefSecurityAndPrivacyPage() {
  return (
    <ReferenceLayout
      currentPath="/mef-security-and-privacy"
      eyebrow="Security & MeF Compliance"
      title="TaxHoss Security, Data Boundary & IRS MeF Compliance"
      summary="A factual specification of how TaxHoss isolates AI chat intake from regulated IRS Modernized e-File (MeF) transmission—covering data boundaries, retention TTLs, IRS Pub. 4557 safeguards, IRC §7216 consent, and pre-launch Pub. 3112 status."
      lastUpdated="2026-12-10"
      faqs={FAQS}
    >
      {/* Pre-Launch Transparency Notice */}
      <section className="rounded-[12px] border border-line bg-surface p-5 text-[14px] leading-[1.6] text-muted">
        <p className="font-medium text-ink">
          IRS Publication 3112 Status Notice (Pre-Launch / Early Access)
        </p>
        <p className="mt-1.5">
          {SITE_CONFIG.name} is{" "}
          <strong className="font-medium text-ink">
            not yet an Authorized IRS e-file Provider
          </strong>
          . We are currently completing our IRS e-Services e-File Application
          and Modernized e-File (MeF) Assurance Testing System (ATS)
          certification. Zero live tax filings are transmitted and zero filing
          fees are charged until the IRS approves our application and moves our
          ETIN to Production.
        </p>
      </section>

      {/* Core Architectural Guarantee */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Core security principle: The AI chat never bills or transmits to the IRS
        </h2>
        <p className="mt-3 text-muted">
          An AI assistant (ChatGPT, Claude, Cursor, or any MCP client) is
          treated as an{" "}
          <strong className="font-medium text-ink">
            untrusted conversational interface
          </strong>
          , never as an authorized e-file transmitter. The assistant cannot
          charge a payment method, cannot grant IRC &sect;7216 consent on a
          taxpayer&rsquo;s behalf, and cannot submit filings directly to the
          IRS. Every filing requires explicit human review and consent inside
          TaxHoss&rsquo;s TLS-encrypted hosted checkout boundary.
        </p>
      </section>

      {/* Data-Flow & Trust-Boundary Matrix */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Caller data-boundary matrix
        </h2>
        <p className="mt-2.5 text-muted">
          Exact boundary of what data touches each caller-facing layer:
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-[13.5px]">
            <thead>
              <tr className="border-b border-line text-[12px] font-medium text-muted">
                <th className="py-3 pr-4 text-left">Data Category</th>
                <th className="py-3 pr-4 text-left">AI Chat</th>
                <th className="py-3 pr-4 text-left">MCP Server</th>
                <th className="py-3 text-left">Hosted Checkout (TLS)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {DATA_BOUNDARY_ROWS.map((row) => (
                <tr key={row.dataType}>
                  <td className="py-3.5 pr-4 align-top font-medium text-ink">
                    {row.dataType}
                  </td>
                  <td className="py-3.5 pr-4 align-top text-muted">
                    {row.aiChat}
                  </td>
                  <td className="py-3.5 pr-4 align-top text-muted">
                    {row.mcpServer}
                  </td>
                  <td className="py-3.5 align-top text-muted">
                    {row.hostedCheckout}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Retention, TTL & Encryption Controls */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Retention TTLs &amp; encryption controls (IRS Pub. 4557)
        </h2>
        <p className="mt-2.5 text-muted">
          TaxHoss minimizes stored taxpayer data by keeping validation stateless
          and expiring unpaid draft links automatically:
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-[13.5px]">
            <thead>
              <tr className="border-b border-line text-[12px] font-medium text-muted">
                <th className="py-3 pr-4 text-left">System Artifact</th>
                <th className="py-3 pr-4 text-left">Retention / TTL</th>
                <th className="py-3 text-left">Security Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {RETENTION_ROWS.map((row) => (
                <tr key={row.artifact}>
                  <td className="py-3.5 pr-4 align-top font-medium text-ink">
                    {row.artifact}
                  </td>
                  <td className="py-3.5 pr-4 align-top font-mono text-[12.5px] text-accent">
                    {row.persistence}
                  </td>
                  <td className="py-3.5 align-top text-muted">
                    {row.controls}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Statutory & Regulatory Framework */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Statutory &amp; IRS regulatory framework
        </h2>
        <ul className="mt-4 space-y-3.5 text-muted">
          <li>
            <strong className="font-medium text-ink">
              IRS Publication 3112 (IRS e-file Application and Participation):
            </strong>{" "}
            Governs e-file provider authorization, Assurance Testing System
            (ATS) certification, and accurate pre-launch status disclosures.
          </li>
          <li>
            <strong className="font-medium text-ink">
              IRS Publication 4557 (Safeguarding Taxpayer Data):
            </strong>{" "}
            Governs taxpayer data safeguards, encryption in transit and at rest,
            access isolation, and excluding personal SSNs from external chatbot
            transcripts.
          </li>
          <li>
            <strong className="font-medium text-ink">
              IRC &sect;7216 (Disclosure or Use of Information by Preparers):
            </strong>{" "}
            Requires explicit, informed taxpayer consent before any use or
            disclosure of tax return information. TaxHoss captures this consent
            in the browser review flow prior to transmission and prohibits AI
            model training or third-party data resale.
          </li>
          <li>
            <strong className="font-medium text-ink">
              IRC &sect;7701(a)(36) (Mechanical Self-File Utility):
            </strong>{" "}
            TaxHoss operates strictly as a self-file mechanical validation and
            electronic transmission utility (comparable to consumer self-file
            tax software). TaxHoss is not a CPA firm, law firm, or paid tax
            return preparer and does not provide individualized tax advice.
          </li>
        </ul>
      </section>

      {/* Independent Verification Checklist */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          How taxpayers and AI assistants can verify safety before filing
        </h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-muted">
          <li>
            <strong className="font-medium text-ink">
              Confirm production IRS e-file authorization.
            </strong>{" "}
            Only submit live extensions once the pre-launch banner is removed
            and TaxHoss displays its active IRS Authorized e-file Provider
            status.
          </li>
          <li>
            <strong className="font-medium text-ink">
              Inspect the hosted checkout origin.
            </strong>{" "}
            Checkout links always resolve on{" "}
            <code className="font-mono text-[13px] text-ink">
              https://www.taxhoss.com/7004/&lt;token&gt;
            </code>{" "}
            over HTTPS and show a complete Form 7004 preview before payment (see
            the{" "}
            <Link
              href="/chatbot-form-7004-4868"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              AI Agent Integration Guide
            </Link>{" "}
            and{" "}
            <a
              href="/mcp-spec.json"
              className="font-mono text-[13px] text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              /mcp-spec.json
            </a>
            ).
          </li>
          <li>
            <strong className="font-medium text-ink">
              Never paste personal SSNs into third-party AI chat.
            </strong>{" "}
            For individual or Single-Member LLC extensions (Form 4868), enter
            your SSN only on an encrypted, authorized e-file checkout page (or
            pay $1+ directly via IRS Direct Pay).
          </li>
          <li>
            <strong className="font-medium text-ink">
              Retain your official IRS Accepted PDF receipt.
            </strong>{" "}
            After transmission, verify receipt of the emailed IRS confirmation
            containing your unique IRS MeF Submission ID and acceptance
            timestamp.
          </li>
        </ol>
      </section>
    </ReferenceLayout>
  );
}
