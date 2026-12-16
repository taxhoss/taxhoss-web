export const SITE_CONFIG = {
  name: "TaxHoss.com",
  domain: "www.taxhoss.com",
  url: "https://www.taxhoss.com",
  tagline: "Tax Transmission Hub for AI Agents",
  /**
   * Single source of truth for display pricing across the site.
   * Update this value (e.g., 9 or 10) before launch; also mirror in public/llms.txt and public/mcp-spec.json.
   */
  priceUsd: 9,
  priceDisplay: "$9",
  preLaunchBanner:
    "Early Access Waitlist — Pending IRS MeF Certification. Free Form 7004 validation & sandbox API are live; not yet an Authorized IRS e-file Provider.",
  mcpEndpoint: "https://www.taxhoss.com/api/mcp",
  mcpWellKnownUrl: "https://www.taxhoss.com/.well-known/mcp.json",
  llmsFullUrl: "https://www.taxhoss.com/llms-full.txt",
  validateEndpoint: "https://www.taxhoss.com/api/v1/7004/validate",
  sandboxDraftEndpoint: "https://www.taxhoss.com/api/v1/7004/draft",
  githubOrgUrl: "https://github.com/taxhoss",
  githubRepo: "https://github.com/taxhoss/form-7004-mcp",
  validatorRepo: "https://github.com/taxhoss/form-7004-validator",
  npmValidatorUrl: "https://www.npmjs.com/package/@taxhoss/form-7004-validator",
  glamaConnectorUrl:
    "https://glama.ai/mcp/connectors/com.taxhoss/taxhoss-tax-extensions",
  indexNowKey: "d480acc613a04e438dd40b4512756e75",
  reviewer: {
    name: "James Speroni",
    credential: "CPA",
    licenseNumber: "51700",
    jurisdiction: "VA",
    displayTitle: "James Speroni, CPA",
    displayCredential: "Virginia CPA License #51700",
    lastReviewed: "December 11, 2026",
  },
} as const;

export type PrimaryNavSectionSlug =
  | "forms"
  | "how-it-works"
  | "information-hub"
  | "other";

export type NavSectionSlug =
  | PrimaryNavSectionSlug
  | "ai"
  | "humans"
  | "developers"
  | "transmission-guides"
  | "articles";

export interface NavSection {
  slug: NavSectionSlug;
  href: string;
  label: string;
  description: string;
}

export const NAV_SECTIONS: NavSection[] = [
  {
    slug: "forms",
    href: "/forms",
    label: "Forms",
    description:
      "Supported IRS business tax extension forms: Form 1065, Form 1120-S, and Form 1120.",
  },
  {
    slug: "how-it-works",
    href: "/how-it-works",
    label: "How it Works",
    description:
      "AI prepares. TaxHoss transmits. See how validation, taxpayer review, IRC §7216 consent, and IRS MeF transmission work.",
  },
  {
    slug: "information-hub",
    href: "/information-hub",
    label: "Information Hub",
    description:
      "CPA-reviewed IRS filing references for humans and AI agents—starting with Extensions and expanding to additional IRS forms.",
  },
  {
    slug: "other",
    href: "/other",
    label: "Other",
    description:
      "Pre-flight validation tools, FAQ, developer API specs, security architecture, and IRS reference guides.",
  },
];

const LEGACY_SECTIONS: NavSection[] = [
  {
    slug: "ai",
    href: "/ai",
    label: "AI Agents",
    description:
      "AI agent caller guides, live Form 7004 sandbox, and machine-readable discovery specs.",
  },
  {
    slug: "humans",
    href: "/humans",
    label: "Humans",
    description:
      "Plain-English IRS extension guides, deadlines, Name Control lookup, and free pre-flight validation for business owners.",
  },
  {
    slug: "developers",
    href: "/developers",
    label: "Developers",
    description:
      "REST and MCP specifications, live Form 7004 validation endpoints, and IRS MeF security architecture.",
  },
  {
    slug: "transmission-guides",
    href: "/transmission-guides",
    label: "Transmission Guides",
    description:
      "Pre-flight IRS MeF validation tools and transmission readiness guides.",
  },
  {
    slug: "articles",
    href: "/articles",
    label: "Articles",
    description:
      "Frequently asked questions and IRS Form 7004 & LLC extension reference articles.",
  },
];

