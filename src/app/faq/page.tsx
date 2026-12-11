import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { FaqSection, type FaqItem } from "@/components/FaqSection";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Frequently Asked Questions — TaxHoss & IRS Form 7004",
  description:
    "Everything humans and AI agents need to know about filing an IRS Form 7004 business tax extension, deadlines, Name Control rules, rejection codes, and TaxHoss MeF transmission.",
  alternates: {
    canonical: "/faq",
  },
  openGraph: {
    title: "Frequently Asked Questions — TaxHoss & IRS Form 7004",
    description:
      "Clear answers on IRS Form 7004 business tax extensions, Form 4868 vs. 7004, AI agent preparation workflows, MeF validation, pricing, and security.",
    url: `${SITE_CONFIG.url}/faq`,
  },
};

const FAQ_PAGE_ITEMS: FaqItem[] = [
  {
    question: "What is an IRS business tax extension (Form 7004)?",
    answer:
      "IRS Form 7004 (Application for Automatic Extension of Time To File Certain Business Income Tax, Information, and Other Returns) grants an automatic 6-month extension to file eligible federal business tax returns when properly completed and submitted by the original due date. You do not need to explain why you need more time, and no taxpayer signature is required.",
    links: [{ label: "See supported forms", href: "/forms" }],
  },
  {
    question: "Does filing Form 7004 give me more time to pay taxes owed?",
    answer:
      "No. An extension extends the time to file your return—never the time to pay tax owed. Any estimated federal tax balance is still due by the original return deadline, and IRS interest plus failure-to-pay penalties (generally 0.5% per month) accrue on unpaid balances after that date. If your business owes tentative tax, remit payment separately through IRS Direct Pay or EFTPS.",
    links: [{ label: "View 2027 deadline calendar", href: "/form-7004-deadlines" }],
  },
  {
    question: "Which extension form do I need—Form 7004 or Form 4868?",
    answer:
      "It depends on how the IRS classifies your entity. Multi-Member LLCs taxed as partnerships (Form 1065, Code 09), S-Corporations (Form 1120-S, Code 25), and C-Corporations (Form 1120, Code 12) file Form 7004. A default Single-Member LLC is a disregarded entity reported on Schedule C of your personal Form 1040, so it uses Form 4868 instead of Form 7004.",
    links: [
      { label: "Compare Form 7004 vs. Form 4868", href: "/form-7004-vs-4868" },
      { label: "Form 7004 return codes (09, 12, 25)", href: "/form-7004-codes" },
    ],
  },
  {
    question: "When are Form 7004 business tax extensions due?",
    answer:
      "For calendar-year businesses, Form 1065 (partnerships and multi-member LLCs) and Form 1120-S (S-Corporations) extensions are due March 15—extending the filing deadline 6 months to September 15. Form 1120 (C-Corporations) extensions are due April 15—extending the deadline to October 15. Under IRC §7503, if a due date falls on a weekend or legal holiday, it rolls forward to the next business day.",
    links: [{ label: "Full 2027 extension calendar", href: "/form-7004-deadlines" }],
  },
  {
    question: "Why does the IRS reject Form 7004 e-filings most often?",
    answer:
      "The #1 IRS Modernized e-File (MeF) rejection is R0000-900-01: a mismatch between the 9-digit EIN and the 4-character IRS Business Name Control derived from the legal name on your IRS CP 575 notice. Other common rejections include selecting the wrong Part I return code (such as filing Form 7004 for a Single-Member LLC), invalid tax-year start/end dates, or exceeding MeF street (35-char) and city (22-char) limits.",
    links: [
      { label: "Free Form 7004 Pre-Flight Checker", href: "/form-7004-checker" },
      { label: "IRS Name Control Lookup Tool", href: "/irs-name-control" },
    ],
  },
  {
    question: "What is an IRS 4-character Business Name Control?",
    answer:
      "The IRS Business Name Control is a 4-character code the IRS uses alongside your EIN to verify your entity identity in MeF. It is generally formed from the first four alphanumeric characters of your business's legal name as shown on your CP 575 EIN Confirmation Letter—omitting leading 'The' when followed by more than one word, stripping punctuation except '&' and '-', and ignoring spaces.",
    links: [{ label: "Derive your Name Control", href: "/irs-name-control" }],
  },
  {
    question: "How do AI agents prepare and transmit a Form 7004 through TaxHoss?",
    answer:
      "AI prepares; TaxHoss transmits. An AI agent (ChatGPT, Claude, Gemini, Cursor, or an accounting platform) collects the entity's Form 7004 fields, validates them deterministically through TaxHoss's stateless REST or MCP validation tool, and creates a short-lived hosted review link. The taxpayer opens that link in their own browser to verify the completed Form 7004, grant IRC §7216 consent, and authorize submission.",
    links: [
      { label: "AI Agent Integration Guide", href: "/ai" },
      { label: "Form 7004 API & Sandbox", href: "/form-7004-api" },
    ],
  },
  {
    question: "What fields must an AI agent validate before submitting Form 7004?",
    answer:
      "To pass IRS MeF schema validation cleanly, an agent must confirm: (1) a valid 9-digit EIN prefix, (2) exact Part I two-digit return code (09 for 1065, 25 for 1120-S, 12 for 1120), (3) exact legal business name and derived 4-character Name Control matching IRS records, (4) valid tax period start and end dates (calendar or fiscal), (5) MeF-compliant address lengths (35 chars street, 22 chars city, 2-letter state, 5- or 9-digit ZIP), and (6) Part II tentative tax, payments, and balance due lines.",
    links: [
      { label: "Test payload in Pre-Flight Checker", href: "/form-7004-checker" },
      { label: "Inspect OpenAPI 3.1 Spec", href: "/openapi.json", external: true },
    ],
  },
  {
    question: "How much does TaxHoss cost, and is a subscription required?",
    answer: `TaxHoss is ${SITE_CONFIG.priceDisplay} flat per Form 7004 filing with no subscription, no upsells, and no account required for solo business filers. Form 4868 individual extensions are planned at $5 flat after launch. Free pre-flight validation and sandbox testing are available with zero signup, and prepaid API keys with wholesale transmission are planned for AI accounting and tax platforms.`,
    links: [{ label: "Compare provider pricing", href: "/form-7004-api" }],
  },
  {
    question: "Are you an Authorized IRS e-file Provider yet?",
    answer:
      "Not yet. TaxHoss.com is currently in Pre-Launch / Early Access while completing our IRS e-Services e-File Application and Modernized e-File (MeF) Assurance Testing System (ATS) certification. No live filings are transmitted to the IRS until our application is approved and our ETIN is moved to Production.",
    links: [{ label: "Read MeF Compliance & Status", href: "/mef-security-and-privacy" }],
  },
  {
    question: "Is TaxHoss.com a CPA firm or paid tax preparer?",
    answer:
      "No. Under IRC §7701(a)(36), TaxHoss operates strictly as a self-file mechanical validation and electronic transmission utility—similar to consumer self-file software. We do not prepare returns on your behalf or provide individualized tax, legal, or accounting advice.",
  },
  {
    question: "Why doesn't Form 7004 require a taxpayer signature?",
    answer:
      "Unlike Forms 1065, 1120-S, or 1120, IRS Form 7004 does not require a taxpayer signature or Form 8879-PE e-file signature authorization. That makes Form 7004 ideal for a fast browser review and electronic transmission handoff once the taxpayer confirms the prepared data.",
  },
  {
    question: "How do AI agents and taxpayers handle payment safely?",
    answer:
      "TaxHoss never asks users to enter credit cards inside an AI chat window. After an agent validates the payload and generates an ephemeral draft link, the taxpayer reviews their Form 7004 on taxhoss.com, grants explicit IRC §7216 consent, and completes payment via Apple Pay or Stripe inside the hosted browser checkout.",
    links: [{ label: "View data boundary architecture", href: "/mef-security-and-privacy" }],
  },
  {
    question: "How is my EIN and business tax data protected?",
    answer:
      "The live validation endpoint is stateless and stores zero PII. Hosted filing draft links expire automatically after 30 minutes, all stored filing data is encrypted in transit and at rest in accordance with IRS Pub. 4557, explicit IRC §7216 consent is captured before any transmission, and taxpayer data is never used to train AI models.",
    links: [{ label: "Security & Pub. 4557 details", href: "/mef-security-and-privacy" }],
  },
];

