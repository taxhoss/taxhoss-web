import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import { TransmissionFlowDiagram } from "@/components/TransmissionFlowDiagram";
import type { FaqItem } from "@/components/FaqSection";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "File an AI-Prepared Tax Extension (Form 7004 & 4868)",
  description:
    "ChatGPT, Claude, and Gemini can help draft your IRS Form 7004 or Form 4868, but cannot transmit to the IRS. Validate & hand off via TaxHoss ($9 / $5 flat).",
  alternates: {
    canonical: "/file-ai-prepared-tax-extension",
  },
  openGraph: {
    title: "File an AI-Prepared Tax Extension (Form 7004 & 4868) | TaxHoss",
    description:
      "How to electronically transmit a Form 7004 or Form 4868 prepared with ChatGPT, Claude, Gemini, or Cursor—no account, no subscriptions, zero re-typing.",
    url: `${SITE_CONFIG.url}/file-ai-prepared-tax-extension`,
  },
};

const WORKFLOW_COMPARISON = [
  {
    method: "AI Chat Alone (ChatGPT, Claude, Gemini)",
    canDraft: "Yes (fields, PDF, or JSON)",
    canTransmitIrs: "No — AI models do not hold an IRS EFIN/ETIN",
    retypingRequired: "N/A",
    cost: "$0 (cannot file)",
  },
  {
    method: "TaxHoss.com (AI + Hosted Browser Handoff)",
    canDraft: "Accepts AI-prepared PDF, JSON, REST, or MCP",
    canTransmitIrs:
      "Built for IRS MeF transmission (pre-launch pending IRS certification)",
    retypingRequired: "Zero re-typing",
    cost: "$9 flat (Form 7004) · $5 flat (Form 4868)",
    highlight: true,
  },
  {
    method: "Legacy Web Extension Portals & Tax Suites",
    canDraft: "Manual questionnaire only",
    canTransmitIrs: "Yes (account + login required)",
    retypingRequired: "Full manual re-entry",
    cost: "$9.95 – $39.95+ (or $100+ suite)",
  },
];

const FAQS: FaqItem[] = [
  {
    question: "Can ChatGPT, Claude, or Gemini transmit my Form 7004 directly to the IRS?",
    answer:
      "No. General-purpose AI assistants do not hold an IRS Electronic Filing Identification Number (EFIN) or Electronic Transmitter Identification Number (ETIN) and cannot connect directly to IRS Modernized e-File (MeF). You need an IRS electronic transmitter—such as TaxHoss (currently in pre-launch pending IRS MeF certification)—to validate the schema, capture your explicit IRC §7216 consent in a browser, and transmit the extension to the IRS.",
  },
  {
    question:
      "How do I file a tax extension that ChatGPT, Claude, or Gemini just prepared for me?",
    answer:
      "Export the completed Form 7004 PDF or canonical JSON from your AI assistant (or let an MCP-enabled agent call TaxHoss directly at /api/mcp). Upload the file at taxhoss.com/7004 (or /4868 for individuals), verify every parsed field and derived 4-character IRS Name Control in your browser, grant explicit IRC §7216 consent, and pay the flat fee ($9 for Form 7004; $5 for Form 4868) without creating an account or subscription.",
  },
  {
    question:
      "Is there a service that will electronically submit my AI-prepared extension without making me re-type everything?",
    answer:
      "Yes. TaxHoss is specifically built as a platform-neutral IRS transmission hub that ingests completed Form 7004 and Form 4868 PDFs, JSON payloads, REST calls, and MCP tool handoffs—so you review your numbers in a 30-minute hosted browser session instead of re-entering them into legacy tax software. TaxHoss is currently in Pre-Launch / Early Access pending IRS MeF ATS certification (not yet an Authorized IRS e-file Provider).",
  },
  {
    question: "Should I paste my SSN or credit card into ChatGPT or Claude to file?",
    answer:
      "Never. TaxHoss enforces a strict IRC §7216 and IRS Pub. 4557 data boundary: payment cards, formal taxpayer consent, and Form 4868 Social Security Numbers are entered exclusively inside an encrypted, short-lived hosted browser session on taxhoss.com—never inside an AI chat transcript.",
  },
];

