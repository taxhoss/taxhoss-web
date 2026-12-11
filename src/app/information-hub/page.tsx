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
          <h1 className="text-balance text-[clamp(32px,4.8vw,46px)] font-semibold leading-[1.1] tracking-[-0.03em] text-ink">
            Information Hub
          </h1>
          <ReviewerBanner />
        </header>

        <ul className="divide-y divide-line rounded-[12px] border border-line bg-canvas px-6 py-2 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <li>
            <Link
              href="/information-hub/extensions"
              className="group flex items-center justify-between gap-4 py-5 transition"
            >
              <div>
                <span className="block text-[17px] font-medium text-ink group-hover:text-accent">
                  Extensions
                </span>
                <span className="mt-1 block text-[14.5px] text-muted">
                  IRS Form 7004 &amp; Form 4868 preparation and filing reference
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
            </Link>
          </li>

          <li className="flex items-center justify-between gap-4 py-5">
            <div>
              <span className="block text-[17px] font-medium text-muted">
                Future Form #2
              </span>
              <span className="mt-1 block text-[14.5px] text-muted/75">
                Coming soon
              </span>
            </div>
          </li>

          <li className="flex items-center justify-between gap-4 py-5">
            <div>
              <span className="block text-[17px] font-medium text-muted">
                Future Form #3
              </span>
              <span className="mt-1 block text-[14.5px] text-muted/75">
                Coming soon
              </span>
            </div>
          </li>
        </ul>
      </main>

      <SiteFooter />
    </div>
  );
}
