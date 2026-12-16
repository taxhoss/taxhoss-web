import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HeroTransmissionBox } from "@/components/HeroTransmissionBox";
import { HeroRotatingHeadline } from "@/components/HeroRotatingHeadline";
import { TransmissionFlowDiagram } from "@/components/TransmissionFlowDiagram";
import { HomeFilingMachine } from "@/components/HomeFilingMachine";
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
        {/* 1. Above-the-Fold Hero: Raised Transmission Box + Founder Quote */}
        <section className="relative flex min-h-[calc(100svh-72px)] flex-col items-center justify-start overflow-hidden px-6 pb-20 pt-10 sm:pb-28 sm:pt-16">
          <div
            aria-hidden="true"
            className="th-hero-backdrop pointer-events-none absolute inset-0"
          />
          <div
            aria-hidden="true"
            className="th-hero-aura pointer-events-none absolute inset-0"
          />

          <div className="relative z-10 mx-auto flex max-w-[820px] flex-col items-center">
            <HeroTransmissionBox>
              <HeroRotatingHeadline />
            </HeroTransmissionBox>

            <figure
              className="th-arrive-up mt-6 flex max-w-[560px] flex-col items-center text-center"
              style={{ animationDelay: "480ms" }}
            >
              <blockquote className="font-serif text-[18px] italic leading-[1.5] text-ink/90 sm:text-[20px]">
                &ldquo;Your AI Assistant can help draft a tax form in
                seconds&mdash;it just can&apos;t file it. TaxHoss is built to
                validate and transmit it to the IRS.&rdquo;
              </blockquote>
              <figcaption className="mt-2.5 flex items-center gap-2.5 text-[13.5px]">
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
              className="th-arrive-up mt-7 flex flex-wrap items-center justify-center gap-3.5"
              style={{ animationDelay: "560ms" }}
            >
              <a
                href="#file-now"
                className="group inline-flex items-center gap-2.5 rounded-[12px] bg-ink px-8 py-3.5 text-[16px] font-semibold text-card shadow-[0_2px_8px_rgba(20,20,19,0.16)] transition hover:bg-ink/90"
              >
                <span>File Now</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="th-arrow-nudge h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8 3V13M4.5 9.5L8 13L11.5 9.5" />
                </svg>
              </a>

              <a
                href="#products"
                className="inline-flex items-center gap-2 rounded-[12px] border border-line bg-card px-5 py-3.5 text-[14.5px] font-medium text-ink transition hover:border-ink/25 hover:bg-surface"
              >
                <span>Products</span>
              </a>
            </div>

            {/* 3 Hero Trust & Speed Pillars */}
            <div
              className="th-arrive-up mt-12 grid w-full max-w-[860px] grid-cols-1 gap-4 sm:grid-cols-3"
              style={{ animationDelay: "640ms" }}
            >
              {/* 1. IRS MeF ATS Approval (Pending) */}
              <div className="flex flex-col items-center rounded-[14px] border border-line bg-card/90 px-5 py-5 text-center shadow-[0_1px_3px_rgba(20,20,19,0.03)]">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-amber-line bg-amber-bg text-amber-ink">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 3l8 3.2v5.3c0 4.6-3.1 8.4-8 9.8-4.9-1.4-8-5.2-8-9.8V6.2L12 3z" />
                    <path d="M9.2 12.2l1.9 1.9 3.8-4.1" />
                  </svg>
                </div>
                <p className="mt-3 text-[14.5px] font-semibold text-ink">
                  IRS MeF ATS Approval
                </p>
                <span className="mt-1 inline-flex items-center rounded-full border border-amber-line bg-amber-bg px-2.5 py-0.5 text-[11px] font-medium text-amber-ink">
                  Pending Certification
                </span>
                <p className="mt-2 text-[12.5px] leading-[1.5] text-muted">
                  Pre-launch under IRS Pub. 3112; live validation active today.
                </p>
              </div>

              {/* 2. Animated 60-Second Clock — File in Under One Minute */}
              <div className="flex flex-col items-center rounded-[14px] border border-line bg-card/90 px-5 py-5 text-center shadow-[0_1px_3px_rgba(20,20,19,0.03)]">
                <div className="relative flex h-11 w-11 items-center justify-center">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 36 36"
                    className="h-11 w-11"
                    fill="none"
                  >
                    <circle
                      cx="18"
                      cy="18"
                      r="14"
                      stroke="#E5E4DF"
                      strokeWidth="2.2"
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r="14"
                      stroke="#1F6B4E"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      transform="rotate(-90 18 18)"
                      className="th-clock-ring"
                    />
                    <line
                      x1="18"
                      y1="18"
                      x2="18"
                      y2="9"
                      stroke="#1F6B4E"
                      strokeWidth="2"
                      strokeLinecap="round"
                      className="th-clock-hand"
                    />
                    <circle cx="18" cy="18" r="2" fill="#141413" />
                  </svg>
                </div>
                <p className="mt-3 text-[14.5px] font-semibold text-ink">
                  File in Under One Minute
                </p>
                <span className="mt-1 inline-flex items-center rounded-full border border-accent/25 bg-accent/[0.07] px-2.5 py-0.5 font-mono text-[11px] font-medium text-accent">
                  60-Second Flow
                </span>
                <p className="mt-2 text-[12.5px] leading-[1.5] text-muted">
                  Upload a completed PDF or AI handoff&mdash;no account signup.
                </p>
              </div>

              {/* 3. Maximally Secure */}
              <div className="flex flex-col items-center rounded-[14px] border border-line bg-card/90 px-5 py-5 text-center shadow-[0_1px_3px_rgba(20,20,19,0.03)]">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-accent/25 bg-accent/[0.08] text-accent">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="5" y="11" width="14" height="10" rx="2" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                    <circle cx="12" cy="16" r="1" fill="currentColor" />
                  </svg>
                </div>
                <p className="mt-3 text-[14.5px] font-semibold text-ink">
                  Maximally Secure
                </p>
                <span className="mt-1 inline-flex items-center rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] font-medium text-ink/75">
                  TLS &middot; IRS Pub. 4557
                </span>
                <p className="mt-2 text-[12.5px] leading-[1.5] text-muted">
                  Zero-PII validation &amp; hosted IRC &sect;7216 consent boundary.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Embedded Form 7004 / Form 4868 Upload & Validation Machine */}
        <HomeFilingMachine />

        {/* Below-the-Fold Strategy Sections (Items 2, 3, 4) */}
        <div className="mx-auto max-w-[920px] space-y-24 border-t border-line px-6 pt-16 sm:pt-20">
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
