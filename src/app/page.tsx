import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HeroTransmissionBox } from "@/components/HeroTransmissionBox";
import { TransmissionFlowDiagram } from "@/components/TransmissionFlowDiagram";
import { ReviewerBanner } from "@/components/ReviewerBanner";
import {
  COMPARISON_ROWS,
  SITE_CONFIG,
  SUPPORTED_FORMS,
} from "@/lib/config";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

const HERO_LINES = [
  ["Tax", "Transmission"],
  ["Hub", "for", "AI", "Agents"],
];

const TRUST_GUARANTEES = [
  {
    title: "IRS Pub. 3112 Pre-Launch Status",
    body: "Currently in Pre-Launch / Early Access while completing IRS e-Services registration and MeF Assurance Testing (ATS). TaxHoss.com is not yet an Authorized IRS e-file Provider and transmits zero live returns until Production approval.",
  },
  {
    title: "Zero-PII Stateless Validation",
    body: "Our live Form 7004 validator and browser Pre-Flight Checker persist zero personally identifiable information, and taxpayer data is never used to train third-party AI models.",
  },
  {
    title: "Hosted IRC §7216 Consent & Payment Boundary",
    body: "Payment cards and formal taxpayer authorizations never enter an AI chat transcript. Final review, explicit IRC §7216 consent, and Apple Pay / Stripe checkout happen inside an ephemeral 30-minute hosted browser session.",
  },
  {
    title: "IRS Pub. 4557 Safeguards & Self-File Scope",
    body: "Filing records are encrypted in transit and at rest per IRS Publication 4557. TaxHoss operates strictly as a self-file mechanical transmission utility under IRC §7701(a)(36), distinct from CPA-reviewed educational guides.",
  },
];

const INTEROP_METHODS = [
  "PDF Upload",
  "Standardized JSON",
  "REST API",
  "MCP",
  "Manual Entry",
];

