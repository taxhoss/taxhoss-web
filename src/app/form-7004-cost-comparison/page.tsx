import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import type { FaqItem } from "@/components/FaqSection";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "2027 Form 7004 Cost Comparison & IRS Stats",
  description:
    "Compare 2027 Form 7004 & 4868 e-file pricing (TaxHoss $9/$5 vs. GrantExtension, TaxBandits, ExpressExtension, TurboTax, CPAs) plus IRS Pub. 6186 stats.",
  alternates: {
    canonical: "/form-7004-cost-comparison",
  },
  openGraph: {
    title: "2027 Form 7004 Cost Comparison & IRS Stats | TaxHoss",
    description:
      "Factual comparison of Form 7004 & 4868 e-file fees alongside multi-year IRS Publication 6186 (SOI) business and individual extension statistics.",
    url: `${SITE_CONFIG.url}/form-7004-cost-comparison`,
  },
};

const PROVIDER_COMPARISON = [
  {
    provider: "TaxHoss.com",
    fee7004: `${SITE_CONFIG.priceDisplay} flat`,
    fee4868: "$5 flat (planned)",
    account: "No account required (solo) / API keys (platforms)",
    aiMcp: "Free live REST validator & MCP spec",
    notes:
      "Pre-launch pending IRS MeF certification; no subscriptions or tax-prep upsells.",
    highlight: true,
  },
  {
    provider: "GrantExtension",
    fee7004: "$9.95",
    fee4868: "$9.95",
    account: "Account + login",
    aiMcp: "None (web form only)",
    notes: "Standalone extension e-filer; manual web data entry.",
  },
  {
    provider: "EZExtension (Zenwork)",
    fee7004: "$9.99",
    fee4868: "$9.99",
    account: "Account + login",
    aiMcp: "Zenwork REST API (no native MCP)",
    notes: "Web portal + enterprise API via Zenwork.",
  },
  {
    provider: "TaxBandits",
    fee7004: "$19.95",
    fee4868: "$14.95",
    account: "Account + login",
    aiMcp: "OAuth REST API console (no native MCP)",
    notes: "Popular MeF transmitter; requires developer OAuth setup.",
  },
  {
    provider: "ExpressExtension",
    fee7004: "$19.95",
    fee4868: "$14.95",
    account: "Account + login",
    aiMcp: "None",
    notes: "Consumer & business web extension portal.",
  },
  {
    provider: "FileLater",
    fee7004: "$39.95",
    fee4868: "$29.95",
    account: "Account + checkout",
    aiMcp: "None",
    notes: "Higher-priced standalone web extension service.",
  },
  {
    provider: "TurboTax / Full Tax Suites",
    fee7004: "Included w/ business suite ($100+)",
    fee4868: "Free Easy Extension / suite account",
    account: "Full Intuit account required",
    aiMcp: "None",
    notes: "Built to upsell full tax preparation suites.",
  },
  {
    provider: "Traditional CPA Firm",
    fee7004: "$50 – $150+",
    fee4868: "$50 – $100+",
    account: "Engagement letter + portal",
    aiMcp: "None",
    notes: "Includes professional advice; costly for simple $0 extensions.",
  },
];

const IRS_7004_STATS = [
  {
    year: "CY 2022 (Actual)",
    total: "9,759,864",
    efiled: "8,409,984",
    paper: "1,349,880",
    efileRate: "86.2%",
  },
  {
    year: "CY 2023 (Actual)",
    total: "9,800,257",
    efiled: "8,584,603",
    paper: "1,215,654",
    efileRate: "87.6%",
  },
  {
    year: "CY 2024 (Actual)",
    total: "10,265,626",
    efiled: "9,087,637",
    paper: "1,177,989",
    efileRate: "88.5%",
  },
  {
    year: "CY 2025 (IRS Projection)",
    total: "10,288,400",
    efiled: "9,286,900",
    paper: "1,001,500",
    efileRate: "90.3%",
  },
  {
    year: "CY 2026 (IRS Projection)",
    total: "10,662,200",
    efiled: "9,692,700",
    paper: "969,500",
    efileRate: "90.9%",
  },
  {
    year: "CY 2027 (IRS Projection)",
    total: "11,036,000",
    efiled: "10,098,500",
    paper: "937,500",
    efileRate: "91.5%",
  },
];

