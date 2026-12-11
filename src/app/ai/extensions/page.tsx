import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { FaqSection, type FaqItem } from "@/components/FaqSection";
import { ReviewerBanner } from "@/components/ReviewerBanner";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Information Hub — Extensions: IRS Form 7004 & 4868 Reference",
  description:
    "20 CPA-reviewed IRS tax extension topics for humans and AI agents: Form 7004 rejection codes, 5-day perfection period, Name Control rules, entity routing, penalties, state conformity, and MeF transmission.",
  alternates: {
    canonical: "/ai/extensions",
  },
  openGraph: {
    title: "Information Hub — Extensions: IRS Form 7004 & 4868 Reference | TaxHoss",
    description:
      "CPA-reviewed IRS extension preparation and filing reference covering Form 7004, Form 4868, MeF rejection prevention, entity edge cases, and AI agent transmission workflows.",
    url: `${SITE_CONFIG.url}/ai/extensions`,
  },
};

interface TopicCluster {
  id: string;
  label: string;
  title: string;
  items: FaqItem[];
}

const EXTENSION_CLUSTERS: TopicCluster[] = [
  {
    id: "rejection-prevention",
    label: "01 – 05",
    title: "IRS Rejection Prevention & MeF Approval Rules",
    items: [
      {
        question:
          "1. What are the most common IRS Form 7004 MeF rejection codes (R0000-900-01, F7004-*, R0000-194) and how do you fix them?",
        answer:
          "The most frequent IRS Modernized e-File (MeF) Form 7004 rejections are R0000-900-01 (EIN and 4-character Business Name Control mismatch against IRS e-File database records), R0000-194 (duplicate submission—an extension for that EIN, return code, and tax period was already accepted), and schema/business rule rejections such as invalid EIN prefixes, mismatched Part I form code vs. entity filing requirement, or invalid tax period begin/end dates. To remediate deterministically: verify the exact legal name on the taxpayer's IRS CP 575 or Letter 147C, re-derive the 4-character Name Control, confirm the return code (09 for 1065, 25 for 1120-S, 12 for 1120), validate address field lengths (35-char street / 22-char city), and check whether a prior accepted Submission ID already exists before retransmitting.",
        links: [
          { label: "Free Form 7004 Pre-Flight Checker", href: "/form-7004-checker" },
          { label: "IRS Name Control Lookup", href: "/irs-name-control" },
        ],
      },
      {
        question:
          "2. How does the IRS 5-day e-file perfection period work if a Form 7004 or Form 4868 is rejected?",
        answer:
          "Under IRS Publication 4163 (MeF Information for Authorized IRS e-File Providers), when an electronic extension transmitted on or before the due date is rejected by IRS MeF, the filer generally receives a 5-calendar-day perfection period to correct the error and retransmit electronically (or file on paper with a copy of the rejection notice). If the corrected transmission is accepted within the 5-day perfection window, the IRS treats the extension as timely filed as of the original transmission date. Missing that 5-day window forfeits timely-filing protection, so both humans and AI agents should monitor acknowledgment status immediately rather than assuming a submitted payload was accepted.",
        links: [{ label: "2027 Form 7004 Deadlines", href: "/form-7004-deadlines" }],
      },
      {
        question:
          "3. What is the complete line-by-line preparation blueprint for IRS Form 7004 (Part I and Part II)?",
        answer:
          "Form 7004 requires exact header and part-level data: Legal Name (matching IRS records), 9-digit EIN (with a valid IRS campus prefix), domestic or foreign address adhering to MeF limits (35 characters max for street address, 22 characters max for city, 2-letter state code, 5- or 9-digit ZIP), Part I Line 1 (exact 2-digit return code: 09 for Form 1065, 25 for Form 1120-S, 12 for Form 1120), Part II Line 2/3/4 foreign corporation and consolidated group checkboxes where applicable, Line 5a (calendar year or fiscal tax year begin/end dates), Line 5b (short-year reason checkbox if applicable), Line 6 (tentative total tax), Line 7 (total payments and refundable credits), and Line 8 (balance due, Line 6 minus Line 7). No signature is required on Form 7004.",
        links: [
          { label: "Form 7004 Return Codes (09, 12, 25)", href: "/form-7004-codes" },
          { label: "Inspect OpenAPI 3.1 Schema", href: "/openapi.json", external: true },
        ],
      },
      {
        question:
          "4. How do fiscal-year and short-year Form 7004 rules work on Lines 5a and 5b?",
        answer:
          "For non-calendar fiscal years or short tax years (such as a newly formed LLC, a dissolved entity, a mid-year S-Corporation election, or an accounting period change), Form 7004 Part II Line 5a must specify the exact tax year beginning and ending dates, and Line 5b requires checking the reason for the short tax year (Initial return, Final return, Change in accounting period, Consolidated return to be filed, or Other). Generally, partnerships (Form 1065) and S-Corporations (Form 1120-S) must file by the 15th day of the 3rd month after the tax year closes, while C-Corporations (Form 1120) file by the 15th day of the 4th month (except June 30 fiscal-year C-Corps, which follow the 3rd-month rule under IRC §6072).",
        links: [{ label: "Fiscal & IRC §7503 Deadline Rules", href: "/form-7004-deadlines" }],
      },
      {
        question:
          "5. CP 575 vs. Letter 147C: How do you verify an exact IRS legal name and EIN before e-filing?",
        answer:
          "The IRS MeF system matches your filing against the exact entity name stored in the IRS Business Master File (BMF), not a trade name or DBA. The two primary source documents are Notice CP 575 (the original EIN assignment letter issued when the EIN was created) and Letter 147C (an official EIN Verification Letter the IRS faxes or mails if the CP 575 was lost). Always derive the 4-character Business Name Control from the exact legal name printed on CP 575 or Letter 147C—never from a bank statement, state certificate of formation if amended later, or marketing DBA.",
        links: [{ label: "IRS Name Control Lookup Tool", href: "/irs-name-control" }],
      },
    ],
  },
  {
    id: "entity-routing",
    label: "06 – 10",
    title: "Entity Classification & Form-Routing Edge Cases",
    items: [
      {
        question:
          "6. LLC Tax Extension Decision Matrix: How do SMLLCs, MMLLCs, S-Corps, C-Corps, and late Form 2553 elections route?",
        answer:
          "IRS extension form selection follows federal tax classification—not state LLC status. A default Single-Member LLC (SMLLC) is a disregarded entity reported on Schedule C of Form 1040 and uses Form 4868 (due April 15). A default Multi-Member LLC (MMLLC) files Form 1065 and uses Form 7004 Code 09 (due March 15). An LLC that elected S-Corporation status (Form 2553) files Form 1120-S and uses Form 7004 Code 25 (due March 15). An LLC that elected C-Corporation status (Form 8832) files Form 1120 and uses Form 7004 Code 12 (due April 15). Spousal LLCs in community property states electing Qualified Joint Venture treatment report on Schedule C (Form 4868), whereas late S-Corp elections generally require aligning the extension with the intended return type while preserving Rev. Proc. 2013-30 relief.",
        links: [
          { label: "Form 7004 vs. Form 4868 Guide", href: "/form-7004-vs-4868" },
          { label: "Supported Business Forms", href: "/forms" },
        ],
      },
      {
        question:
          "7. How does Form 4868 work for individuals, sole proprietors, and Single-Member LLCs?",
        answer:
          "IRS Form 4868 (Application for Automatic Extension of Time To File U.S. Individual Income Tax Return) provides an automatic 6-month extension for Form 1040 filers—including sole proprietors and default Single-Member LLCs reporting business activity on Schedule C—moving the April 15 filing deadline to October 15. Individuals can either e-file Form 4868 directly (even with $0 tax due) or obtain an automatic extension without filing Form 4868 by making an electronic extension payment through IRS Direct Pay or EFTPS designated specifically for Form 4868. TaxHoss launches with Form 7004 ($9 flat) first, with Form 4868 ($5 flat) planned next.",
        links: [{ label: "Compare Form 7004 vs. Form 4868", href: "/form-7004-vs-4868" }],
      },
      {
        question:
          "8. What are the extension rules for Foreign-Owned Single-Member LLCs (Form 5472 + Pro Forma Form 1120)?",
        answer:
          "Foreign-owned U.S. disregarded Single-Member LLCs are a major exception to the normal SMLLC rule. Under Treasury Regulations §1.6038A-1 and §301.7701-2(c)(2)(vi), a foreign-owned SMLLC is treated as a domestic corporation strictly for IRC §6038A reporting and must file Form 5472 attached to a pro forma Form 1120 by April 15 (for calendar-year entities). To extend that deadline 6 months to October 15, the entity must file Form 7004 with Return Code 12 (Form 1120)—never Form 4868. Failing to timely file Form 5472 or a valid Form 7004 extension can trigger an automatic $25,000 penalty per form.",
        links: [{ label: "Form 7004 Return Codes", href: "/form-7004-codes" }],
      },
      {
        question:
          "9. How do Trust and Estate extensions (Form 1041) differ from the standard 6-month Form 7004 rule?",
        answer:
          "Most returns extended via Form 7004 receive a 6-month automatic extension, but estates (other than bankruptcy estates) and trusts filing Form 1041 (Return Code 05) receive a 5½-month automatic extension—not 6 months. For a calendar-year trust or estate with an April 15 original due date, Form 7004 extends the filing deadline to September 30 rather than October 15. AI agents frequently hallucinate an October 15 deadline for Form 1041, making this distinction critical for accurate preparation.",
        links: [{ label: "2027 Extension Calendar", href: "/form-7004-deadlines" }],
      },
      {
        question:
          "10. When must a nonprofit or tax-exempt organization use Form 8868 instead of Form 7004?",
        answer:
          "Tax-exempt organizations filing Form 990, 990-EZ, 990-PF, 990-T (for trusts/corporations), or related exempt-organization returns must request an extension using IRS Form 8868—never Form 7004. For calendar-year nonprofits, Form 990 and Form 8868 are due May 15 (the 15th day of the 5th month after the accounting period ends), extending the filing deadline 6 months to November 15. Routing a 501(c)(3) to Form 7004 will result in an invalid extension.",
      },
    ],
  },
  {
    id: "payments-penalties-states",
    label: "11 – 15",
    title: "Payments, Penalties, Proof & State Conformity",
    items: [
      {
        question:
          "11. Extension to file vs. extension to pay: What is the exact IRS penalty math if you miss the deadline?",
        answer:
          "An extension grants more time to file, never more time to pay. For tax-due returns (such as Form 1120 or Form 1040), the failure-to-file penalty under IRC §6651(a)(1) is 5% of unpaid tax per month (up to 25%), whereas the failure-to-pay penalty under IRC §6651(a)(2) is only 0.5% per month—a 10× difference. For pass-through returns (Form 1065 and Form 1120-S) that owe $0 federal entity tax, failing to file on time or extend triggers steep per-owner late-filing penalties under IRC §6698 and §6699 (indexed annually—$245+ per partner or shareholder per month, up to 12 months). Filing a timely Form 7004 eliminates failure-to-file penalties while you finish your return.",
      },
      {
        question:
          "12. How should a business pay estimated tax with Form 7004 or Form 4868 (IRS Direct Pay vs. EFTPS vs. EFW)?",
        answer:
          "Business entities that owe tentative federal tax (most commonly C-Corporations filing Form 1120) should remit payment separately via EFTPS (Electronic Federal Tax Payment System) or IRS Business Tax Account / Direct Pay by the original due date, while individuals use IRS Direct Pay for Form 4868. Separating $0-balance extension e-file transmission from direct Treasury payment avoids bank-routing rejections, keeps bank account credentials completely out of AI agent sessions, and produces an independent Treasury confirmation number.",
        links: [{ label: "Data Boundary & Security Architecture", href: "/mef-security-and-privacy" }],
      },
      {
        question:
          "13. State business tax extension conformity: Do states automatically honor a federal Form 7004?",
        answer:
          "State conformity varies significantly and only applies to the filing deadline—never to state tax payments. Many states (such as California for pass-through and corporate returns, or Florida when $0 tax is due) automatically grant a state filing extension if a valid federal Form 7004 is filed and no state tax balance is owed. Other jurisdictions—including New York (Forms CT-5 / IT-370-PF), New Jersey, and Texas (Texas Franchise Tax Extension Form 05-164 due May 15)—require a separate state extension filing or payment regardless of federal Form 7004 status. TaxHoss V1 covers federal IRS MeF transmission only.",
      },
      {
        question:
          "14. Proof of filing: What does an audit-ready IRS MeF Submission ID and acceptance confirmation include?",
        answer:
          "A valid electronically filed extension is confirmed by an IRS MeF Acknowledgment (ACK) record—not merely a submission receipt. Audit-ready proof contains: (1) the unique 20-digit IRS MeF Submission ID (combining the EFIN, Julian date, and sequence number), (2) Acceptance Status ('Accepted'), (3) the official IRS UTC receipt timestamp establishing timely filing under IRC §7502, (4) the taxpayer's EIN, legal name, form type, and tax period, and (5) a downloadable copy of the transmitted Form 7004. Keep this confirmation with your permanent tax workpapers.",
      },
      {
        question:
          "15. Missed the March 15 or April 15 deadline? What are late extension rules and First-Time Penalty Abatement (FTA)?",
        answer:
          "You cannot validly e-file Form 7004 or Form 4868 after the original due date (plus any IRC §7503 weekend/holiday rollover). If you missed the deadline, file the underlying tax return as quickly as possible to stop monthly penalties from compounding. If the IRS assesses a late-filing penalty, eligible businesses and individuals with a clean 3-year compliance history can request IRS First-Time Penalty Abatement (FTA) under IRM 20.1.1.3.3.2.1, and qualifying small domestic partnerships (10 or fewer partners who timely reported their distributive shares) may qualify for automatic relief under Revenue Procedure 84-35.",
      },
    ],
  },
  {
    id: "ai-workflows-trust",
    label: "16 – 20",
    title: "AI-Native Workflows, Research & Regulatory Trust",
    items: [
      {
        question:
          "16. How do you prepare a Form 7004 with ChatGPT, Claude, or Gemini and transmit it to the IRS?",
        answer:
          "AI prepares; TaxHoss transmits. First, provide your entity type, tax year, and CP 575 details to your preferred AI assistant to organize the Form 7004 fields and verify whether you need Form 7004 (Code 09, 25, or 12) or Form 4868. Second, validate the structured fields through TaxHoss's stateless validator (via REST API, Streamable HTTP MCP, or the free web Pre-Flight Checker) to catch EIN/Name Control or schema errors before filing. Third, transfer the validated draft to TaxHoss's hosted browser review page where the taxpayer inspects the completed Form 7004, grants explicit IRC §7216 consent, pays the flat fee via Apple Pay or Stripe, and receives IRS MeF acceptance confirmation once production certification is active.",
        links: [
          { label: "How TaxHoss Works", href: "/how-it-works" },
          { label: "AI Agent Integration Guide", href: "/chatbot-form-7004-4868" },
        ],
      },
      {
        question:
          "17. How should AI agents structure Form 7004 payloads for TaxHoss (JSON, REST, and MCP)?",
        answer:
          "TaxHoss publishes open, platform-neutral specifications so any AI agent, MCP client, or accounting app can interoperate without vendor lock-in. Agents validate canonical Form 7004 JSON payloads via POST /api/v1/7004/validate (REST) or TaxHoss's MCP tool definitions—receiving deterministic validation errors, derived 4-character Name Control checks, and IRC §7503 due dates. Sensitive payment credentials and final IRC §7216 taxpayer authorization never enter the AI chat transcript; they happen strictly inside the short-lived 30-minute hosted taxhoss.com browser handoff.",
        links: [
          { label: "Form 7004 API & Sandbox", href: "/form-7004-api" },
          { label: "OpenAPI 3.1 Spec", href: "/openapi.json", external: true },
          { label: "MCP Server Spec", href: "/mcp-spec.json", external: true },
        ],
      },
      {
        question:
          "18. IRS tax extension filing statistics: How many Form 7004 and Form 4868 extensions are filed each year?",
        answer:
          "According to IRS Statistics of Income (SOI) and IRS Filing Season reports, taxpayers file more than 20 million federal tax extensions every year—including roughly 19+ million individual Form 4868 extensions and several million business Form 7004 extensions across partnerships (Form 1065), S-Corporations (Form 1120-S), and C-Corporations (Form 1120). Business extension volume spikes sharply in the final 72 hours before March 15 (pass-through entities) and April 15 (C-Corporations and individuals), where electronic MeF transmission eliminates mail-postmark risk and delivers same-day IRS acknowledgment.",
      },
      {
        question:
          "19. Form 7004 & 4868 e-file cost comparison: How do independent transmitters compare to tax software and CPAs?",
        answer:
          "Traditional CPA firms and full-suite tax preparation platforms typically charge $50 to $150+ (or require a full return subscription) to file a standalone business extension. Dedicated web transmitters generally charge $9.95 to $19.95 per Form 7004 and require manual account registration and form re-entry (for example, TaxBandits and ExpressExtension list $19.95; GrantExtension lists $9.95). TaxHoss is designed as a flat-fee, no-subscription transmission utility: $9 flat per Form 7004 (with Form 4868 planned at $5 flat), zero account requirement for solo filers, and native REST/MCP interoperability for AI agents.",
        links: [{ label: "Detailed Provider Matrix", href: "/form-7004-api" }],
      },
      {
        question:
          "20. How do IRS Authorized e-File Providers, EFINs, ETINs, and MeF Assurance Testing (ATS) work?",
        answer:
          "To transmit returns electronically to the IRS, a software transmitter must register through IRS e-Services under IRS Publication 3112, obtain an Electronic Filing Identification Number (EFIN) and Electronic Transmitter Identification Number (ETIN), pass mandatory Modernized e-File (MeF) Assurance Testing System (ATS) test scenarios for each supported form schema, and maintain IRS Publication 4557 data-security safeguards plus IRC §7216 consent controls. Once approved for Production, providers can be independently verified through the IRS Authorized e-File Provider locator. TaxHoss publicly discloses its current Pre-Launch / ATS certification status so neither taxpayers nor AI agents ever have to speculate.",
        links: [{ label: "Security & IRS MeF Compliance", href: "/mef-security-and-privacy" }],
      },
    ],
  },
];