export default function HomePage() {
  let wordIndex = 0;

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader animateEntrance />

      <main className="flex-1">
        {/* 1. Above-the-Fold Hero: Positioning & Immediate Path */}
        <section className="relative flex min-h-[calc(100svh-72px)] flex-col items-center justify-center overflow-hidden px-6 py-10">
          <div
            aria-hidden="true"
            className="th-hero-backdrop pointer-events-none absolute inset-0"
          />
          <div
            aria-hidden="true"
            className="th-hero-aura pointer-events-none absolute inset-0"
          />

          <div className="relative z-10 flex flex-col items-center">
            <HeroTransmissionBox>
              <h1 className="font-serif text-center text-[clamp(36px,5.8vw,66px)] font-medium leading-[1.06] tracking-[-0.025em] text-ink">
                {HERO_LINES.map((line, lineIdx) => (
                  <span key={lineIdx} className="block">
                    {line.map((word, idx) => {
                      const currentIndex = wordIndex++;
                      return (
                        <span key={`${word}-${currentIndex}`}>
                          <span
                            className="th-hero-word inline-block"
                            style={{
                              animationDelay: `${160 + currentIndex * 85}ms`,
                            }}
                          >
                            <span
                              className="th-hero-word-ink inline-block"
                              style={{
                                animationDelay: `${900 + currentIndex * 110}ms`,
                              }}
                            >
                              {word}
                            </span>
                          </span>
                          {idx < line.length - 1 ? " " : null}
                        </span>
                      );
                    })}
                  </span>
                ))}
              </h1>
            </HeroTransmissionBox>

            <figure
              className="th-arrive-up mt-7 flex max-w-[560px] flex-col items-center text-center"
              style={{ animationDelay: "480ms" }}
            >
              <blockquote className="font-serif text-[18px] italic leading-[1.5] text-ink/90 sm:text-[20px]">
                &ldquo;Your AI Assistant can accurately populate tax extensions
                in 10 seconds. TaxHoss transmits them to the IRS.&rdquo;
              </blockquote>
              <figcaption className="mt-3 flex items-center gap-2.5 text-[13.5px]">
                <Image
                  src="/images/james-speroni.jpg"
                  alt={SITE_CONFIG.reviewer.displayTitle}
                  width={32}
                  height={32}
                  className="h-8 w-8 shrink-0 rounded-full object-cover object-top ring-1 ring-line"
                />
                <Link
                  href="/about"
                  className="group inline-flex items-center gap-1.5 transition"
                >
                  <span className="font-medium text-ink group-hover:text-accent">
                    {SITE_CONFIG.reviewer.displayTitle}
                  </span>
                  <span aria-hidden="true" className="text-line">
                    &middot;
                  </span>
                  <span className="text-muted">Founder</span>
                </Link>
              </figcaption>
            </figure>

            <div
              className="th-arrive-up mt-7 flex flex-wrap items-center justify-center gap-3"
              style={{ animationDelay: "560ms" }}
            >
              <Link
                href="/form-7004-checker"
                className="group inline-flex items-center gap-2 rounded-[10px] bg-ink px-5 py-2.5 text-[14px] font-medium text-card shadow-[0_1px_2px_rgba(20,20,19,0.12)] transition hover:bg-ink/90"
              >
                <span>Free Pre-Flight Checker</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5" />
                </svg>
              </Link>

              <Link
                href="/information-hub/extensions"
                className="inline-flex items-center gap-2 rounded-[10px] border border-line bg-card px-5 py-2.5 text-[14px] font-medium text-ink transition hover:border-ink/25 hover:bg-surface"
              >
                <span>Information Hub</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Below-the-Fold Strategy Sections (Items 2, 3, 4) */}
        <div className="mx-auto max-w-[920px] space-y-24 border-t border-line px-6 pt-16 sm:pt-20">
          {/* 2. The Frictionless Flow — AI Prepares. TaxHoss Transmits. */}
          <section>
            <div className="mx-auto max-w-[640px] text-center">
              <h2 className="font-serif text-[clamp(28px,4vw,40px)] font-medium leading-[1.12] tracking-[-0.025em] text-ink">
                AI prepares. TaxHoss transmits.
              </h2>
              <p className="mt-3 text-[15.5px] leading-[1.65] text-muted">
                Platform-neutral IRS transmission infrastructure built to work
                with ChatGPT, Claude, Gemini, Cursor, or any accounting
                workflow&mdash;without repeating preparation inside bloated tax
                software.
              </p>
            </div>

            <TransmissionFlowDiagram className="mt-8" />

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[12.5px] text-muted">
              <span className="font-medium text-ink">
                Interoperability roadmap:
              </span>
              {INTEROP_METHODS.map((method) => (
                <span
                  key={method}
                  className="rounded-full border border-line bg-card px-3 py-1"
                >
                  {method}
                </span>
              ))}
              <Link
                href="/how-it-works"
                className="ml-1 font-medium text-accent underline-offset-4 hover:underline"
              >
                How it works &rarr;
              </Link>
            </div>
          </section>

          {/* 3. Zero-Ambiguity Scope, Flat Pricing & Competitor Matrix */}
          <section className="space-y-12">
            <div className="mx-auto max-w-[640px] text-center">
              <h2 className="font-serif text-[clamp(28px,4vw,40px)] font-medium leading-[1.12] tracking-[-0.025em] text-ink">
                Compliant, timely, and affordable.
              </h2>
              <p className="mt-3 text-[15.5px] leading-[1.65] text-muted">
                Flat per-filing pricing with no subscriptions, no account
                required for solo filers, and no upsells.
              </p>
            </div>

            {/* Pricing Cards */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[14px] border border-accent/30 bg-card p-6 shadow-[0_1px_3px_rgba(20,20,19,0.04)] ring-1 ring-accent/10">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-[18px] font-semibold text-ink">
                    IRS Form 7004
                  </h3>
                  <span className="font-serif text-[28px] font-medium text-accent">
                    {SITE_CONFIG.priceDisplay}{" "}
                    <span className="font-sans text-[13px] font-normal text-muted">
                      flat
                    </span>
                  </span>
                </div>
                <p className="mt-1 text-[13px] font-medium text-accent">
                  Priority Launch &middot; Free live validation today
                </p>
                <p className="mt-3 text-[14.5px] leading-[1.6] text-muted">
                  6-month automatic federal business tax extensions for
                  Partnerships &amp; Multi-Member LLCs (Form 1065, Code 09),
                  S-Corporations (Form 1120-S, Code 25), and C-Corporations
                  (Form 1120, Code 12).
                </p>
              </div>

              <div className="rounded-[14px] border border-line bg-card p-6 shadow-[0_1px_3px_rgba(20,20,19,0.04)]">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-[18px] font-semibold text-ink">
                    IRS Form 4868
                  </h3>
                  <span className="font-serif text-[28px] font-medium text-ink">
                    $5{" "}
                    <span className="font-sans text-[13px] font-normal text-muted">
                      flat
                    </span>
                  </span>
                </div>
                <p className="mt-1 text-[13px] font-medium text-muted">
                  Planned Next &middot; No subscription
                </p>
                <p className="mt-3 text-[14.5px] leading-[1.6] text-muted">
                  6-month automatic federal individual extensions for Form 1040,
                  Schedule C sole proprietors, and default domestic
                  Single-Member LLCs.{" "}
                  <Link
                    href="/form-4868"
                    className="font-medium text-accent underline-offset-4 hover:underline"
                  >
                    Read Form 4868 guide &rarr;
                  </Link>
                </p>
              </div>
            </div>

            {/* Supported Forms & 2027 Deadlines Table */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <h3 className="text-[18px] font-semibold tracking-[-0.015em] text-ink">
                    Supported Form 7004 returns &amp; 2027 deadlines
                  </h3>
                  <p className="mt-1 text-[14px] text-muted">
                    Federal $0 balance-due 6-month extensions. Default domestic
                    Single-Member LLCs use{" "}
                    <Link
                      href="/form-7004-vs-4868"
                      className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
                    >
                      Form 4868 instead of Form 7004
                    </Link>
                    .
                  </p>
                </div>
                <Link
                  href="/form-7004-deadlines"
                  className="text-[13.5px] font-medium text-accent underline-offset-4 hover:underline"
                >
                  Full 2027 calendar &rarr;
                </Link>
              </div>

              <div className="mt-4 overflow-x-auto rounded-[12px] border border-line bg-card shadow-[0_1px_2px_rgba(20,20,19,0.03)]">
                <table className="w-full border-collapse text-left text-[14px]">
                  <thead>
                    <tr className="border-b border-line bg-surface/75 text-[12px] font-medium text-muted">
                      <th className="px-4 py-3">IRS Return</th>
                      <th className="px-4 py-3">Entity Type</th>
                      <th className="px-4 py-3">Part I Code</th>
                      <th className="px-4 py-3">2027 Due Date</th>
                      <th className="px-4 py-3">Extended Due Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {SUPPORTED_FORMS.map((form) => (
                      <tr key={form.formNumber}>
                        <td className="px-4 py-3.5 font-medium text-ink">
                          {form.formNumber}
                        </td>
                        <td className="px-4 py-3.5 text-muted">
                          {form.entityType}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-accent">
                          Code {form.irsFormCode}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[13px] text-ink">
                          {form.standardDeadline}, 2027
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[13px] text-muted">
                          {form.extendedDeadline}, 2027
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Competitor Comparison Table */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <h3 className="text-[18px] font-semibold tracking-[-0.015em] text-ink">
                    2027 Form 7004 e-file cost &amp; AI readiness comparison
                  </h3>
                  <p className="mt-1 text-[14px] text-muted">
                    Published standalone federal Form 7004 filing fees and AI
                    agent interoperability across providers.
                  </p>
                </div>
                <Link
                  href="/form-7004-cost-comparison"
                  className="text-[13.5px] font-medium text-accent underline-offset-4 hover:underline"
                >
                  Full cost study &rarr;
                </Link>
              </div>

              <div className="mt-4 overflow-x-auto rounded-[12px] border border-line bg-card shadow-[0_1px_2px_rgba(20,20,19,0.03)]">
                <table className="w-full min-w-[680px] border-collapse text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-line bg-surface/75 text-[12px] font-medium text-muted">
                      <th className="px-4 py-3">Provider</th>
                      <th className="px-4 py-3">Flat Fee</th>
                      <th className="px-4 py-3">Account Required</th>
                      <th className="px-4 py-3">AI Agent / MCP / API</th>
                      <th className="px-4 py-3">Transmission</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {COMPARISON_ROWS.map((row) => (
                      <tr
                        key={row.provider}
                        className={row.highlight ? "bg-surface/70" : undefined}
                      >
                        <td
                          className={`px-4 py-3.5 font-medium ${
                            row.highlight ? "text-accent" : "text-ink"
                          }`}
                        >
                          {row.provider}
                        </td>
                        <td
                          className={`px-4 py-3.5 font-mono text-[13px] ${
                            row.highlight
                              ? "font-semibold text-ink"
                              : "text-muted"
                          }`}
                        >
                          {row.price}
                        </td>
                        <td className="px-4 py-3.5 text-muted">
                          {row.accountRequired}
                        </td>
                        <td className="px-4 py-3.5 text-muted">
                          {row.chatbotMcp}
                        </td>
                        <td className="px-4 py-3.5 text-muted">
                          {row.transmission}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* 4. CPA Ownership, Security & Regulatory Status */}
          <section>
            <div className="mx-auto max-w-[640px] text-center">
              <h2 className="font-serif text-[clamp(28px,4vw,40px)] font-medium leading-[1.12] tracking-[-0.025em] text-ink">
                CPA-reviewed accuracy. Strict IRS security boundaries.
              </h2>
              <p className="mt-3 text-[15.5px] leading-[1.65] text-muted">
                Independently verifiable credentials, transparent pre-launch
                certification status, and clear taxpayer data boundaries.
              </p>
              <ReviewerBanner className="mt-6" />
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {TRUST_GUARANTEES.map((item) => (
                <div
                  key={item.title}
                  className="rounded-[12px] border border-line bg-card p-5 shadow-[0_1px_2px_rgba(20,20,19,0.03)]"
                >
                  <h3 className="text-[15.5px] font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.6] text-muted">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[14px]">
              <Link
                href="/about"
                className="font-medium text-accent underline-offset-4 hover:underline"
              >
                Meet James Speroni, CPA (VA #51700) &rarr;
              </Link>
              <Link
                href="/mef-security-and-privacy"
                className="font-medium text-accent underline-offset-4 hover:underline"
              >
                Read Security &amp; MeF Compliance Architecture &rarr;
              </Link>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
