import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { FaqSection } from "@/components/FaqSection";
import { FAQ_ITEMS, SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "FAQ — TaxHoss & IRS Form 7004 MeF Transmission",
  description:
    "Frequently asked questions about TaxHoss: IRS MeF certification status, self-file scope under IRC §7701(a)(36), Form 7004 vs. Form 4868, AI agent payment handoff, and data security.",
  alternates: {
    canonical: "/faq",
  },
  openGraph: {
    title: "FAQ — TaxHoss & IRS Form 7004 MeF Transmission",
    description:
      "Common questions on TaxHoss pre-launch MeF status, Form 7004 business extensions, AI agent workflows, and IRS Pub. 4557 security.",
    url: `${SITE_CONFIG.url}/faq`,
  },
};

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

      <main className="mx-auto w-full max-w-[720px] flex-1 px-6 pt-12 sm:pt-16">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-[13px] text-muted"
        >
          <Link href="/" className="transition hover:text-ink">
            TaxHoss
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/articles" className="transition hover:text-ink">
            Articles
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-ink">FAQ</span>
        </nav>

        <header className="mt-6 border-b border-line pb-8">
          <h1 className="text-balance text-[clamp(30px,4.5vw,44px)] font-semibold leading-[1.1] tracking-[-0.035em] text-ink">
            Frequently Asked Questions
          </h1>
          <p className="mt-4 text-[16.5px] leading-[1.6] text-muted">
            Key details on IRS MeF certification status, Form 7004 vs. Form 4868
            eligibility, hosted browser handoff for AI agents, and EIN data
            protection.
          </p>
        </header>

        <FaqSection items={FAQ_ITEMS} heading="" className="mt-6" />
      </main>

      <SiteFooter />
    </div>
  );
}
