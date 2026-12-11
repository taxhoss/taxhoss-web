import type { Metadata } from "next";
import Link from "next/link";
import { InteractiveTaxChat } from "@/components/InteractiveTaxChat";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { FaqSection } from "@/components/FaqSection";
import { Hero } from "@/components/home/Hero";
import { AgentStrip } from "@/components/home/AgentStrip";
import { CodeShowcase } from "@/components/home/CodeShowcase";
import { FeatureGrid } from "@/components/home/FeatureGrid";
import { PricingComparison } from "@/components/home/PricingComparison";
import { WaitlistCta } from "@/components/home/WaitlistCta";
import { FAQ_ITEMS, REFERENCE_GUIDES } from "@/lib/config";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SiteHeader />

      <main>
        <Hero />
        <AgentStrip />
        <CodeShowcase />

        <section
          id="demo"
          aria-labelledby="demo-heading"
          className="mx-auto mt-32 max-w-[1200px] px-6 text-center"
        >
          <p className="text-[14px] text-muted">Live demo</p>
          <h2
            id="demo-heading"
            className="th-display-gradient mx-auto mt-3 max-w-[720px] text-balance font-serif text-[clamp(40px,5vw,60px)] leading-[1.02] tracking-[-0.01em]"
          >
            Watch an agent file an extension
          </h2>
          <p className="mx-auto mt-5 max-w-[480px] text-pretty text-[16px] leading-relaxed text-muted">
            From a plain-English request to an IRS-ready Form 7004 in a single
            conversation.
          </p>
          <InteractiveTaxChat />
        </section>

        <FeatureGrid />
        <PricingComparison />

        <section
          id="guides"
          aria-labelledby="guides-heading"
          className="mx-auto mt-32 max-w-[1200px] px-6"
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[14px] text-muted">Reference</p>
              <h2
                id="guides-heading"
                className="th-display-gradient mt-3 text-balance font-serif text-[clamp(40px,5vw,60px)] leading-[1.02] tracking-[-0.01em]"
              >
                Form 7004 guides
              </h2>
            </div>
          </div>

          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {REFERENCE_GUIDES.map((guide) => (
              <li key={guide.href}>
                <Link
                  href={guide.href}
                  className="group flex h-full flex-col gap-3 rounded-2xl border border-line p-6 transition-colors hover:border-muted/40 hover:bg-surface"
                >
                  <span className="flex items-baseline justify-between gap-4 text-[16px] font-medium text-ink">
                    {guide.title}
                    <span
                      aria-hidden="true"
                      className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
                    >
                      &rarr;
                    </span>
                  </span>
                  <span className="text-[14px] leading-relaxed text-muted">
                    {guide.description}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <FaqSection
          items={FAQ_ITEMS}
          className="mx-auto mt-32 max-w-[800px] px-6"
        />

        <WaitlistCta />
      </main>

      <SiteFooter />
    </div>
  );
}