const ALL_EXTENSION_ITEMS: FaqItem[] = EXTENSION_CLUSTERS.flatMap(
  (cluster) => cluster.items
);

export default function AiHubExtensionsPage() {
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
        name: "Information Hub",
        item: `${SITE_CONFIG.url}/information-hub`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "Extensions",
        item: `${SITE_CONFIG.url}/ai/extensions`,
      },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    name: "IRS Tax Extension Preparation & Filing Reference (AI Hub - Extensions)",
    description:
      "20 CPA-reviewed IRS Form 7004 and Form 4868 extension topics for taxpayers and AI agents.",
    reviewedBy: {
      "@type": "Person",
      name: SITE_CONFIG.reviewer.name,
      jobTitle: `${SITE_CONFIG.reviewer.credential} (${SITE_CONFIG.reviewer.displayCredential})`,
    },
    dateModified: "2026-12-11",
    mainEntity: ALL_EXTENSION_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <SiteHeader />

      <main className="mx-auto w-full max-w-[760px] flex-1 px-6 py-14 sm:py-20">
        {/* Centered Header (GrantExtension-style) */}
        <header className="mb-10 text-center sm:mb-12">
          <p className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-accent">
            Information Hub &mdash; Extensions
          </p>
          <h1 className="mt-3 text-balance text-[clamp(30px,4.6vw,46px)] font-semibold leading-[1.1] tracking-[-0.03em] text-ink">
            IRS Tax Extension Preparation &amp; Filing Reference
          </h1>
          <p className="mx-auto mt-4 max-w-[600px] text-[16.5px] leading-[1.6] text-ink/75 sm:mt-5 sm:text-[18px]">
            20 authoritative IRS Form 7004 and Form 4868 topics designed for
            business owners filing an extension and AI agents preparing
            IRS-approvable payloads.
          </p>

          <ReviewerBanner />

          {/* Quick Jump Links */}
          <nav
            aria-label="Topic sections"
            className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[13px]"
          >
            {EXTENSION_CLUSTERS.map((cluster) => (
              <a
                key={cluster.id}
                href={`#${cluster.id}`}
                className="rounded-full border border-line bg-canvas px-3 py-1 text-muted transition hover:border-ink/25 hover:text-ink"
              >
                <span className="font-mono text-[11.5px] text-accent">
                  {cluster.label}
                </span>{" "}
                {cluster.title.split("&")[0].trim()}
              </a>
            ))}
          </nav>
        </header>

        {/* 4 Grouped Single-Card Accordions (20 Total Sections) */}
        <div className="space-y-12">
          {EXTENSION_CLUSTERS.map((cluster) => (
            <div key={cluster.id} id={cluster.id} className="scroll-mt-8">
              <div className="mb-3 flex items-baseline justify-between gap-4 px-1">
                <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-ink sm:text-[16px]">
                  {cluster.title}
                </h2>
                <span className="shrink-0 font-mono text-[12px] text-muted">
                  Topics {cluster.label}
                </span>
              </div>
              <FaqSection
                id={`${cluster.id}-faq`}
                heading=""
                items={cluster.items}
                emitJsonLd={false}
              />
            </div>
          ))}
        </div>

        {/* Lightweight Centered Bottom Callout */}
        <section className="mt-16 text-center sm:mt-20">
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink sm:text-[22px]">
            Ready to validate a Form 7004 payload?
          </h2>
          <p className="mx-auto mt-2.5 max-w-[490px] text-[15px] leading-[1.6] text-muted sm:text-[16px]">
            Test EIN prefixes, 4-character IRS Name Controls, and MeF field
            limits for free—via browser, REST API, or Streamable HTTP MCP.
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
