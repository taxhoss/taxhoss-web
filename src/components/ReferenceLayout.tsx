import Link from "next/link";
import {
  REFERENCE_GUIDES,
  SITE_CONFIG,
  getNavSection,
} from "@/lib/config";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { FaqSection, type FaqItem } from "@/components/FaqSection";
import { ReviewerBanner } from "@/components/ReviewerBanner";
import { BottomLineCallout } from "@/components/BottomLineCallout";

interface ReferenceLayoutProps {
  currentPath: string;
  eyebrow: string;
  title: string;
  summary: string;
  lastUpdated: string;
  datePublished?: string;
  parentBreadcrumb?: { label: string; href: string };
  showReviewer?: boolean;
  takeaway?: string;
  wide?: boolean;
  faqs: FaqItem[];
  children: React.ReactNode;
}

export function ReferenceLayout({
  currentPath,
  eyebrow,
  title,
  summary,
  lastUpdated,
  datePublished,
  parentBreadcrumb,
  showReviewer = true,
  takeaway,
  wide = false,
  faqs,
  children,
}: ReferenceLayoutProps) {
  const currentGuide = REFERENCE_GUIDES.find((g) => g.href === currentPath);
  const parentSection = parentBreadcrumb
    ? parentBreadcrumb
    : currentGuide
      ? getNavSection(currentGuide.section)
      : null;
  const otherGuides = REFERENCE_GUIDES.filter((g) => g.href !== currentPath);
  const pageUrl = `${SITE_CONFIG.url}${currentPath}`;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: title,
    description: summary,
    url: pageUrl,
    dateModified: lastUpdated,
    datePublished: datePublished ?? lastUpdated,
    author: {
      "@type": "Organization",
      name: "TaxHoss",
      url: SITE_CONFIG.url,
    },
    reviewedBy: {
      "@type": "Person",
      name: SITE_CONFIG.reviewer.name,
      jobTitle: `${SITE_CONFIG.reviewer.credential} (${SITE_CONFIG.reviewer.displayCredential})`,
    },
    publisher: {
      "@type": "Organization",
      name: "TaxHoss",
      url: SITE_CONFIG.url,
    },
  };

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
      ...(parentSection
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: parentSection.label,
              item: `${SITE_CONFIG.url}${parentSection.href}`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: title,
              item: pageUrl,
            },
          ]
        : [
            {
              "@type": "ListItem",
              position: 2,
              name: title,
              item: pageUrl,
            },
          ]),
    ],
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <SiteHeader />

      <main
        className={`mx-auto px-6 pt-12 sm:pt-16 ${
          wide ? "max-w-[920px]" : "max-w-[760px]"
        }`}
      >
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-[13px] text-muted"
        >
          <Link href="/" className="transition hover:text-ink">
            TaxHoss
          </Link>
          {parentSection && (
            <>
              <span aria-hidden="true">/</span>
              <Link
                href={parentSection.href}
                className="transition hover:text-ink"
              >
                {parentSection.label}
              </Link>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span className="text-ink">{eyebrow}</span>
        </nav>

        {/* Article Header */}
        <header className="mt-6 border-b border-line pb-8">
          <h1 className="font-serif text-balance text-[clamp(32px,4.6vw,46px)] font-medium leading-[1.1] tracking-[-0.025em] text-ink">
            {title}
          </h1>
          <p className="mt-4 text-[16.5px] leading-[1.6] text-muted">
            {summary}
          </p>
          <p className="mt-4 font-mono text-[12px] text-muted">
            Updated {lastUpdated} &middot; Federal IRS reference &middot; Informational only (not tax advice)
          </p>
          {showReviewer ? <ReviewerBanner className="mt-6" /> : null}
        </header>

        {/* Main Reference Content */}
        <article className="mt-10 space-y-12 text-[15px] leading-[1.7] text-ink">
          {takeaway ? <BottomLineCallout text={takeaway} /> : null}
          {children}
        </article>

        {/* Page-Specific Visible FAQs + FAQPage JSON-LD */}
        <FaqSection
          items={faqs}
          className="mt-16"
        />

        {/* Quiet CTA */}
        <section className="mt-16 rounded-[14px] border border-line bg-surface p-6">
          <p className="text-[15px] font-medium text-ink">
            TaxHoss &mdash; Tax Transmission Hub for AI Agents.
          </p>
          <p className="mt-1.5 text-[14px] leading-[1.6] text-muted">
            Validate EINs, 4-character IRS Business Name Controls, and Form 7004
            return codes (09, 25, or 12) via live REST and MCP tools. Currently
            in pre-launch pending IRS MeF certification.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-[14px]">
            <Link
              href="/developers#sandbox"
              className="inline-flex items-center rounded-[10px] bg-ink px-4 py-2 font-medium text-white transition hover:bg-ink/90"
            >
              Open live sandbox &rarr;
            </Link>
            <a
              href="/mcp-spec.json"
              className="font-mono text-[13px] text-muted transition hover:text-ink"
            >
              View MCP spec
            </a>
          </div>
        </section>

        {/* Related Guides */}
        <section className="mt-16">
          <h2 className="text-[13px] font-medium text-muted">
            Related IRS extension guides
          </h2>
          <ul className="mt-4 divide-y divide-line border-t border-line">
            {otherGuides.map((guide) => (
              <li key={guide.href}>
                <Link
                  href={guide.href}
                  className="group flex flex-col justify-between gap-1 py-4 transition sm:flex-row sm:items-baseline sm:gap-6"
                >
                  <span className="text-[15px] font-medium text-ink group-hover:text-accent">
                    {guide.title}
                  </span>
                  <span className="shrink-0 font-mono text-[12.5px] text-muted group-hover:text-ink">
                    Read guide &rarr;
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