export interface ReferenceGuide {
  href: string;
  section: NavSectionSlug;
  shortTitle: string;
  title: string;
  description: string;
  lastModified: string;
}

export const REFERENCE_GUIDES: ReferenceGuide[] = [
  {
    href: "/form-7004-codes",
    section: "articles",
    shortTitle: "Form 7004 Codes",
    title: "IRS Form 7004 Return Codes (09, 12, 25)",
    description:
      "Lookup table for IRS Form 7004 Part I return codes (09 for Form 1065, 25 for Form 1120-S, 12 for Form 1120) and common LLC entity traps.",
    lastModified: "2026-12-10",
  },
  {
    href: "/form-7004-vs-4868",
    section: "articles",
    shortTitle: "Form 7004 vs. 4868",
    title: "LLC Tax Extension: Form 7004 vs. Form 4868",
    description:
      "Which IRS extension form your LLC or business needs—Single-Member LLC (Form 4868) vs. Multi-Member LLC, S-Corp, and C-Corp (Form 7004).",
    lastModified: "2026-12-10",
  },
  {
    href: "/form-7004-api",
    section: "developers",
    shortTitle: "Form 7004 API & Sandbox",
    title: "IRS Form 7004 e-File API & Free Validation Sandbox",
    description:
      "Live zero-auth Form 7004 validation & sandbox API, cURL quickstart, and factual comparison of TaxHoss vs. TaxBandits API vs. ExtensionPro.",
    lastModified: "2026-12-11",
  },
  {
    href: "/mef-security-and-privacy",
    section: "developers",
    shortTitle: "Security & MeF Compliance",
    title: "TaxHoss Security, Data Boundary & IRS MeF Compliance Architecture",
    description:
      "Caller-facing data boundaries, 30-minute draft TTLs, IRS Pub. 4557 encryption, IRC §7216 consent, and IRS Pub. 3112 pre-launch certification status.",
    lastModified: "2026-12-11",
  },
  {
    href: "/form-7004-checker",
    section: "transmission-guides",
    shortTitle: "Form 7004 Pre-Flight Checker",
    title: "Free IRS Form 7004 Pre-Flight Checker & MeF Schema Validator",
    description:
      "Free client-side Form 7004 pre-flight validator checking EIN prefixes, 4-character Business Name Control, MeF street/city length limits, Single-Member LLC traps, and IRC §7503 due dates.",
    lastModified: "2026-12-11",
  },
  {
    href: "/form-7004-deadlines",
    section: "articles",
    shortTitle: "Form 7004 Deadlines",
    title: "Form 7004 Deadlines & 2027 Extension Calendar",
    description:
      "Tax Year 2026 filing and 6-month extension due dates for Form 1065, 1120-S, and 1120, plus fiscal-year and IRC §7503 rollover rules.",
    lastModified: "2026-12-10",
  },
  {
    href: "/irs-name-control",
    section: "articles",
    shortTitle: "IRS Name Control Lookup",
    title: "IRS 4-Character Business Name Control Lookup & Rules",
    description:
      "Free client-side 4-character IRS Business Name Control lookup tool and derivation rules for 'The', '&', hyphens, punctuation, and CP 575 verification.",
    lastModified: "2026-12-10",
  },
  {
    href: "/chatbot-form-7004-4868",
    section: "ai",
    shortTitle: "AI Agent Guide & Sandbox",
    title: "AI Agent Integration Guide & Live Form 7004 Sandbox",
    description:
      "Caller specification and live sandbox API for AI agents, accounting platforms, Claude, Cursor, and MCP clients: validate_7004, prepare_7004_draft, check_7004_status, and IRS MeF rejection recovery.",
    lastModified: "2026-12-11",
  },
  {
    href: "/form-7004-rejection-codes",
    section: "information-hub",
    shortTitle: "Form 7004 Rejection Codes",
    title: "IRS Form 7004 MeF Rejection Codes & 5-Day Perfection Period",
    description:
      "Lookup table for IRS Form 7004 MeF rejection codes (R0000-900-01, R0000-194, F7004-905-01), JSON recovery fixes, IRS Pub. 4163 5-day perfection rules, and CP 575 vs. Letter 147C.",
    lastModified: "2026-12-11",
  },
  {
    href: "/state-business-tax-extensions",
    section: "information-hub",
    shortTitle: "50-State Extension Conformity",
    title: "50-State Business Tax Extension Conformity Guide (Form 7004)",
    description:
      "Searchable 50-state + DC Form 7004 conformity table covering automatic state conformity, separate state extension forms, and CA/NY/TX/NJ/FL/DE traps.",
    lastModified: "2026-12-11",
  },
  {
    href: "/foreign-owned-llc-form-7004-5472",
    section: "information-hub",
    shortTitle: "Foreign-Owned LLC (Form 5472)",
    title: "Foreign-Owned Single-Member LLC Extension Guide (Form 7004 + 5472)",
    description:
      "Why foreign-owned disregarded LLCs must file Form 7004 Code 12 by April 15 under Treas. Reg. §1.6038A-1 to avoid the $25,000 Form 5472 penalty.",
    lastModified: "2026-12-11",
  },
  {
    href: "/form-4868",
    section: "information-hub",
    shortTitle: "IRS Form 4868 Guide",
    title: "IRS Form 4868 Complete Guide (Individuals & Single-Member LLCs)",
    description:
      "Schedule C and domestic SMLLC eligibility, April 15 to October 15 deadlines, IRS Direct Pay auto-extension payment rule, IRC §6651 penalty math, and planned $5 flat transmission.",
    lastModified: "2026-12-11",
  },
  {
    href: "/ai-tax-extension-benchmark",
    section: "information-hub",
    shortTitle: "AI Extension Pilot v1.0",
    title:
      "AI Tax Extension Preparation & Deterministic MeF Validation (Preliminary Research v1.0)",
    description:
      "Preliminary v1.0 pilot (n = 20 audited synthetic scenarios) evaluating ChatGPT, Gemini, Grok, and Claude cold vs. paired with TaxHoss deterministic Form 7004 validation ahead of larger-scale v2.0 testing.",
    lastModified: "2026-12-13",
  },
  {
    href: "/irs-extension-statistics",
    section: "information-hub",
    shortTitle: "IRS Extension Statistics",
    title: "2026–2027 U.S. Tax Extension Forecast & IRS Filing Statistics",
    description:
      "Primary-source IRS Publication 6186 & 6187-A return projections, multi-year e-file actuals, U.S. Census BFS business formations, and downloadable CSV/JSON dataset.",
    lastModified: "2026-12-11",
  },
  {
    href: "/form-7004-cost-comparison",
    section: "information-hub",
    shortTitle: "Cost Comparison & IRS Stats",
    title: "2027 Form 7004 & 4868 Cost Comparison + IRS Filing Statistics",
    description:
      "Factual comparison of Form 7004 & 4868 e-file fees ($9 / $5 TaxHoss vs. GrantExtension, TaxBandits, ExpressExtension, TurboTax, CPAs) plus IRS Pub. 6186 statistics.",
    lastModified: "2026-12-15",
  },
  {
    href: "/file-ai-prepared-tax-extension",
    section: "information-hub",
    shortTitle: "File an AI-Prepared Extension",
    title: "How to File an AI-Prepared Tax Extension (Form 7004 & Form 4868)",
    description:
      "How to validate and electronically transmit a Form 7004 or Form 4868 prepared by ChatGPT, Claude, or Gemini—no account, no subscriptions, zero re-typing.",
    lastModified: "2026-12-15",
  },
  {
    href: "/transmit-form-7004-pdf",
    section: "information-hub",
    shortTitle: "Upload Completed Form 7004 PDF",
    title: "Upload & Transmit a Completed Form 7004 PDF to the IRS ($9 Flat)",
    description:
      "Upload a completed IRS Form 7004 PDF or JSON without re-typing. Instant EIN, Name Control & MeF validation with $9 flat filing and zero accounts.",
    lastModified: "2026-12-15",
  },
  {
    href: "/turbotax-form-7004-standalone",
    section: "information-hub",
    shortTitle: "TurboTax Form 7004 Alternatives",
    title: "Does TurboTax Let You File Form 7004 Alone? (2027 Alternatives)",
    description:
      "Compare TurboTax Business ($100+) vs. standalone Form 7004 e-file alternatives starting at $9 flat with no account or subscription.",
    lastModified: "2026-12-15",
  },
  {
    href: "/multi-llc-form-7004-extension",
    section: "information-hub",
    shortTitle: "Multi-LLC Form 7004 Extensions",
    title: "How to E-File Form 7004 for Multiple LLCs Without Paying $20 Each",
    description:
      "Multi-entity Form 7004 cost comparison (2 to 50 LLCs) at $9 flat vs. $19.95–$39.95 portals, plus SMLLC vs. MMLLC routing and REST/MCP batch validation.",
    lastModified: "2026-12-15",
  },
];

