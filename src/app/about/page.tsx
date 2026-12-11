import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "James Speroni, CPA — Founder & Technical Reviewer",
  description:
    "Meet James Speroni, CPA (Virginia CPA License #51700), founder and technical reviewer of TaxHoss—building an independent IRS tax transmission hub for AI agents.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "James Speroni, CPA — Founder & Technical Reviewer | TaxHoss",
    description:
      "Virginia CPA License #51700. Why TaxHoss was built as a flat-fee, no-subscription IRS MeF transmission layer for AI agents and business owners.",
    url: `${SITE_CONFIG.url}/about`,
  },
};

export default function AboutPage() {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE_CONFIG.reviewer.name,
    jobTitle: "Founder & Technical Reviewer (CPA)",
    url: `${SITE_CONFIG.url}/about`,
    image: `${SITE_CONFIG.url}/images/james-speroni.jpg`,
    worksFor: {
      "@type": "Organization",
      name: "TaxHoss",
      url: SITE_CONFIG.url,
    },
    hasCredential: {
      "@type": "EducationalOccupationalCredential",
      credentialCategory: "license",
      name: "Certified Public Accountant (CPA)",
      recognizedBy: {
        "@type": "GovernmentOrganization",
        name: "Virginia Board of Accountancy",
        url: "https://boa.virginia.gov/",
      },
      identifier: SITE_CONFIG.reviewer.licenseNumber,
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
      {
        "@type": "ListItem",
        position: 2,
        name: "About James Speroni, CPA",
        item: `${SITE_CONFIG.url}/about`,
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <SiteHeader />

      <main className="mx-auto w-full max-w-[740px] flex-1 px-6 py-14 sm:py-20">
        {/* Profile Header Card */}
        <section className="rounded-[14px] border border-line bg-card p-6 shadow-[0_1px_3px_rgba(20,20,19,0.04)] sm:p-8">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <Image
              src="/images/james-speroni.jpg"
              alt={SITE_CONFIG.reviewer.displayTitle}
              width={88}
              height={88}
              priority
              className="h-[84px] w-[84px] shrink-0 rounded-full object-cover object-top ring-1 ring-line"
            />
            <div>
              <h1 className="font-serif text-[clamp(28px,4vw,38px)] font-medium leading-[1.12] tracking-[-0.02em] text-ink">
                {SITE_CONFIG.reviewer.displayTitle}
              </h1>
              <p className="mt-1.5 text-[15px] text-muted">
                Founder &amp; Technical Reviewer &middot;{" "}
                <span className="font-medium text-ink">
                  {SITE_CONFIG.reviewer.displayCredential}
                </span>
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13.5px]">
                <a
                  href="https://cpaverify.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-accent underline-offset-4 hover:underline"
                >
                  Verify on CPAverify.org &rarr;
                </a>
                <a
                  href="https://boa.virginia.gov/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-accent underline-offset-4 hover:underline"
                >
                  Virginia Board of Accountancy &rarr;
                </a>
              </div>
            </div>
          </div>

          <div className="mt-7 space-y-4 border-t border-line pt-6 text-[15.5px] leading-[1.7] text-ink/85">
            <p>
              Your AI assistant can already figure out whether your LLC needs
              Form 7004 or Form 4868 in ten seconds. It just can&apos;t talk to
              the IRS.
            </p>
            <p>
              I built TaxHoss because business owners and AI tools shouldn&apos;t
              have to wrestle with &ldquo;Upgrade to Deluxe&rdquo; popups, forced
              subscriptions, or $150 CPA invoices just to transmit a clean,
              one-page IRS Form 7004 extension.
            </p>
            <p>
              Every reference guide, rejection-code remediation table, and
              50-state conformity entry in the{" "}
              <Link
                href="/information-hub/extensions"
                className="font-medium text-accent underline-offset-4 hover:underline"
              >
                TaxHoss Information Hub
              </Link>{" "}
              is reviewed against primary IRS instructions, publications, and
              revenue procedures so both humans and AI agents get straight,
              verifiable answers—not guesswork.
            </p>
          </div>
        </section>

        {/* Credential & Role Boundary Notice */}
        <section className="mt-6 rounded-[12px] border border-line bg-surface/80 p-5 text-[13.5px] leading-[1.65] text-muted">
          <h2 className="text-[14px] font-semibold text-ink">
            Important Role Distinction (IRS Pub. 3112 &amp; IRC §7701(a)(36))
          </h2>
          <p className="mt-1.5">
            While educational reference materials on TaxHoss.com are reviewed
            for technical accuracy by {SITE_CONFIG.reviewer.displayTitle} (
            {SITE_CONFIG.reviewer.displayCredential}), TaxHoss.com operates
            strictly as a self-file mechanical validation and electronic
            transmission utility under IRC §7701(a)(36)—not as a CPA firm,
            paid tax preparer, or provider of individualized tax or legal
            advice. TaxHoss.com is currently in Pre-Launch / Early Access
            pending IRS e-file Application and MeF ATS certification and is not
            yet an Authorized IRS e-file Provider.
          </p>
        </section>

        {/* Quick Links */}
        <section className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/information-hub/extensions"
            className="inline-flex w-full items-center justify-center rounded-[10px] bg-ink px-5 py-2.5 text-[14px] font-medium text-card transition hover:bg-ink/90 sm:w-auto"
          >
            Browse Information Hub &rarr;
          </Link>
          <Link
            href="/how-it-works"
            className="inline-flex w-full items-center justify-center rounded-[10px] border border-line bg-card px-5 py-2.5 text-[14px] font-medium text-ink transition hover:bg-surface sm:w-auto"
          >
            See How TaxHoss Works
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
