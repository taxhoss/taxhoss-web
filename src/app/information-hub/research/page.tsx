import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ReviewerBanner } from "@/components/ReviewerBanner";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Original IRS Tax Extension Research & Data",
  description:
    "Original CPA-reviewed IRS tax extension research: 2026–2027 Form 7004 & Form 4868 filing forecasts, IRS Pub. 6186 statistics, and 2027 e-file cost benchmarks.",
  alternates: {
    canonical: "/information-hub/research",
  },
  openGraph: {
    title: "Original IRS Tax Extension Research & Data | TaxHoss",
    description:
      "Primary-source IRS Form 7004 & Form 4868 filing forecasts, downloadable datasets, and 2027 standalone extension e-file cost comparisons.",
    url: `${SITE_CONFIG.url}/information-hub/research`,
  },
};

const RESEARCH_STUDIES = [
  {
    title:
      "AI Tax Extension Preparation & Deterministic MeF Validation (Preliminary Research v1.0)",
    summary:
      "Initial 20-scenario audited pilot (ExtensionBench-20) evaluating ChatGPT, Gemini, Grok, and Claude cold vs. paired with TaxHoss's deterministic Form 7004 validator as we ramp up larger-scale post-ATS v2.0 testing.",
    href: "/ai-tax-extension-benchmark",
  },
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
    name: "Original IRS Tax Extension Research & Filing Data",
    description:
      "Original CPA-reviewed IRS tax extension statistics, 2026–2027 filing volume forecasts, and 2027 e-file cost benchmarks.",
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
            Original Research &amp; IRS Filing Data
          </h1>
          <ReviewerBanner />
        </header>

        {/* Published Original Research */}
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
            View Extensions Reference Guides &rarr;
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
