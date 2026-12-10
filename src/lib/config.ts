export const SITE_CONFIG = {
  name: "TaxHoss.com",
  domain: "taxhoss.com",
  url: "https://taxhoss.com",
  tagline: "Chatbot-Native IRS Form 7004 Business Tax Extension e-File",
  /**
   * Single source of truth for display pricing across the site.
   * Update this value (e.g., 9 or 10) before launch; also mirror in public/llms.txt and public/mcp-spec.json.
   */
  priceUsd: 9,
  priceDisplay: "$9",
  preLaunchBanner:
    "Early Access Waitlist — Pending IRS MeF Certification. Not yet an Authorized IRS e-file Provider.",
  mcpEndpoint: "https://mcp.taxhoss.com/mcp",
  githubRepo: "https://github.com/taxhoss/form-7004-mcp",
} as const;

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
    accountRequired: "No account",
    chatbotMcp: "Zero-auth Remote MCP",
    checkout: "1-click Apple Pay / Stripe",
    transmission: "Direct IRS MeF A2A",
    highlight: true,
  },
  {
    provider: "TaxBandits",
    price: "$19.95",
    accountRequired: "Account + login",
    chatbotMcp: "API console + OAuth keys",
    checkout: "Web form + card",
    transmission: "Direct IRS MeF",
  },
  {
    provider: "ExpressExtension",
    price: "$19.95",
    accountRequired: "Account + login",
    chatbotMcp: "None",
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
    question: "How is my EIN and business data protected?",
    answer:
      "The validate_7004 MCP tool is stateless and does not persist your tax data. Draft checkout links expire automatically, all stored filing PII is encrypted at rest and in transit in accordance with IRS Pub. 4557, IRC §7216 consent is captured explicitly before transmission, and your tax data is never used to train third-party AI models.",
  },
];
