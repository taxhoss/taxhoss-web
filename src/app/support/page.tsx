import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import type { FaqItem } from "@/components/FaqSection";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Customer Support & IRS Rejection Resolution",
  description:
    "TaxHoss.com customer support, IRS MeF rejection self-service triage, refund requests, and AI platform API integration assistance.",
  alternates: {
    canonical: "/support",
  },
  openGraph: {
    title: "Customer Support & IRS Rejection Resolution | TaxHoss",
    description:
      "Fast resolution for Form 7004 and Form 4868 filings, IRS rejection codes (R0000-900-01), receipts, and AI agent integrations.",
    url: `${SITE_CONFIG.url}/support`,
  },
};

const SUPPORT_CHANNELS = [
  {
    topic: "Filing status, IRS rejections & refund requests",
    contact: "support@taxhoss.com",
    sla: "Within 1 business day (same-day priority during March 1–15 and April 1–15 peak filing windows)",
    note: "Include your opaque filing_id and receipt email. Never send a full SSN or EIN by email.",
  },
  {
    topic: "AI agent builders, MCP & prepaid API keys",
    contact: "developers@taxhoss.com",
    sla: "Within 1 business day",
    note: "Include your platform name, expected annual Form 7004 / 4868 volume, and whether you use REST or Streamable HTTP MCP.",
  },
  {
    topic: "Security disclosures & IRS Pub. 4557 inquiries",
    contact: "security@taxhoss.com",
    sla: "Priority triage within 24 hours",
    note: "For vulnerability disclosures, IRC §7216 compliance questions, or data deletion verification.",
  },
];

const SELF_SERVICE_CARDS = [
  {
    title: "Fix an IRS MeF Rejection Code",
    description:
      "Look up exact remediation steps for R0000-900-01 (Name Control mismatch), R0000-932-02 (duplicate filing), and F7004 rules.",
    href: "/form-7004-rejection-codes",
    cta: "Open Rejection Code Guide",
  },
  {
    title: "Verify Your 4-Character IRS Name Control",
    description:
      "Check how the IRS derives your Business Name Control from your CP 575 legal name before retransmitting.",
    href: "/irs-name-control",
    cta: "Run Name Control Lookup",
  },
  {
    title: "Check Service & IRS Certification Status",
    description:
      "View live API operational status, IRS Pub. 3112 MeF ATS progress, and machine-readable /api/status JSON.",
    href: "/status",
    cta: "View Live Status",
  },
  {
    title: "Review Refund & Retransmission Policy",
    description:
      "Free retransmission on IRS rejections, 100% refund prior to transmission or on duplicate filings.",
    href: "/refund-policy",
    cta: "Read Refund Policy",
  },
];

const FAQS: FaqItem[] = [
  {
    question: "Should I include my SSN or EIN when emailing TaxHoss support?",
    answer:
      "Never. Email is not an encrypted taxpayer vault. Provide only your opaque filing_id (e.g., sbx_ok_... or live filing_id) and the receipt_email used on your filing.",
  },
  {
    question: "Can TaxHoss support give me personalized tax or legal advice?",
    answer:
      "No. Under IRC §7701(a)(36), TaxHoss operates strictly as a self-file mechanical validation and electronic transmission utility. Our support team helps with technical validation errors, IRS MeF rejection codes, receipts, and refunds—not individualized tax advisory.",
  },
];

export default function SupportPage() {
  return (
    <ReferenceLayout
      currentPath="/support"
      eyebrow="Pillar II · Customer Support"
      title="TaxHoss Support & Rejection Resolution"
      summary="Self-service diagnostics for IRS MeF rejections, direct email support with clear response SLAs, and technical integration support for AI agent and accounting platform builders."
      lastUpdated="2026-12-11"
      datePublished="2026-12-11"
      faqs={FAQS}
    >
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Fastest self-service tools
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {SELF_SERVICE_CARDS.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group flex flex-col justify-between rounded-[12px] border border-line bg-surface p-5 transition hover:border-ink/30"
            >
              <div>
                <h3 className="text-[15.5px] font-semibold text-ink group-hover:text-accent">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-[1.6] text-muted">
                  {card.description}
                </p>
              </div>
              <span className="mt-4 text-[13px] font-medium text-ink">
                {card.cta} &rarr;
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Direct support channels &amp; response targets
        </h2>
        <div className="mt-4 divide-y divide-line rounded-[12px] border border-line bg-canvas">
          {SUPPORT_CHANNELS.map((ch) => (
            <div key={ch.contact} className="p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-[15px] font-semibold text-ink">
                  {ch.topic}
                </h3>
                <a
                  href={`mailto:${ch.contact}`}
                  className="font-mono text-[13px] font-medium text-accent hover:underline"
                >
                  {ch.contact}
                </a>
              </div>
              <p className="mt-1.5 font-mono text-[12px] text-ink">
                Target response: {ch.sla}
              </p>
              <p className="mt-1.5 text-[13.5px] text-muted">{ch.note}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[12px] border border-line bg-surface p-5 text-[13.5px] leading-[1.6] text-muted">
        <p>
          TaxHoss is founded and technically reviewed by{" "}
          <Link
            href="/about"
            className="font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            {SITE_CONFIG.reviewer.displayTitle} ({SITE_CONFIG.reviewer.displayCredential})
          </Link>
          . Read our full{" "}
          <Link
            href="/mef-security-and-privacy"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            Security &amp; IRS MeF Compliance Architecture
          </Link>
          .
        </p>
      </section>
    </ReferenceLayout>
  );
}