const IRS_4868_STATS = [
  {
    year: "CY 2022 (Actual)",
    total: "19,371,584",
    efiled: "16,799,164",
    paper: "2,572,420",
    efileRate: "86.7%",
  },
  {
    year: "CY 2023 (Actual / Provisional)",
    total: "~20,030,000",
    efiled: "~18,060,000",
    paper: "~1,970,000",
    efileRate: "~90.2%",
  },
  {
    year: "CY 2024 (Actual)",
    total: "20,095,357",
    efiled: "17,885,324",
    paper: "2,210,033",
    efileRate: "89.0%",
  },
  {
    year: "CY 2025 (IRS Projection)",
    total: "20,035,100",
    efiled: "18,064,400",
    paper: "1,970,700",
    efileRate: "90.2%",
  },
  {
    year: "CY 2026 (IRS Projection)",
    total: "20,740,500",
    efiled: "18,998,600",
    paper: "1,741,900",
    efileRate: "91.6%",
  },
  {
    year: "CY 2027 (IRS Projection)",
    total: "21,249,100",
    efiled: "19,729,200",
    paper: "1,519,800",
    efileRate: "92.8%",
  },
];

const FAQS: FaqItem[] = [
  {
    question: "What is the cheapest way to e-file Form 7004 without creating an account?",
    answer:
      "TaxHoss.com is built as a $9 flat Form 7004 transmission utility with no account required for solo filers, no subscriptions, and zero re-typing via completed PDF upload (/7004), JSON, or MCP (/api/mcp). TaxHoss is currently in Pre-Launch / Early Access pending IRS MeF ATS certification; existing web-only portals require creating an account and charge $9.95 to $39.95+.",
  },
  {
    question: "Which IRS e-file providers charge under $10 for Form 7004 in 2027?",
    answer:
      "Published standalone Form 7004 options under $10 are TaxHoss ($9 flat, no account, PDF/JSON/MCP, pre-launch pending IRS MeF certification), GrantExtension ($9.95, account + manual web form), and EZExtension ($9.99, account + manual web form). Larger portals such as TaxBandits and ExpressExtension list $19.95, and FileLater lists $39.95.",
  },
  {
    question: "What is the cheapest way to e-file Form 4868 for $5 without tax software or subscriptions?",
    answer:
      "If you owe estimated tax, paying at least $1 via IRS Direct Pay marked 'Extension (Form 4868)' automatically grants a 6-month extension for $0. For $0-balance filers who want a formal IRS MeF acceptance PDF without tax software or subscriptions, TaxHoss plans standalone Form 4868 transmission at $5 flat (launching after Form 7004 certification).",
  },
  {
    question: "Why does standalone Form 7004 e-file pricing vary from $9 to $150+?",
    answer:
      "Full tax suites and CPA firms bundle extensions with return preparation or advisory engagements, while legacy web e-filers charge $19.95–$39.95 to cover web customer acquisition and manual support. TaxHoss is architected as a focused mechanical transmission utility ($9 flat Form 7004; $5 planned Form 4868) with zero subscriptions.",
  },
  {
    question: "How many federal tax extensions are filed with the IRS each year?",
    answer:
      "According to IRS Statistics of Income (SOI) Publication 6186, taxpayers filed 10,265,626 Form 7004 business extensions and 20,095,357 Form 4868 individual extensions in Calendar Year 2024—over 30.36 million combined extensions, with nearly 89% submitted electronically.",
  },
  {
    question: "Is TaxHoss live for paid filings today?",
    answer:
      "Not yet. TaxHoss is in Pre-Launch / Early Access pending IRS e-file Application and MeF ATS approval (not yet an Authorized IRS e-file Provider). Free Form 7004 pre-flight validation and sandbox endpoints are live today with zero signup.",
  },
];