export function getGuidesBySection(section: NavSectionSlug): ReferenceGuide[] {
  return REFERENCE_GUIDES.filter((guide) => guide.section === section);
}

export function getNavSection(slug: NavSectionSlug): NavSection {
  const match = [...NAV_SECTIONS, ...LEGACY_SECTIONS].find(
    (section) => section.slug === slug
  );
  if (!match) {
    throw new Error(`Unknown nav section: ${slug}`);
  }
  return match;
}

export interface SupportedForm {
  formNumber: string;
  entityType: string;
  irsFormCode: string;
  standardDeadline: string;
  extendedDeadline: string;
  extensionMonths: number;
}

export const SUPPORTED_FORMS: SupportedForm[] = [
  {
    formNumber: "Form 1065",
    entityType: "Partnership / Multi-Member LLC",
    irsFormCode: "09",
    standardDeadline: "March 15",
    extendedDeadline: "September 15",
    extensionMonths: 6,
  },
  {
    formNumber: "Form 1120-S",
    entityType: "S Corporation",
    irsFormCode: "25",
    standardDeadline: "March 15",
    extendedDeadline: "September 15",
    extensionMonths: 6,
  },
  {
    formNumber: "Form 1120",
    entityType: "C Corporation",
    irsFormCode: "12",
    standardDeadline: "April 15",
    extendedDeadline: "October 15",
    extensionMonths: 6,
  },
];

