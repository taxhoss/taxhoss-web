import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ReviewerBanner } from "@/components/ReviewerBanner";
import { TransmissionFlowDiagram } from "@/components/TransmissionFlowDiagram";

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
          <h1 className="font-serif text-balance text-[clamp(36px,5vw,52px)] font-medium leading-[1.08] tracking-[-0.025em] text-ink">
            Information Hub
          </h1>
          <ReviewerBanner />
        </header>

        <ul className="divide-y divide-line rounded-[14px] border border-line bg-card px-5 py-2 shadow-[0_1px_3px_rgba(20,20,19,0.04)] sm:px-6">
          <li>
            <Link
              href="/information-hub/extensions"
              className="group flex items-center justify-between gap-4 py-5 transition"
            >
              <div className="flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-accent/25 bg-accent/10 text-accent transition-transform duration-150 group-hover:scale-[1.03]"
                >
                  <svg
                    viewBox="0 0 20 20"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="4" width="14" height="13" rx="2" />
                    <path d="M7 2.5V5.5M13 2.5V5.5M3 8.5H17M7 12.5H10.5" />
                  </svg>
                </span>
                <div>
                  <span className="block text-[17px] font-medium text-ink group-hover:text-accent">
                    Extensions
                  </span>
                  <span className="mt-0.5 block text-[14.5px] text-muted">
                    IRS Form 7004 &amp; Form 4868 preparation and filing
                    reference
                  </span>
                </div>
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
        </ul>

        <section className="mt-8" aria-labelledby="research-heading">
          <h2
            id="research-heading"
            className="mb-3 px-1 text-[13px] font-medium uppercase tracking-[0.04em] text-muted"
          >
            Research
          </h2>
          <ul className="divide-y divide-line rounded-[14px] border border-line bg-card px-5 py-2 shadow-[0_1px_3px_rgba(20,20,19,0.04)] sm:px-6">
            <li>
              <Link
                href="/ai-tax-extension-benchmark"
                className="group flex items-center justify-between gap-4 py-5 transition"
              >
                <div className="flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-accent/25 bg-accent/10 text-accent transition-transform duration-150 group-hover:scale-[1.03]"
                  >
                    <svg
                      viewBox="0 0 20 20"
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 15.5L8 10.5L11.5 13L16 5.5" />
                      <circle cx="16" cy="5.5" r="1.2" fill="currentColor" />
                    </svg>
                  </span>
                  <div>
                    <span className="block text-[17px] font-medium text-ink group-hover:text-accent">
                      TaxHoss ExtensionBench-100: AI Tax Extension Benchmark
                    </span>
                    <span className="mt-0.5 block text-[14.5px] text-muted">
                      100 synthetic scenarios testing Raw AI vs. AI + TaxHoss
                      Validator across ChatGPT, Claude, Gemini, Muse &amp; Grok
                    </span>
                  </div>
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

            <li>
              <Link
                href="/irs-extension-statistics"
                className="group flex items-center justify-between gap-4 py-5 transition"
              >
                <div className="flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-accent/25 bg-accent/10 text-accent transition-transform duration-150 group-hover:scale-[1.03]"
                  >
                    <svg
                      viewBox="0 0 20 20"
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3.5 16.5H16.5" />
                      <path d="M5.5 13V9.5M10 13V6M14.5 13V4" />
                    </svg>
                  </span>
                  <div>
                    <span className="block text-[17px] font-medium text-ink group-hover:text-accent">
                      2026–2027 U.S. Tax Extension Forecast &amp; IRS Statistics
                    </span>
                    <span className="mt-0.5 block text-[14.5px] text-muted">
                      Primary-source IRS Pub. 6186/6187, SOI, and Census BFS
                      forecast + downloadable CSV/JSON dataset
                    </span>
                  </div>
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

            <li>
              <Link
                href="/form-7004-cost-comparison"
                className="group flex items-center justify-between gap-4 py-5 transition"
              >
                <div className="flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-line bg-surface text-ink transition-transform duration-150 group-hover:scale-[1.03]"
                  >
                    <svg
                      viewBox="0 0 20 20"
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 6.5H16M4 10H16M4 13.5H11" />
                    </svg>
                  </span>
                  <div>
                    <span className="block text-[17px] font-medium text-ink group-hover:text-accent">
                      2027 Form 7004 &amp; 4868 E-File Cost Comparison
                    </span>
                    <span className="mt-0.5 block text-[14.5px] text-muted">
                      Transparent pricing and capability benchmark across
                      independent transmitters, tax software, and CPAs
                    </span>
                  </div>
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
          </ul>
        </section>

        <ul className="mt-8 divide-y divide-line rounded-[14px] border border-line bg-card px-5 py-2 shadow-[0_1px_3px_rgba(20,20,19,0.04)] sm:px-6">
          <li className="flex items-center justify-between gap-4 py-5">
            <div className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-line bg-surface text-muted/70"
              >
                <svg
                  viewBox="0 0 20 20"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 3.5H11.5L15.5 7.5V16.5H6V3.5Z" />
                  <path d="M11.5 3.5V7.5H15.5" />
                </svg>
              </span>
              <div>
                <span className="block text-[17px] font-medium text-muted">
                  Future Form #2
                </span>
                <span className="mt-0.5 block text-[14.5px] text-muted/75">
                  Coming soon
                </span>
              </div>
            </div>
          </li>

          <li className="flex items-center justify-between gap-4 py-5">
            <div className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-line bg-surface text-muted/70"
              >
                <svg
                  viewBox="0 0 20 20"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 3.5H11.5L15.5 7.5V16.5H6V3.5Z" />
                  <path d="M11.5 3.5V7.5H15.5" />
                </svg>
              </span>
              <div>
                <span className="block text-[17px] font-medium text-muted">
                  Future Form #3
                </span>
                <span className="mt-0.5 block text-[14.5px] text-muted/75">
                  Coming soon
                </span>
              </div>
            </div>
          </li>

          <li>
            <Link
              href="/information-hub/research"
              className="group flex items-center justify-between gap-4 py-5 transition"
            >
              <div className="flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-accent/25 bg-accent/10 text-accent transition-transform duration-150 group-hover:scale-[1.03]"
                >
                  <svg
                    viewBox="0 0 20 20"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 15.5V9.5M10 15.5V4.5M16 15.5V7.5" />
                  </svg>
                </span>
                <div>
                  <span className="block text-[17px] font-medium text-ink group-hover:text-accent">
                    Research
                  </span>
                  <span className="mt-0.5 block text-[14.5px] text-muted">
                    IRS Pub. 6186 statistics, 50-state conformity &amp; deep-dive
                    studies
                  </span>
                </div>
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
        </ul>

        <section className="mt-10">
          <p className="mb-3 px-1 text-[13px] font-medium text-muted">
            How TaxHoss fits into an AI-assisted filing
          </p>
          <TransmissionFlowDiagram />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
