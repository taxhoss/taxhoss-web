import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HeroTransmissionBox } from "@/components/HeroTransmissionBox";
import { WaitlistForm } from "@/components/WaitlistForm";
import {
  COMPARISON_ROWS,
  REFERENCE_GUIDES,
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

const CAPABILITY_CARDS = [
  {
    eyebrow: "Live Today · Free · Zero PII",
    title: "Stateless Form 7004 Pre-Flight Validator",
    body: "Validate 9-digit EIN prefixes, derive 4-character IRS Business Name Controls, enforce MeF address character limits (35/22), and compute IRC §7503 due dates via REST, Streamable HTTP MCP, or browser.",
    href: "/form-7004-checker",
    cta: "Open Pre-Flight Checker",
  },
  {
    eyebrow: `${SITE_CONFIG.priceDisplay} Flat Retail · No Account`,
    title: "Hosted Browser Review & Consent Handoff",
    body: "AI agents prepare an ephemeral 30-minute taxhoss.com review link. Taxpayers visually confirm Form 7004, grant IRC §7216 consent, and pay with Apple Pay or Stripe safely outside AI chat.",
    href: "/mef-security-and-privacy",
    cta: "Read Security Architecture",
  },
  {
    eyebrow: "REST · Streamable HTTP MCP · MIT TS",
    title: "Built for AI Accounting & Tax Platforms",
    body: "Call POST /api/mcp or POST /api/v1/7004/validate with zero signup, simulate IRS MeF R0000-900-01 rejections in sandbox, or install @taxhoss/form-7004-validator locally. Prepaid API keys open at launch.",
    href: "/form-7004-api",
    cta: "Explore API & Sandbox",
  },
];

export default function HomePage() {
  let wordIndex = 0;

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader animateEntrance />

      <main className="flex-1">
        {/* Above-the-Fold Minimal Hero */}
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
            {/* Hero Box with Orbiting Signal Node */}
            <HeroTransmissionBox>
              <h1 className="text-center text-[clamp(32px,5.4vw,60px)] font-semibold leading-[1.08] tracking-[-0.03em] text-ink">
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

            {/* Primary & Secondary CTAs */}
            <div
              className="th-arrive-up mt-8 flex flex-wrap items-center justify-center gap-3"
              style={{ animationDelay: "540ms" }}
            >
              <Link
                href="/form-7004-api"
                className="group inline-flex items-center gap-2 rounded-[10px] bg-ink px-5 py-2.5 text-[14px] font-medium text-canvas shadow-[0_1px_2px_rgba(17,17,17,0.1)] transition hover:bg-ink/90"
              >
                <span>Explore API</span>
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
                href="/ai"
                className="inline-flex items-center gap-2 rounded-[10px] border border-line bg-canvas px-5 py-2.5 text-[14px] font-medium text-ink transition hover:border-ink/25 hover:bg-surface"
              >
                <span>AI Agent Guide</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Below-the-Fold Structured Overview for Filers, Developers & Crawlers */}
        <div className="mx-auto max-w-[960px] space-y-20 border-t border-line px-6 pt-16 sm:pt-20">
          {/* Entity Summary & 3 Core Capabilities */}
          <section>
            <div className="max-w-[680px]">
              <p className="font-mono text-[12px] text-accent">
                IRS Modernized e-File (MeF) Infrastructure
              </p>
              <h2 className="mt-2 text-[clamp(24px,3.2vw,32px)] font-semibold leading-[1.15] tracking-[-0.03em] text-ink">
                IRS Form 7004 validation today. {SITE_CONFIG.priceDisplay} flat
                business tax extension transmission at launch.
              </h2>
              <p className="mt-3 text-[15.5px] leading-[1.65] text-muted">
                TaxHoss.com is a deterministic IRS Form 7004 pre-flight
                validation and MeF transmission gateway for AI agents,
                accounting platforms, and self-file business owners (Form 1065
                partnerships, Form 1120-S S-Corporations, and Form 1120
                C-Corporations). Currently in Pre-Launch / Early Access pending
                IRS MeF certification—live validation, Name Control derivation,
                and zero-PII sandbox endpoints are active now.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {CAPABILITY_CARDS.map((card) => (
                <div
                  key={card.title}
                  className="flex flex-col justify-between rounded-[14px] border border-line bg-surface p-5"
                >
                  <div>
                    <p className="font-mono text-[11.5px] text-accent">
                      {card.eyebrow}
                    </p>
                    <h3 className="mt-2 text-[16px] font-semibold tracking-[-0.02em] text-ink">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-[1.6] text-muted">
                      {card.body}
                    </p>
                  </div>
                  <div className="mt-5">
                    <Link
                      href={card.href}
                      className="text-[13.5px] font-medium text-ink underline decoration-line underline-offset-4 transition hover:decoration-ink"
                    >
                      {card.cta} &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Supported Business Tax Extensions & 2027 Deadlines */}
          <section>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <h2 className="text-[22px] font-semibold tracking-[-0.025em] text-ink">
                  Supported IRS Form 7004 returns (Tax Year 2026 / 2027 deadlines)
                </h2>
                <p className="mt-1.5 text-[14.5px] text-muted">
                  Federal $0 balance-due 6-month automatic extensions. Default
                  Single-Member LLCs (Schedule C) use{" "}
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
                className="font-mono text-[12.5px] text-muted transition hover:text-ink"
              >
                Full 2027 calendar &rarr;
              </Link>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full border-collapse text-[14px]">
                <thead>
                  <tr className="border-b border-line text-[12px] font-medium text-muted">
                    <th className="py-3 pr-4 text-left">IRS Return</th>
                    <th className="py-3 pr-4 text-left">Entity Type</th>
                    <th className="py-3 pr-4 text-left">Form 7004 Code</th>
                    <th className="py-3 pr-4 text-left">2027 Due Date</th>
                    <th className="py-3 text-left">Extended Due Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {SUPPORTED_FORMS.map((form) => (
                    <tr key={form.formNumber}>
                      <td className="py-3.5 pr-4 font-medium text-ink">
                        {form.formNumber}
                      </td>
                      <td className="py-3.5 pr-4 text-muted">
                        {form.entityType}
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-[13px] font-medium text-accent">
                        Code {form.irsFormCode}
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-[13px] text-ink">
                        {form.standardDeadline}, 2027
                      </td>
                      <td className="py-3.5 font-mono text-[13px] text-muted">
                        {form.extendedDeadline}, 2027
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 2027 Provider Pricing & Agent Readiness Comparison */}
          <section>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <h2 className="text-[22px] font-semibold tracking-[-0.025em] text-ink">
                  Form 7004 e-file pricing &amp; AI agent comparison
                </h2>
                <p className="mt-1.5 text-[14.5px] text-muted">
                  Published flat federal Form 7004 filing fees and native AI
                  agent / MCP support across IRS e-file providers.
                </p>
              </div>
              <Link
                href="/form-7004-api"
                className="font-mono text-[12.5px] text-muted transition hover:text-ink"
              >
                API comparison &rarr;
              </Link>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full border-collapse text-[13.5px]">
                <thead>
                  <tr className="border-b border-line text-[12px] font-medium text-muted">
                    <th className="py-3 pr-4 text-left">Provider</th>
                    <th className="py-3 pr-4 text-left">Flat Fee</th>
                    <th className="py-3 pr-4 text-left">Account Required</th>
                    <th className="py-3 pr-4 text-left">AI Agent / MCP / API</th>
                    <th className="py-3 text-left">Transmission</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {COMPARISON_ROWS.map((row) => (
                    <tr
                      key={row.provider}
                      className={row.highlight ? "bg-surface/80" : undefined}
                    >
                      <td
                        className={`py-3.5 pr-4 font-medium ${
                          row.highlight ? "pl-3 text-accent" : "text-ink"
                        }`}
                      >
                        {row.provider}
                      </td>
                      <td
                        className={`py-3.5 pr-4 font-mono text-[13px] ${
                          row.highlight
                            ? "font-semibold text-ink"
                            : "text-muted"
                        }`}
                      >
                        {row.price}
                      </td>
                      <td className="py-3.5 pr-4 text-muted">
                        {row.accountRequired}
                      </td>
                      <td className="py-3.5 pr-4 text-muted">
                        {row.chatbotMcp}
                      </td>
                      <td
                        className={`py-3.5 text-muted ${
                          row.highlight ? "pr-3" : ""
                        }`}
                      >
                        {row.transmission}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Reference Guides & Free Tools */}
          <section>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="text-[22px] font-semibold tracking-[-0.025em] text-ink">
                IRS Form 7004 reference guides &amp; free tools
              </h2>
              <Link
                href="/faq"
                className="font-mono text-[12.5px] text-muted transition hover:text-ink"
              >
                Read FAQ &rarr;
              </Link>
            </div>

            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {REFERENCE_GUIDES.map((guide) => (
                <li key={guide.href}>
                  <Link
                    href={guide.href}
                    className="group block h-full rounded-[12px] border border-line bg-canvas p-4 transition hover:border-ink/25 hover:bg-surface/60"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[14.5px] font-medium text-ink group-hover:text-accent">
                        {guide.title}
                      </span>
                      <span className="shrink-0 font-mono text-[12px] text-muted group-hover:text-ink">
                        &rarr;
                      </span>
                    </div>
                    <p className="mt-1.5 text-[13px] leading-[1.55] text-muted">
                      {guide.description}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Dual-Track Early Access Waitlist */}
          <section>
            <div className="max-w-[640px]">
              <h2 className="text-[22px] font-semibold tracking-[-0.025em] text-ink">
                Reserve early access before the March 15, 2027 deadline
              </h2>
              <p className="mt-1.5 text-[14.5px] text-muted">
                Join as a solo business filer ({SITE_CONFIG.priceDisplay} flat,
                no account) or request prepaid API keys and wholesale MeF access
                for your AI accounting or tax agent.
              </p>
            </div>
            <div className="mt-5 max-w-[680px]">
              <WaitlistForm defaultTrack="filer" sourcePrefix="homepage" />
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
