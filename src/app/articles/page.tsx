import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getGuidesBySection, getNavSection } from "@/lib/config";

const section = getNavSection("articles");

export const metadata: Metadata = {
  title: "Articles — FAQ & IRS Form 7004 References",
  description: section.description,
  alternates: {
    canonical: "/articles",
  },
};

export default function ArticlesPage() {
  const references = getGuidesBySection("articles");

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[720px] flex-1 px-6 pt-14 sm:pt-20">
        <header className="border-b border-line pb-8">
          <h1 className="text-[clamp(32px,4.5vw,44px)] font-semibold leading-[1.08] tracking-[-0.035em] text-ink">
            {section.label}
          </h1>
          <p className="mt-3 text-[16px] leading-[1.6] text-muted">
            {section.description}
          </p>
        </header>

        <section className="mt-12">
          <h2 className="text-[13px] font-medium text-muted">FAQ</h2>

          <ul className="mt-4 divide-y divide-line border-t border-line">
            <li>
              <Link href="/faq" className="group block py-5 transition">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[16px] font-medium text-ink group-hover:text-accent">
                    Frequently Asked Questions
                  </span>
                  <span className="shrink-0 font-mono text-[12.5px] text-muted group-hover:text-ink">
                    &rarr;
                  </span>
                </div>
                <p className="mt-1.5 text-[14.5px] leading-[1.6] text-muted">
                  Answers on IRS MeF pre-launch status, Form 7004 vs. Form 4868,
                  taxpayer signatures, AI agent billing flows, and EIN data
                  protection.
                </p>
              </Link>
            </li>
          </ul>
        </section>

        <section className="mt-16">
          <h2 className="text-[13px] font-medium text-muted">References</h2>

          <ul className="mt-4 divide-y divide-line border-t border-line">
            {references.map((guide) => (
              <li key={guide.href}>
                <Link href={guide.href} className="group block py-5 transition">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[16px] font-medium text-ink group-hover:text-accent">
                      {guide.title}
                    </span>
                    <span className="shrink-0 font-mono text-[12.5px] text-muted group-hover:text-ink">
                      &rarr;
                    </span>
                  </div>
                  <p className="mt-1.5 text-[14.5px] leading-[1.6] text-muted">
                    {guide.description}
                  </p>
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
