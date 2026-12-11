import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ReviewerBanner } from "@/components/ReviewerBanner";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "IRS Tax Extension Research, Statistics & Guides",
  description:
    "CPA-reviewed IRS tax extension research: Form 7004 & 4868 filing statistics, 2027 e-file cost comparison, 50-state conformity rules, and MeF rejection fixes.",
  alternates: {
    canonical: "/information-hub/research",
  },
  openGraph: {
    title: "IRS Tax Extension Research, Statistics & Guides | TaxHoss",
    description:
      "Primary-source IRS Form 7004 & Form 4868 statistics, 2027 e-file cost comparisons, 50-state business extension conformity, and IRS rejection code studies.",
    url: `${SITE_CONFIG.url}/information-hub/research`,
  },
};

const RESEARCH_STUDIES = [
  {
    title:
      "How Many People File IRS Tax Extensions? (2026–2027 Forecast & Statistics)",
    summary:
      "Official IRS Form 7004 and Form 4868 filing statistics, e-file adoption rates, and 2026–2027 volume forecasts using IRS Pub. 6186, Pub. 6187-A, and U.S. Census business formation data.",
    href: "/irs-extension-statistics",
  },
  {
    title:
      "Cheapest Way to E-File Form 7004 & Form 4868 (2027 Cost Comparison)",
    summary:
      "Side-by-side 2027 pricing comparison of Form 7004 and Form 4868 e-file providers—comparing flat-fee transmitters, tax software suites, and CPA fees with no subscriptions.",
    href: "/form-7004-cost-comparison",
  },
  {
    title:
      "Does Federal Form 7004 Extend State Business Taxes? (50-State Guide)",
    summary:
      "Searchable 50-state and DC business tax extension guide showing which states automatically honor federal Form 7004 and which require separate forms or franchise tax payments (CA, NY, TX, NJ, FL, DE).",
    href: "/state-business-tax-extensions",
  },
  {
    title:
      "How to Fix Rejected IRS Form 7004 E-Files (Rejection Codes & 5-Day Rule)",
    summary:
      "Complete lookup of IRS Form 7004 MeF rejection codes (R0000-900-01, R0000-194, F7004-905-01), CP 575 Name Control fixes, and the IRS 5-calendar-day perfection window.",
    href: "/form-7004-rejection-codes",
  },
  {
    title:
      "Foreign-Owned Single-Member LLC Tax Extension (Form 7004 & Form 5472)",
    summary:
      "Why foreign-owned U.S. LLCs must file Form 7004 Code 12 by April 15—never Form 4868—to extend Form 5472 and pro forma Form 1120 and avoid the $25,000 IRS penalty.",
    href: "/foreign-owned-llc-form-7004-5472",
  },
  {
    title:
      "IRS Form 4868 Filing Guide & Late-Filing Penalty Math (IRC §6651)",
    summary:
      "How individuals, Schedule C sole proprietors, and domestic Single-Member LLCs file Form 4868 by April 15, pay via IRS Direct Pay, and avoid 5% monthly failure-to-file penalties.",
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

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "IRS Tax Extension Research & Filing Data",
    description:
      "CPA-reviewed IRS tax extension statistics, 2027 e-file cost comparisons, 50-state conformity rules, and MeF rejection code studies.",
    url: `${SITE_CONFIG.url}/information-hub/research`,
    reviewedBy: {
      "@type": "Person",
      name: SITE_CONFIG.reviewer.name,
      jobTitle: `${SITE_CONFIG.reviewer.credential} (${SITE_CONFIG.reviewer.displayCredential})`,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: RESEARCH_STUDIES.map((study, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: study.title,
        url: `${SITE_CONFIG.url}${study.href}`,
      })),
    },
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />

      <SiteHeader />

      <main className="mx-auto w-full max-w-[760px] flex-1 px-6 py-14 sm:py-20">
        <header className="mb-10 text-center sm:mb-12">
          <h1 className="font-serif text-balance text-[clamp(34px,4.8vw,50px)] font-medium leading-[1.08] tracking-[-0.025em] text-ink">
            IRS Tax Extension Research &amp; Filing Data
          </h1>
          <ReviewerBanner />
        </header>

        {/* Published Research Studies */}
        <ul className="divide-y divide-line rounded-[14px] border border-line bg-card px-5 py-2 shadow-[0_1px_3px_rgba(20,20,19,0.04)] sm:px-6">
          {RESEARCH_STUDIES.map((study) => (
            <li key={study.href}>
              <Link
                href={study.href}
                className="group block py-5 transition"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-[17px] font-medium leading-[1.4] text-ink group-hover:text-accent">
                    {study.title}
                  </h2>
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