export default function FaqPage() {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "TaxHoss",
        item: `${SITE_CONFIG.url}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Articles",
        item: `${SITE_CONFIG.url}/articles`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "FAQ",
        item: `${SITE_CONFIG.url}/faq`,
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <SiteHeader />

      <main className="mx-auto w-full max-w-[740px] flex-1 px-6 py-14 sm:py-20">
        {/* Centered Hero Header (GrantExtension-style) */}
        <header className="mb-10 text-center sm:mb-12">
          <h1 className="text-balance text-[clamp(32px,4.8vw,48px)] font-semibold leading-[1.1] tracking-[-0.03em] text-ink">
            Frequently asked questions
          </h1>
          <p className="mx-auto mt-4 max-w-[560px] text-[16.5px] leading-[1.6] text-ink/75 sm:mt-5 sm:text-[18.5px]">
            Everything humans and AI agents need to know about filing an IRS
            Form 7004 tax extension with TaxHoss.
          </p>

          {/* Accuracy & Technical Verification Callout */}
          <aside
            aria-label="Technical verification"
            className="mt-8 flex items-center justify-center gap-3.5 rounded-[10px] border border-line bg-surface/75 px-4 py-3 text-left"
          >
            <span
              aria-hidden="true"
              className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-[13px] font-semibold tracking-[-0.06em] text-canvas"
            >
              TH
              <span className="absolute right-[5px] top-[5px] h-[6px] w-[6px] rounded-full bg-accent" />
            </span>
            <div className="text-[13.5px] leading-[1.4] sm:text-[14.5px]">
              <p className="text-ink">
                Verified against{" "}
                <Link
                  href="/mef-security-and-privacy"
                  className="font-semibold text-accent underline-offset-4 hover:underline"
                >
                  IRS Form 7004 &amp; MeF Pub. 4163 specs
                </Link>{" "}
                <span className="text-muted">
                  &middot; Pre-launch pending IRS e-file certification
                </span>
              </p>
              <p className="mt-0.5 text-[12.5px] text-muted sm:text-[13px]">
                Last reviewed December 11, 2026
              </p>
            </div>
          </aside>
        </header>

        {/* Single-Card Collapsible FAQ List */}
        <FaqSection items={FAQ_PAGE_ITEMS} heading="" />

        {/* Lightweight Centered Bottom Callout */}
        <section className="mt-16 text-center sm:mt-20">
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink sm:text-[22px]">
            Still have questions?
          </h2>
          <p className="mx-auto mt-2.5 max-w-[460px] text-[15px] leading-[1.6] text-muted sm:text-[16px]">
            Validate your Form 7004 fields for free or inspect our REST and MCP
            transmission specs before the deadline.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/form-7004-checker"
              className="inline-flex w-full items-center justify-center rounded-[10px] border border-line bg-canvas px-5 py-2.5 text-[14px] font-medium text-ink transition hover:bg-surface sm:w-auto"
            >
              Free Pre-Flight Checker
            </Link>
            <Link
              href="/form-7004-api"
              className="inline-flex w-full items-center justify-center rounded-[10px] bg-accent px-5 py-2.5 text-[14px] font-medium text-canvas transition hover:bg-accent/90 sm:w-auto"
            >
              Explore API &amp; MCP
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
