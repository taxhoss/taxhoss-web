import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ReviewerBanner } from "@/components/ReviewerBanner";
import { SITE_CONFIG, SUPPORTED_FORMS } from "@/lib/config";

export const metadata: Metadata = {
  title: "Humans — File an IRS Business Tax Extension Without Subscriptions",
  description:
    "Plain-English IRS Form 7004 business tax extension guides, 2027 deadlines, free Pre-Flight Checker, Name Control lookup, and CPA-reviewed FAQ for business owners.",
  alternates: {
    canonical: "/humans",
  },
};

const HUMAN_RESOURCES = [
  {
    title: "Frequently Asked Questions",
    description:
      "Quick, plain-English answers on Form 7004 vs. Form 4868, payment rules, pricing, and IRS acceptance.",
    href: "/faq",
  },
  {
    title: "Free Form 7004 Pre-Flight Checker",
    description:
      "Validate your EIN, 4-character Business Name Control, and address limits in your browser before filing.",
    href: "/form-7004-checker",
  },
  {
    title: "Form 7004 vs. Form 4868 (LLC Guide)",
    description:
      "Confirm whether your Single-Member LLC, Multi-Member LLC, S-Corp, or C-Corp files Form 7004 or Form 4868.",
    href: "/form-7004-vs-4868",
  },
  {
    title: "2027 Form 7004 Deadlines & Calendar",
    description:
      "Exact March 15, April 15, September 15, and October 15 deadlines plus IRC §7503 weekend rollovers.",
    href: "/form-7004-deadlines",
  },
  {
    title: "IRS 4-Character Name Control Lookup",
    description:
      "Avoid the #1 IRS e-file rejection (R0000-900-01) by verifying the Name Control from your CP 575 letter.",
    href: "/irs-name-control",
  },
  {
    title: "Form 7004 Return Codes (09, 12, 25)",
    description:
      "Part I two-digit return code reference for Form 1065, Form 1120-S, and Form 1120.",
    href: "/form-7004-codes",
  },
];

export default function HumansPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[740px] flex-1 px-6 py-14 sm:py-20">
        <header className="mb-12 text-center">
          <p className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-accent">
            For Humans
          </p>
          <h1 className="mt-3 text-balance text-[clamp(32px,4.8vw,46px)] font-semibold leading-[1.1] tracking-[-0.03em] text-ink">
            File your IRS business extension without the bloat.
          </h1>
          <p className="mx-auto mt-4 max-w-[570px] text-[16.5px] leading-[1.6] text-ink/75 sm:text-[18px]">
            {SITE_CONFIG.priceDisplay} flat per Form 7004 at launch—no account,
            no tax-suite subscription, and free CPA-reviewed tools to verify
            your filing before the deadline.
          </p>
          <ReviewerBanner />
        </header>

        {/* Quick Form & Deadline Summary */}
        <section className="rounded-[12px] border border-line bg-canvas p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)] sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-ink">
              Supported Form 7004 returns
            </h2>
            <Link
              href="/forms"
              className="text-[13px] font-medium text-accent hover:underline"
            >
              View all form details &rarr;
            </Link>
          </div>
          <div className="mt-4 divide-y divide-line">
            {SUPPORTED_FORMS.map((form) => (
              <div
                key={form.formNumber}
                className="flex flex-wrap items-baseline justify-between gap-2 py-3 text-[14px]"
              >
                <div>
                  <span className="font-medium text-ink">{form.formNumber}</span>
                  <span className="ml-2 text-muted">{form.entityType}</span>
                </div>
                <div className="font-mono text-[12.5px] text-muted">
                  <span className="font-medium text-accent">
                    Code {form.irsFormCode}
                  </span>{" "}
                  &middot; Due {form.standardDeadline} &rarr;{" "}
                  {form.extendedDeadline}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Human Guides & Free Tools */}
        <section className="mt-12">
          <h2 className="mb-4 text-[14px] font-medium text-muted">
            Guides &amp; free pre-flight tools
          </h2>
          <ul className="divide-y divide-line rounded-[12px] border border-line bg-canvas px-5 py-1 shadow-[0_1px_2px_rgba(17,17,17,0.04)] sm:px-6">
            {HUMAN_RESOURCES.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group block py-[18px] transition sm:py-5"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[16px] font-medium text-ink group-hover:text-accent">
                      {item.title}
                    </span>
                    <span className="shrink-0 font-mono text-[12.5px] text-muted group-hover:text-ink">
                      &rarr;
                    </span>
                  </div>
                  <p className="mt-1 text-[14.5px] leading-[1.6] text-muted">
                    {item.description}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-16 text-center">
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
            Preparing your extension with ChatGPT, Claude, or Gemini?
          </h2>
          <p className="mx-auto mt-2.5 max-w-[460px] text-[15px] leading-[1.6] text-muted">
            Point your AI assistant to our CPA-reviewed AI Hub so it validates
            every IRS rule before you submit.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/form-7004-checker"
              className="inline-flex w-full items-center justify-center rounded-[10px] bg-accent px-5 py-2.5 text-[14px] font-medium text-canvas transition hover:bg-accent/90 sm:w-auto"
            >
              Check Your Form 7004 Free
            </Link>
            <Link
              href="/information-hub/extensions"
              className="inline-flex w-full items-center justify-center rounded-[10px] border border-line bg-canvas px-5 py-2.5 text-[14px] font-medium text-ink transition hover:bg-surface sm:w-auto"
            >
              Open Information Hub &mdash; Extensions
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