export default function Form7004CostComparisonPage() {
  return (
    <ReferenceLayout
      currentPath="/form-7004-cost-comparison"
      eyebrow="Cost Comparison & IRS Statistics"
      title="2027 Form 7004 & 4868 Cost Comparison + IRS Filing Statistics"
      summary="Factual comparison of Form 7004 and Form 4868 e-file fees across independent transmitters, tax suites, and CPAs—paired with multi-year IRS Publication 6186 extension filing statistics."
      lastUpdated="2026-12-15"
      datePublished="2026-12-11"
      parentBreadcrumb={{
        label: "Information Hub — Extensions",
        href: "/information-hub/extensions",
      }}
      takeaway="Compare flat per-filing fees and account requirements before filing a standalone $0 extension—avoid tax-suite subscriptions when you only need transmission."
      wide
      faqs={FAQS}
    >
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          2027 Form 7004 &amp; Form 4868 Provider Pricing Matrix
        </h2>
        <p className="mt-2.5 text-muted">
          Published standalone federal extension pricing and AI-agent readiness
          across major filing options. Prices reflect published public retail
          rates and are subject to provider updates.
        </p>

        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full min-w-[760px] border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">Provider</th>
                <th className="px-4 py-3">Form 7004 Fee</th>
                <th className="px-4 py-3">Form 4868 Fee</th>
                <th className="px-4 py-3">Account Required</th>
                <th className="px-4 py-3">AI Agent / REST / MCP</th>
                <th className="px-4 py-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {PROVIDER_COMPARISON.map((row) => (
                <tr
                  key={row.provider}
                  className={row.highlight ? "bg-surface/75" : undefined}
                >
                  <td
                    className={`px-4 py-3.5 font-medium ${
                      row.highlight ? "text-accent" : "text-ink"
                    }`}
                  >
                    {row.provider}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-ink">
                    {row.fee7004}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[13px] text-muted">
                    {row.fee4868}
                  </td>
                  <td className="px-4 py-3.5 text-muted">{row.account}</td>
                  <td className="px-4 py-3.5 text-muted">{row.aiMcp}</td>
                  <td className="px-4 py-3.5 text-muted">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="irs-extension-statistics" className="scroll-mt-10">
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          IRS Tax Extension Filing Statistics (IRS SOI Publication 6186)
        </h2>
        <p className="mt-2.5 text-muted">
          Data compiled from{" "}
          <a
            href="https://www.irs.gov/statistics/soi-tax-stats-projections-of-federal-tax-return-filings"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            IRS Statistics of Income (SOI) Publication 6186
          </a>{" "}
          (<em>Calendar Year Return Projections for the United States and IRS Campuses</em>).
          In CY 2024 alone, combined Form 7004 and Form 4868 filings totaled{" "}
          <strong className="font-medium text-ink">30,360,983</strong> federal
          extension requests, with{" "}
          <strong className="font-medium text-ink">26,972,961</strong>{" "}
          (88.8%) filed electronically, with IRS projections rising to{" "}
          <strong className="font-medium text-ink">32,285,100</strong> by CY
          2027. For the full form-by-form forecast, Census BFS business
          formations, and downloadable CSV/JSON dataset, see our{" "}
          <Link
            href="/irs-extension-statistics"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            2026–2027 U.S. Tax Extension Forecast &amp; IRS Filing Statistics
          </Link>
          .
        </p>

        <h3 className="mt-6 text-[15.5px] font-semibold text-ink">
          IRS Form 7004 (Business Tax Extensions) — Multi-Year Volume
        </h3>
        <div className="mt-3 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">Calendar Year</th>
                <th className="px-4 py-3">Total Form 7004 Filed</th>
                <th className="px-4 py-3">E-Filed (MeF)</th>
                <th className="px-4 py-3">Paper Filed</th>
                <th className="px-4 py-3">E-File Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {IRS_7004_STATS.map((row) => (
                <tr key={row.year}>
                  <td className="px-4 py-3.5 font-medium text-ink">
                    {row.year}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-ink">
                    {row.total}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[13px] text-accent">
                    {row.efiled}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[13px] text-muted">
                    {row.paper}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[13px] text-ink">
                    {row.efileRate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="mt-8 text-[15.5px] font-semibold text-ink">
          IRS Form 4868 (Individual Tax Extensions) — Multi-Year Volume
        </h3>
        <div className="mt-3 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">Calendar Year</th>
                <th className="px-4 py-3">Total Form 4868 Filed</th>
                <th className="px-4 py-3">E-Filed</th>
                <th className="px-4 py-3">Paper Filed</th>
                <th className="px-4 py-3">E-File Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {IRS_4868_STATS.map((row) => (
                <tr key={row.year}>
                  <td className="px-4 py-3.5 font-medium text-ink">
                    {row.year}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-ink">
                    {row.total}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[13px] text-accent">
                    {row.efiled}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[13px] text-muted">
                    {row.paper}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[13px] text-ink">
                    {row.efileRate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-[12px] border border-line bg-surface/65 p-5 text-[14px]">
        <h3 className="font-semibold text-ink">
          Primary Sources &amp; Back to Information Hub
        </h3>
        <ul className="mt-2.5 space-y-1.5 text-muted">
          <li>
            &bull;{" "}
            <a
              href="https://www.irs.gov/statistics/soi-tax-stats-projections-of-federal-tax-return-filings"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              IRS SOI — Projections of Federal Tax Return Filings (Pub. 6186 &amp; Pub. 6292)
            </a>
          </li>
          <li>
            &bull;{" "}
            <Link
              href="/form-7004-api"
              className="font-medium text-accent hover:underline"
            >
              Explore TaxHoss Form 7004 API &amp; Live Sandbox &rarr;
            </Link>
          </li>
          <li>
            &bull;{" "}
            <Link
              href="/information-hub/extensions#cost-comparison"
              className="font-medium text-accent hover:underline"
            >
              Return to Information Hub — Extensions &rarr;
            </Link>
          </li>
        </ul>
      </section>
    </ReferenceLayout>
  );
}
