import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Research",
  description:
    "Original IRS tax extension research: AI benchmark results, 2026–2027 IRS filing forecasts, and 2027 e-file cost comparisons.",
  alternates: {
    canonical: "/information-hub/research",
  },
  openGraph: {
    title: "Research | TaxHoss",
    description:
      "Original IRS tax extension research: AI benchmark results, 2026–2027 IRS filing forecasts, and 2027 e-file cost comparisons.",
    url: `${SITE_CONFIG.url}/information-hub/research`,
  },
};

const RESEARCH_STUDIES = [
  {
    title: "AI Tax Extension Benchmark (Form 7004)",
    summary:
      "How ChatGPT, Claude, Gemini, and Grok perform on IRS Form 7004—raw vs. with the TaxHoss Validator.",
    href: "/ai-tax-extension-benchmark",
  },
  {
    title: "IRS Tax Extension Statistics & 2026–2027 Forecast",
    summary:
      "Official IRS Pub. 6186 Form 7004 & Form 4868 filing volumes, e-file rates, and U.S. business forecasts.",
    href: "/irs-extension-statistics",
  },
  {
    title: "2027 Form 7004 & Form 4868 E-File Cost Comparison",
    summary:
      "Side-by-side pricing across TaxHoss ($9 / $5), standalone e-file transmitters, tax software, and CPAs.",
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
            Research
          </h1>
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