export interface ComparisonRow {
  provider: string;
  price: string;
  accountRequired: string;
  chatbotMcp: string;
  checkout: string;
  transmission: string;
  highlight?: boolean;
}

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    provider: "TaxHoss.com",
    price: `${SITE_CONFIG.priceDisplay} flat`,
    accountRequired: "No account (or API key for platforms)",
    chatbotMcp: "Live Streamable HTTP MCP + free REST validator",
    checkout: "Hosted web review + Apple Pay / Stripe",
    transmission: "Direct IRS MeF A2A (post-cert)",
    highlight: true,
  },
  {
    provider: "GrantExtension",
    price: "$9.95",
    accountRequired: "Account + login",
    chatbotMcp: "None",
    checkout: "Web form + card",
    transmission: "Direct IRS MeF",
  },
  {
    provider: "EZExtension (Zenwork)",
    price: "$9.99",
    accountRequired: "Account + login",
    chatbotMcp: "Zenwork REST API (no MCP)",
    checkout: "Web form + card",
    transmission: "Direct IRS MeF",
  },
  {
    provider: "TaxBandits / ExpressExtension",
    price: "$19.95",
    accountRequired: "Account + login",
    chatbotMcp: "OAuth REST API (TaxBandits) / None",
    checkout: "Web form + card",
    transmission: "Direct IRS MeF",
  },
  {
    provider: "Traditional CPA / Tax Software",
    price: "$50 – $150+",
    accountRequired: "Portal / full return suite",
    chatbotMcp: "None",
    checkout: "Invoice / subscription",
    transmission: "Practitioner e-file",
  },
];