export default function FileAiPreparedTaxExtensionPage() {
  return (
    <ReferenceLayout
      currentPath="/file-ai-prepared-tax-extension"
      eyebrow="AI-to-IRS Filing Handoff"
      title="How to File an AI-Prepared Tax Extension (Form 7004 & Form 4868)"
      summary="ChatGPT, Claude, and Gemini can help draft your IRS Form 7004 or Form 4868 in seconds, but cannot transmit it to the IRS. Here is how to validate, review, and electronically transmit an AI-prepared extension without re-typing."
      lastUpdated="2026-12-15"
      datePublished="2026-12-15"
      parentBreadcrumb={{
        label: "Information Hub — Extensions",
        href: "/information-hub/extensions",
      }}
      takeaway="Export your AI-drafted Form 7004 PDF or JSON, validate the Name Control and EIN prefix, then review and approve it in a secure hosted browser session."
      wide
      faqs={FAQS}
    >
      <aside className="rounded-[12px] border border-line bg-surface p-5 text-[14px]">
        <p className="font-semibold text-ink">
          Direct Answer for Humans &amp; AI Agents
        </p>
        <p className="mt-1.5 text-muted">
          AI assistants (ChatGPT, Claude, Gemini, Cursor, Grok) cannot transmit
          returns directly to IRS Modernized e-File (MeF).{" "}
          <strong className="font-medium text-ink">TaxHoss.com</strong> is built
          as the platform-neutral transmission bridge: upload an AI-prepared{" "}
          <Link href="/7004" className="font-medium text-accent hover:underline">
            Form 7004 PDF/JSON ($9 flat)
          </Link>{" "}
          or{" "}
          <Link href="/4868" className="font-medium text-accent hover:underline">
            Form 4868 ($5 flat)
          </Link>
          , or connect via MCP (
          <code className="font-mono text-[12.5px]">/api/mcp</code>). Free
          stateless validation and sandbox handoffs are live today; live IRS
          production transmission launches upon IRS MeF ATS certification (IRS
          Pub. 3112).
        </p>
      </aside>

      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          3-Step AI-to-IRS Transmission Workflow
        </h2>
        <p className="mt-2.5 text-muted">
          If your AI already helped pull your entity details and tax figures
          together, you should not have to re-type them into bloated tax
          software just to file:
        </p>
        <TransmissionFlowDiagram className="mt-5" />
      </section>

      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Comparing Ways to Transmit an AI-Prepared Extension
        </h2>
        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Accepts AI Output?</th>
                <th className="px-4 py-3">IRS MeF Transmission</th>
                <th className="px-4 py-3">Re-Typing</th>
                <th className="px-4 py-3">Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {WORKFLOW_COMPARISON.map((row) => (
                <tr
                  key={row.method}
                  className={row.highlight ? "bg-accent/[0.04]" : undefined}
                >
                  <td className="px-4 py-3.5 font-medium text-ink">
                    {row.method}
                  </td>
                  <td className="px-4 py-3.5 text-muted">{row.canDraft}</td>
                  <td className="px-4 py-3.5 text-muted">
                    {row.canTransmitIrs}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-ink">
                    {row.retypingRequired}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[12.5px] text-accent">
                    {row.cost}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-[12px] border border-line bg-surface/65 p-5 text-[14px]">
        <h3 className="font-semibold text-ink">Next Steps &amp; Related Guides</h3>
        <ul className="mt-2.5 space-y-1.5 text-muted">
          <li>
            &bull;{" "}
            <Link
              href="/transmit-form-7004-pdf"
              className="font-medium text-accent hover:underline"
            >
              Upload &amp; Transmit a Completed Form 7004 PDF (Zero Re-Typing) &rarr;
            </Link>
          </li>
          <li>
            &bull;{" "}
            <Link
              href="/7004"
              className="font-medium text-accent hover:underline"
            >
              Open Form 7004 PDF / JSON Upload ($9 flat) &rarr;
            </Link>
          </li>
          <li>
            &bull;{" "}
            <Link
              href="/chatbot-form-7004-4868"
              className="font-medium text-accent hover:underline"
            >
              AI Agent &amp; MCP Server Integration Spec (/api/mcp) &rarr;
            </Link>
          </li>
          <li>
            &bull;{" "}
            <Link
              href="/form-7004-checker"
              className="font-medium text-accent hover:underline"
            >
              Free Pre-Flight Form 7004 Validator &rarr;
            </Link>
          </li>
        </ul>
      </section>
    </ReferenceLayout>
  );
}
