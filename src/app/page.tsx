import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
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

const TOP_SELLING_POINTS = [
  "No Upselling",
  "No Accounts Required",
  "Under 5 Minutes",
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader animateEntrance />

      <main className="flex-1">
        {/* 1. Above-the-Fold Hero: Matches Mockup Layout (Edits 1–4 Applied) */}
        <section className="border-t border-line">
          <div className="mx-auto flex max-w-[1080px] flex-col items-center px-6 pb-10 pt-10 text-center sm:pb-12 sm:pt-14">
            <span className="inline-flex items-center rounded-full border border-line bg-[#F4F1EA] px-4 py-1 text-[12.5px] font-medium text-ink/75">
              No Account &middot; No Subscription &middot; Under 5 Minutes
            </span>

            <h1 className="mt-5 font-serif text-[clamp(36px,4.8vw,60px)] font-medium leading-[1.08] tracking-[-0.015em] text-ink">
              E-File IRS Form 7004 for {SITE_CONFIG.priceDisplay} Flat.
            </h1>

            <p className="mt-4 max-w-[780px] text-[16.5px] leading-[1.6] text-muted sm:text-[18px]">
              Upload a completed PDF or self-prep online. Built for businesses
              and AI handoffs.
            </p>

            <div className="mt-7">
              <Link
                href="/7004"
                className="inline-flex items-center gap-2 rounded-[10px] bg-accent px-7 py-3 text-[15px] font-medium text-card shadow-[0_1px_3px_rgba(20,20,19,0.12)] transition hover:bg-accent/90"
              >
                <span>Validate &amp; Preview</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>

            {/* 4-Icon Trust Strip */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-2.5 text-[13.5px] font-medium text-muted">
              <span className="inline-flex items-center gap-1.5">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="h-3.5 w-3.5 text-ink/70"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2.5" y="4.5" width="11" height="8.5" rx="1.5" />
                  <path d="M5.5 4.5V3.5A1.5 1.5 0 0 1 7 2h2a1.5 1.5 0 0 1 1.5 1.5v1" />
                </svg>
                Built by a CPA
              </span>
              <span aria-hidden="true" className="hidden text-line sm:inline">
                &middot;
              </span>
              <span className="inline-flex items-center gap-1.5">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="h-3.5 w-3.5 text-ink/70"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" />
                  <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
                </svg>
                Encrypted TLS
              </span>
              <span aria-hidden="true" className="hidden text-line sm:inline">
                &middot;
              </span>
              <span className="inline-flex items-center gap-1.5">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="h-3.5 w-3.5 text-ink/70"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8 2L13 4v3.8c0 3-2 5.2-5 6.2-3-1-5-3.2-5-6.2V4l5-2z" />
                  <path d="M6 8l1.4 1.4L10.3 6.5" />
                </svg>
                IRC &sect;7216 Consent
              </span>
              <span aria-hidden="true" className="hidden text-line sm:inline">
                &middot;
              </span>
              <span className="inline-flex items-center gap-1.5">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="h-3.5 w-3.5 text-ink/70"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="8" cy="8" r="6" />
                  <path d="M5.5 10.5l5-5" />
                </svg>
                Zero Upsells
              </span>
            </div>
          </div>

          {/* 2-Card Product Fork (Full-Width Subtle Band, Matching Mockup) */}
          <div className="border-y border-line bg-surface/55 py-8 sm:py-10">
            <div className="mx-auto max-w-[1080px] px-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-5 rounded-[14px] border border-line bg-card p-6 shadow-[0_1px_3px_rgba(20,20,19,0.04)] transition hover:border-accent/40">
                  <div className="min-w-0">
                    <h2 className="text-[19px] font-semibold tracking-[-0.015em] text-ink">
                      IRS Form 7004
                    </h2>
                    <p className="mt-1 text-[14px] leading-[1.5] text-muted">
                      S-Corps, C-Corps, Partnerships, Multi-Member LLCs
                    </p>
                    <div className="mt-5">
                      <Link
                        href="/7004"
                        className="inline-flex items-center gap-1.5 rounded-[8px] border border-line bg-surface px-4 py-2 text-[13.5px] font-medium text-ink transition hover:border-ink/25 hover:bg-card"
                      >
                        Validate &amp; Preview &rarr;
                      </Link>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end justify-center rounded-[12px] border border-accent/20 bg-accent/[0.06] px-4 py-3 text-right">
                    <span className="text-[11.5px] font-medium text-muted">
                      Others <span className="line-through">$19.95+</span>
                    </span>
                    <span className="mt-0.5 font-serif text-[40px] font-semibold leading-none tracking-[-0.03em] text-accent">
                      {SITE_CONFIG.priceDisplay}
                    </span>
                    <span className="mt-1 text-[11.5px] font-medium uppercase tracking-[0.06em] text-accent/80">
                      flat fee
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-5 rounded-[14px] border border-line bg-card p-6 shadow-[0_1px_3px_rgba(20,20,19,0.04)] transition hover:border-accent/40">
                  <div className="min-w-0">
                    <h2 className="text-[19px] font-semibold tracking-[-0.015em] text-ink">
                      IRS Form 4868
                    </h2>
                    <p className="mt-1 text-[14px] leading-[1.5] text-muted">
                      Individuals &amp; Single-Member LLCs
                    </p>
                    <div className="mt-5">
                      <Link
                        href="/4868"
                        className="inline-flex items-center gap-1.5 rounded-[8px] border border-line bg-surface px-4 py-2 text-[13.5px] font-medium text-ink transition hover:border-ink/25 hover:bg-card"
                      >
                        Validate &amp; Preview &rarr;
                      </Link>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end justify-center rounded-[12px] border border-accent/20 bg-accent/[0.06] px-4 py-3 text-right">
                    <span className="text-[11.5px] font-medium text-muted">
                      Others <span className="line-through">$14.95+</span>
                    </span>
                    <span className="mt-0.5 font-serif text-[40px] font-semibold leading-none tracking-[-0.03em] text-accent">
                      $5
                    </span>
                    <span className="mt-1 text-[11.5px] font-medium uppercase tracking-[0.06em] text-accent/80">
                      flat fee
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-center text-[12px] text-muted">
                Pre-launch preview pending IRS MeF ATS certification (IRS Pub.
                3112). Free validation &amp; sandbox active today; $0 charged
                until Production approval.
              </p>
            </div>
          </div>
        </section>

        {/* Below-the-Fold Strategy Sections (Items 2, 3, 4) */}
        <div className="mx-auto max-w-[1080px] space-y-20 px-6 pt-12 sm:pt-14">
          {/* 2. The Frictionless Flow — AI Prepares. You Review. TaxHoss Transmits. */}
          <section id="how-it-works" className="scroll-mt-12">
            <div className="mx-auto text-center">
              <h2 className="font-serif text-[clamp(26px,3.6vw,40px)] font-medium leading-[1.12] tracking-[-0.025em] text-ink md:whitespace-nowrap">
                AI prepares. You review. TaxHoss transmits.
              </h2>
              <figure className="mx-auto mt-3.5 flex max-w-[660px] flex-col items-center text-center">
                <blockquote className="font-serif text-[17.5px] italic leading-[1.55] text-ink/85 sm:text-[18.5px]">
                  &ldquo;If your AI already helped you pull the numbers
                  together, don&apos;t re-type them into bloated, overpriced tax
                  software. Send it with TaxHoss instead.&rdquo;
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
            </div>

            <TransmissionFlowDiagram className="mt-8" />

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-[13px] text-ink/85">
              {TOP_SELLING_POINTS.map((point) => (
                <span
                  key={point}
                  className="inline-flex items-center gap-1.5 font-medium"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    className="h-3.5 w-3.5 shrink-0 text-accent"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3.5 8.5L6.5 11.5L12.5 4.5" />
                  </svg>
                  <span>{point}</span>
                </span>
              ))}
              <Link
                href="/how-it-works"
                className="font-medium text-accent underline-offset-4 hover:underline"
              >
                How it works &rarr;
              </Link>
            </div>
          </section>

          {/* 3. Zero-Ambiguity Scope, Flat Pricing & Competitor Matrix */}
          <section id="products" className="scroll-mt-12 space-y-12">
            <div className="mx-auto max-w-[640px] text-center">
              <h2 className="font-serif text-[clamp(28px,4vw,40px)] font-medium leading-[1.12] tracking-[-0.025em] text-ink">
                Compliant, timely, and affordable.
              </h2>
              <p className="mt-3 text-[15.5px] leading-[1.65] text-muted">
                Flat per-filing pricing with no subscriptions, no account
                required for solo filers, and no upsells.
              </p>
            </div>

            {/* 4-Item Trust Strip */}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-y border-line py-3.5 text-[13px] font-medium text-ink/80">
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="text-accent">✓</span>
                Built by a CPA
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="text-accent">✓</span>
                Encrypted TLS
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="text-accent">✓</span>
                IRC §7216 Consent
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="text-accent">✓</span>
                Zero Upsells
              </span>
            </div>

            {/* Pricing Cards */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col justify-between rounded-[14px] border border-accent/35 bg-card p-6 shadow-[0_1px_3px_rgba(20,20,19,0.04)] ring-1 ring-accent/10">
                <div>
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
                    S-Corps, C-Corps, Partnerships &amp; Multi-Member LLCs
                  </p>
                  <p className="mt-3 text-[14.5px] leading-[1.6] text-muted">
                    6-month automatic federal business tax extensions (Form
                    1065 Code 09, Form 1120-S Code 25, Form 1120 Code 12).
                    Upload a completed PDF/JSON or self-prep online.
                  </p>
                </div>
                <div className="mt-5">
                  <Link
                    href="/7004"
                    className="inline-flex items-center gap-1.5 rounded-[9px] bg-accent px-4 py-2 text-[13.5px] font-medium text-card transition hover:bg-accent/90"
                  >
                    Validate &amp; Preview &rarr;
                  </Link>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-[14px] border border-line bg-card p-6 shadow-[0_1px_3px_rgba(20,20,19,0.04)]">
                <div>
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
                    Individuals, Sole Proprietors &amp; Single-Member LLCs
                  </p>
                  <p className="mt-3 text-[14.5px] leading-[1.6] text-muted">
                    6-month automatic federal individual extensions for Form
                    1040, Schedule C sole proprietors, and default domestic
                    Single-Member LLCs (planned next, no subscription).
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link
                    href="/4868"
                    className="inline-flex items-center gap-1.5 rounded-[9px] border border-line bg-surface px-4 py-2 text-[13.5px] font-medium text-ink transition hover:border-ink/25 hover:bg-surface/80"
                  >
                    Validate &amp; Preview &rarr;
                  </Link>
                  <Link
                    href="/form-4868"
                    className="text-[13px] font-medium text-accent underline-offset-4 hover:underline"
                  >
                    Form 4868 guide &rarr;
                  </Link>
                </div>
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

            {/* Founder & CPA Profile Card (Bottom of Landing Page) */}
            <Link
              href="/about"
              className="group mt-10 flex flex-col items-center justify-between gap-4 rounded-[14px] border border-line bg-card p-5 shadow-[0_1px_3px_rgba(20,20,19,0.04)] transition hover:border-ink/25 hover:bg-surface/60 sm:flex-row sm:px-6"
            >
              <div className="flex items-center gap-4">
                <Image
                  src="/images/james-speroni.jpg"
                  alt={SITE_CONFIG.reviewer.displayTitle}
                  width={56}
                  height={56}
                  className="h-14 w-14 shrink-0 rounded-full object-cover object-top ring-1 ring-line"
                />
                <div className="text-left">
                  <p className="text-[16px] font-semibold text-ink group-hover:text-accent">
                    {SITE_CONFIG.reviewer.displayTitle}
                  </p>
                  <p className="mt-0.5 text-[13.5px] text-muted">
                    Founder &amp; Technical Reviewer &middot;{" "}
                    <span className="font-medium text-ink/80">
                      {SITE_CONFIG.reviewer.displayCredential}
                    </span>
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-[13.5px] font-medium text-accent group-hover:underline">
                View CPA Profile &rarr;
              </span>
            </Link>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[14px]">
              <Link
                href="/mef-security-and-privacy"
                className="font-medium text-accent underline-offset-4 hover:underline"
              >
                Read Security &amp; MeF Compliance Architecture &rarr;
              </Link>
              <Link
                href="/ai-tax-extension-benchmark"
                className="font-medium text-accent underline-offset-4 hover:underline"
              >
                TaxHoss ExtensionBench-20 AI Form 7004 accuracy study &rarr;
              </Link>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
