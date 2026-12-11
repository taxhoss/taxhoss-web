import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ReviewerBanner } from "@/components/ReviewerBanner";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Tax Research & IRS Extension Studies",
  description:
    "CPA-reviewed IRS tax extension research: multi-year IRS SOI Pub. 6186 statistics, 50-state Form 7004 conformity study, MeF rejection analysis, and 2027 cost benchmarks.",
  alternates: {
    canonical: "/information-hub/research",
  },
  openGraph: {
    title: "Tax Research & IRS Extension Studies | TaxHoss",
    description:
      "Primary-source IRS extension filing statistics, 50-state business conformity research, MeF rejection studies, and 2027 provider pricing benchmarks.",
    url: `${SITE_CONFIG.url}/information-hub/research`,
  },
};

const RESEARCH_HIGHLIGHTS = [
  {
    metric: "30.36M",
    label: "Combined Form 7004 & 4868 filings in CY 2024",
    source: "IRS SOI Pub. 6186",
  },
  {
    metric: "10.27M",
    label: "Form 7004 business extensions in CY 2024 (88.5% e-filed)",
    source: "IRS SOI Pub. 6186",
  },
  {
    metric: "51",
    label: "Jurisdictions mapped in our 50-State + DC Conformity Study",
    source: "State DOR Rules",
  },
];

const RESEARCH_STUDIES = [
  {
    category: "Flagship Forecast & Dataset",
    title: "2026–2027 U.S. Tax Extension Forecast & IRS Filing Statistics",
    summary:
      "32.29M projected extensions (11.04M Form 7004 + 21.25M Form 4868), IRS Pub. 6186 & 6187-A actuals, U.S. Census Bureau BFS business formations, and downloadable CSV/JSON dataset.",
    href: "/irs-extension-statistics",
  },
  {
    category: "Pricing & Market Benchmarks",
    title: "2027 Form 7004 & 4868 Cost Comparison + IRS Filing Statistics",
    summary:
      "Multi-year IRS Publication 6186 filing volume tables (CY 2022–2025) paired with a transparent 8-provider standalone extension cost matrix.",
    href: "/form-7004-cost-comparison",
  },
  {
    category: "50-State Conformity Study",
    title: "50-State Business Tax Extension Conformity Guide (Form 7004)",
    summary:
      "Searchable 50-state + DC conformity matrix mapping automatic federal Form 7004 acceptance, separate state forms, and CA, NY, TX, NJ, FL, and DE franchise tax traps.",
    href: "/state-business-tax-extensions",
  },
  {
    category: "IRS MeF Error Analysis",
    title: "IRS Form 7004 MeF Rejection Codes & 5-Day Perfection Period",
    summary:
      "Deterministic lookup table of top MeF rejection codes (R0000-900-01, R0000-194, F7004-905-01, R0000-500-01), JSON recovery payloads, and IRS Pub. 4163 perfection rules.",
    href: "/form-7004-rejection-codes",
  },
  {
    category: "International Compliance Study",
    title: "Foreign-Owned Single-Member LLC Extensions (Form 5472 + 1120)",
    summary:
      "Treas. Reg. §1.6038A-1 & §301.7701-2(c)(2)(vi) analysis explaining why Form 7004 Code 12 is mandatory by April 15 to avoid the $25,000 Form 5472 penalty.",
    href: "/foreign-owned-llc-form-7004-5472",
  },
  {
    category: "Penalty & Individual Extension Study",
    title: "IRS Form 4868 Guide & IRC §6651 / §6698 / §6699 Penalty Math",
    summary:
      "Schedule C & domestic SMLLC extension rules, IRS Direct Pay auto-extension payment mechanics, and inflation-adjusted per-owner monthly penalties ($235–$260).",
    href: "/form-4868",
  },
];

export default function ResearchHubPage() {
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
        name: "Research",
        item: `${SITE_CONFIG.url}/information-hub/research`,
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

      <main className="mx-auto w-full max-w-[760px] flex-1 px-6 py-14 sm:py-20">
        <header className="mb-10 text-center sm:mb-12">
          <h1 className="font-serif text-balance text-[clamp(34px,4.8vw,50px)] font-medium leading-[1.08] tracking-[-0.025em] text-ink">
            Tax Research &amp; IRS Filing Studies
          </h1>
          <ReviewerBanner />
        </header>

        {/* Key Primary-Source Metrics */}
        <section className="mb-10 grid gap-3.5 sm:grid-cols-3">
          {RESEARCH_HIGHLIGHTS.map((item) => (
            <div
              key={item.label}
              className="rounded-[12px] border border-line bg-card p-4 shadow-[0_1px_2px_rgba(20,20,19,0.03)]"
            >
              <p className="font-serif text-[28px] font-medium leading-none tracking-[-0.02em] text-ink">
                {item.metric}
              </p>
              <p className="mt-2 text-[13px] leading-[1.45] text-muted">
                {item.label}
              </p>
              <p className="mt-2 font-mono text-[11px] text-accent">
                {item.source}
              </p>
            </div>
          ))}
        </section>

        {/* Published Research Studies */}
        <ul className="divide-y divide-line rounded-[14px] border border-line bg-card px-5 py-2 shadow-[0_1px_3px_rgba(20,20,19,0.04)] sm:px-6">
          {RESEARCH_STUDIES.map((study) => (
            <li key={study.href}>
              <Link
                href={study.href}
                className="group block py-5 transition"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <span className="block text-[12px] font-medium text-accent">
                      {study.category}
                    </span>
                    <span className="mt-1 block text-[17px] font-medium text-ink group-hover:text-accent">
                      {study.title}
                    </span>
                  </div>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    className="h-4 w-4 shrink-0 text-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5" />
                  </svg>
                </div>
                <p className="mt-1.5 text-[14.5px] leading-[1.6] text-muted">
                  {study.summary}
                </p>
              </Link>
            </li>
          ))}
        </ul>

        <section className="mt-12 text-center">
          <Link
            href="/information-hub/extensions"
            className="inline-flex items-center justify-center rounded-[10px] border border-line bg-card px-5 py-2.5 text-[14px] font-medium text-ink transition hover:bg-surface"
          >
            View all 20 Extensions Reference Topics &rarr;
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