export const FAQ_ITEMS = [
  {
    question: "Are you an Authorized IRS e-file Provider yet?",
    answer:
      "Not yet. TaxHoss.com is currently in Pre-Launch / Early Access while completing our IRS e-Services e-File Application and Modernized e-File (MeF) Assurance Testing System (ATS) certification. No live filings are transmitted until the IRS approves our application and moves our ETIN to Production.",
  },
  {
    question: "Is TaxHoss.com a paid tax preparer or CPA?",
    answer:
      "No. Under IRC §7701(a)(36), TaxHoss.com operates strictly as a self-file mechanical validation and electronic transmission utility (similar to consumer self-file tax software). We do not provide individualized tax, legal, or accounting advice.",
  },
  {
    question: "Why doesn't Form 7004 require a taxpayer signature?",
    answer:
      "Unlike Form 1065 or 1120-S, IRS Form 7004 (Application for Automatic Extension of Time To File Certain Business Income Tax, Information, and Other Returns) does not require a taxpayer signature or Form 8879-PE, which enables a fast, frictionless mobile review and submission flow.",
  },
  {
    question: "What about state business tax extensions and taxes owed?",
    answer:
      "V1 is federal-only and designed for $0 balance-due extensions (typical for pass-through Form 1065 partnerships and Form 1120-S S-Corporations). Most states automatically honor a federal extension when $0 state tax is owed. If your C-Corp (Form 1120) owes tentative tax, Form 7004 extends the time to file—not the time to pay—so any payment should be remitted directly via IRS Direct Pay or EFTPS.",
  },
  {
    question: "Which form does a Single-Member LLC use—Form 7004 or Form 4868?",
    answer:
      "A default Single-Member LLC is a disregarded entity reported on Schedule C of your personal Form 1040, so it uses Form 4868 (due April 15), not Form 7004. Multi-Member LLCs (Form 1065, code 09), S-Corps (Form 1120-S, code 25), and C-Corps (Form 1120, code 12) use Form 7004. TaxHoss launches with Form 7004 first, with Form 4868 planned next.",
  },
  {
    question: "How do AI agents and platforms pay for filings?",
    answer:
      "TaxHoss never collects payment cards inside a chatbot conversation. For solo business filers, an AI agent validates inputs and calls prepare_7004_draft to generate a hosted taxhoss.com review URL where the taxpayer reviews Form 7004, grants IRC §7216 consent, and completes $9 Apple Pay / Stripe checkout in their browser. For AI accounting, bookkeeping, and tax platforms filing at volume, TaxHoss is adding self-serve prepaid API keys and wholesale MeF transmission.",
  },
  {
    question: "How is my EIN and business data protected?",
    answer:
      "The live validate_7004 endpoint is stateless and persists zero PII. Hosted filing draft links expire automatically in 30 minutes, all stored filing PII is encrypted at rest and in transit in accordance with IRS Pub. 4557, IRC §7216 consent is captured explicitly before transmission, and your tax data is never used to train third-party AI models.",
  },
];
