import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HeroTransmissionBox } from "@/components/HeroTransmissionBox";
import { HeroRotatingHeadline } from "@/components/HeroRotatingHeadline";
import { ScrollRevealProducts } from "@/components/ScrollRevealProducts";
import { CompatibleAiShowcase } from "@/components/CompatibleAiShowcase";
import { PriceComparisonSection } from "@/components/PriceComparisonSection";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-canvas text-ink">
      <SiteHeader animateEntrance />

      <main className="flex-1">
        {/* 1. Above-the-Fold Hero: Open Widescreen Proportions */}
        <section className="relative flex min-h-[calc(100svh-60px)] flex-col items-center justify-center overflow-hidden px-4 pb-10 pt-6 sm:min-h-[calc(100svh-72px)] sm:px-6 sm:pb-14 sm:pt-10">
          <div
            aria-hidden="true"
            className="th-hero-backdrop pointer-events-none absolute inset-0"
          />
          <div
            aria-hidden="true"
            className="th-hero-aura pointer-events-none absolute inset-0"
          />

          <div className="relative z-10 mx-auto flex w-full max-w-[1120px] flex-col items-center justify-center">
            <HeroTransmissionBox>
              <HeroRotatingHeadline />
            </HeroTransmissionBox>

            <figure
              className="th-arrive-up mt-6 flex max-w-[660px] flex-col items-center text-center sm:mt-10"
              style={{ animationDelay: "480ms" }}
            >
              <blockquote className="font-serif text-[17px] italic leading-[1.5] text-ink/90 sm:text-[21px] sm:leading-[1.55]">
                &ldquo;Your AI Assistant can draft a tax form in
                seconds&mdash;it just can&apos;t file it. TaxHoss is built to
                validate and transmit it to the IRS.&rdquo;
              </blockquote>
              <figcaption className="mt-3 flex items-center gap-2.5 text-[13.5px] sm:mt-3.5 sm:text-[14px]">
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
              className="th-arrive-up mt-8 flex w-full max-w-[340px] justify-center sm:mt-10 sm:w-auto sm:max-w-none"
              style={{ animationDelay: "560ms" }}
            >
              <a
                href="#file-now"
                className="group relative inline-flex min-h-[56px] w-full items-center justify-center gap-3 overflow-hidden rounded-[14px] bg-accent px-11 py-4 text-[18px] font-semibold text-card shadow-[0_6px_20px_-4px_rgba(31,107,78,0.42)] transition-all duration-200 hover:-translate-y-[1.5px] hover:bg-accent/90 hover:shadow-[0_8px_24px_-4px_rgba(31,107,78,0.48)] active:translate-y-0 active:scale-[0.98] sm:w-auto"
              >
                <span
                  aria-hidden="true"
                  className="th-cta-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                />
                <span className="relative">File Now</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="th-arrow-nudge relative h-[18px] w-[18px]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8 3V13M4.5 9.5L8 13L11.5 9.5" />
                </svg>
              </a>
            </div>
          </div>

          {/* 3 Hero Trust & Speed Pillars — Pulled Closer Beneath File Now */}
          <div
            className="th-arrive-up relative z-10 mx-auto mt-8 grid w-full max-w-[1120px] grid-cols-3 gap-3 border-t border-line/70 pt-6 sm:mt-10 sm:gap-12 sm:pt-7"
            style={{ animationDelay: "640ms" }}
          >
            {/* 1. IRS MeF ATS Approval (Pending) */}
            <div className="flex flex-col items-center text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-line bg-amber-bg text-amber-ink sm:h-12 sm:w-12">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4 sm:h-5 sm:w-5"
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
              <p className="mt-2.5 text-[12px] font-semibold leading-snug text-ink sm:mt-3.5 sm:text-[15.5px]">
                IRS MeF ATS Approval
              </p>
              <span className="mt-1 inline-flex items-center rounded-full border border-amber-line bg-amber-bg px-2 py-0.5 text-[10px] font-medium text-amber-ink sm:mt-1.5 sm:px-2.5 sm:text-[11.5px]">
                Pending
                <span className="hidden sm:inline">&nbsp;Certification</span>
              </span>
            </div>

            {/* 2. Animated Hourglass — File in Under One Minute */}
            <div className="flex flex-col items-center text-center">
              <div className="relative flex h-10 w-10 items-center justify-center sm:h-12 sm:w-12">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 48 48"
                  className="h-10 w-10 sm:h-12 sm:w-12"
                  fill="none"
                >
                  <g className="th-hg-body">
                    <line
                      x1="13"
                      y1="8.5"
                      x2="35"
                      y2="8.5"
                      stroke="#141413"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    <line
                      x1="13"
                      y1="39.5"
                      x2="35"
                      y2="39.5"
                      stroke="#141413"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M16 9.5v4.5c0 4.5 5 7.5 8 10 3-2.5 8-5.5 8-10V9.5"
                      fill="#FFFFFF"
                      stroke="#141413"
                      strokeWidth="1.9"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M16 38.5V34c0-4.5 5-7.5 8-10 3 2.5 8 5.5 8 10v4.5"
                      fill="#FFFFFF"
                      stroke="#141413"
                      strokeWidth="1.9"
                      strokeLinejoin="round"
                    />
                    <polygon
                      points="18.2,13.5 29.8,13.5 24,22.2"
                      fill="#1F6B4E"
                      className="th-hg-top"
                    />
                    <line
                      x1="24"
                      y1="24"
                      x2="24"
                      y2="36.5"
                      stroke="#1F6B4E"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      className="th-hg-stream"
                    />
                    <path
                      d="M18 37.2 Q24 29.2 30 37.2 Z"
                      fill="#1F6B4E"
                      className="th-hg-bot"
                    />
                  </g>
                </svg>
              </div>
              <p className="mt-2.5 text-[12px] font-semibold leading-snug text-ink sm:mt-3.5 sm:text-[15.5px]">
                File in Under One Minute
              </p>
            </div>

            {/* 3. Animated Sealed Tax Envelope — IRS-Grade Data Security */}
            <div className="flex flex-col items-center text-center">
              <div className="relative flex h-10 w-10 items-center justify-center sm:h-12 sm:w-12">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 48 48"
                  className="h-10 w-10 sm:h-12 sm:w-12"
                  fill="none"
                >
                  {/* Open back flap (folds down to horizon) */}
                  <path
                    d="M8.6 17.5 L24 9.5 L39.4 17.5 Z"
                    fill="#F3F2EE"
                    stroke="#141413"
                    strokeWidth="1.9"
                    strokeLinejoin="round"
                    className="th-env-flap-back"
                  />

                  {/* Envelope interior back wall */}
                  <rect
                    x="8"
                    y="17.5"
                    width="32"
                    height="21"
                    rx="2.5"
                    fill="#F3F2EE"
                    stroke="#141413"
                    strokeWidth="1.9"
                  />

                  {/* Tax return slip sliding inside */}
                  <g className="th-env-doc">
                    <rect
                      x="14"
                      y="10.5"
                      width="20"
                      height="15"
                      rx="1.5"
                      fill="#FFFFFF"
                      stroke="#141413"
                      strokeWidth="1.6"
                    />
                    <line
                      x1="18"
                      y1="14.5"
                      x2="30"
                      y2="14.5"
                      stroke="#1F6B4E"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <line
                      x1="18"
                      y1="18"
                      x2="26.5"
                      y2="18"
                      stroke="#65645F"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Envelope front pocket (covers tucked slip) */}
                  <path
                    d="M8 18.5 L24 29 L40 18.5 L40 36 A2.5 2.5 0 0 1 37.5 38.5 L10.5 38.5 A2.5 2.5 0 0 1 8 36 Z"
                    fill="#FFFFFF"
                    stroke="#141413"
                    strokeWidth="1.9"
                    strokeLinejoin="round"
                  />

                  {/* Closing front flap */}
                  <path
                    d="M8.6 17.5 L24 29 L39.4 17.5 Z"
                    fill="#FFFFFF"
                    stroke="#141413"
                    strokeWidth="1.9"
                    strokeLinejoin="round"
                    className="th-env-flap-front"
                  />

                  {/* Subtle emerald pulse ring on seal stamp */}
                  <circle
                    cx="24"
                    cy="28.5"
                    r="6.5"
                    stroke="#1F6B4E"
                    strokeWidth="1.4"
                    className="th-env-ring"
                  />

                  {/* Forest-emerald security wax seal + checkmark */}
                  <g className="th-env-seal">
                    <circle
                      cx="24"
                      cy="28.5"
                      r="6.5"
                      fill="#1F6B4E"
                      stroke="#FFFFFF"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M21.2 28.6 L23.1 30.5 L27 26.5"
                      stroke="#FFFFFF"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                </svg>
              </div>
              <p className="mt-2.5 text-[12px] font-semibold leading-snug text-ink sm:mt-3.5 sm:text-[15.5px]">
                IRS-Grade Data Security
              </p>
              <Link
                href="/mef-security-and-privacy"
                className="mt-1 inline-flex items-center gap-1 rounded-full border border-accent/25 bg-accent/[0.08] px-2 py-0.5 text-[10px] font-medium text-accent transition hover:border-accent/45 hover:bg-accent/[0.14] sm:mt-1.5 sm:px-2.5 sm:text-[11.5px]"
              >
                <span>
                  <span className="hidden sm:inline">Data&nbsp;</span>Security
                  Policy
                </span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Page 2: Scroll-Reveal Promises + Simple Form 7004 / 4868 Product Table */}
        <ScrollRevealProducts />

        {/* Page 3: Animated Compatible AI Assistants Showcase */}
        <CompatibleAiShowcase />

        {/* Page 4: Minimalist Price Comparison */}
        <PriceComparisonSection />
      </main>

      <SiteFooter />
    </div>
  );
}
