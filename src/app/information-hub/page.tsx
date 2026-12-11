import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ReviewerBanner } from "@/components/ReviewerBanner";

export const metadata: Metadata = {
  title: "Information Hub — CPA-Reviewed IRS Filing References",
  description:
    "CPA-reviewed IRS tax filing references for humans and AI agents—starting with Extensions (Form 7004 & Form 4868) and expanding to additional IRS forms.",
  alternates: {
    canonical: "/information-hub",
  },
};

export default function InformationHubPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[740px] flex-1 px-6 py-14 sm:py-20">
        <header className="mb-10 text-center sm:mb-12">
          <p className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-accent">
            Information Hub
          </p>
          <h1 className="mt-3 text-balance text-[clamp(32px,4.8vw,46px)] font-semibold leading-[1.1] tracking-[-0.03em] text-ink">
            IRS Filing References for Humans &amp; AI Agents
          </h1>
          <p className="mx-auto mt-4 max-w-[580px] text-[16.5px] leading-[1.6] text-ink/75 sm:text-[18px]">
            Primary-source IRS preparation rules, rejection prevention guides,
            and schema references organized by filing type.
          </p>
          <ReviewerBanner />
        </header>

        <ul className="divide-y divide-line rounded-[12px] border border-line bg-canvas px-5 py-2 shadow-[0_1px_2px_rgba(17,17,17,0.04)] sm:px-6">
          <li>
            <Link
              href="/ai/extensions"
              className="group block py-5 transition"
            >
              <div className="flex items-baseline justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <span className="text-[17px] font-semibold text-ink group-hover:text-accent">
                    Extensions
                  </span>
                  <span className="rounded-full bg-accent/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-accent">
                    Live &middot; 20 Topics
                  </span>
                </div>
                <span className="shrink-0 font-mono text-[13px] text-muted group-hover:text-ink">
                  &rarr;
                </span>
              </div>
              <p className="mt-1.5 text-[15px] leading-[1.6] text-muted">
                Complete IRS Form 7004 &amp; Form 4868 preparation and filing
                reference—MeF rejection codes, 5-day perfection period, entity
                routing, penalties, state conformity, and AI payload specs.
              </p>
            </Link>
          </li>

          <li className="py-5 opacity-75">
            <div className="flex items-baseline justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="text-[17px] font-medium text-muted">
                  Future Form #2
                </span>
                <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-mono text-[11px] text-muted">
                  Coming Soon
                </span>
              </div>
            </div>
            <p className="mt-1.5 text-[14.5px] leading-[1.6] text-muted/85">
              Placeholder for TaxHoss&apos;s next supported IRS form reference
              and transmission guide.
            </p>
          </li>

          <li className="py-5 opacity-75">
            <div className="flex items-baseline justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="text-[17px] font-medium text-muted">
                  Future Form #3
                </span>
                <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-mono text-[11px] text-muted">
                  Coming Soon
                </span>
              </div>
            </div>
            <p className="mt-1.5 text-[14.5px] leading-[1.6] text-muted/85">
              Placeholder for TaxHoss&apos;s third supported IRS form reference
              and transmission guide.
            </p>
          </li>
        </ul>
      </main>

      <SiteFooter />
    </div>
  );
}
