import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HeroTransmissionBox } from "@/components/HeroTransmissionBox";
import { QuickEndpointBar } from "@/components/QuickEndpointBar";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

const HERO_WORDS = ["Tax", "Transmission", "Hub", "for", "AI", "Agents"];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader animateEntrance />

      <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-10">
        <div
          aria-hidden="true"
          className="th-hero-backdrop pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="th-hero-aura pointer-events-none absolute inset-0"
        />

        <div className="relative z-10 flex w-full max-w-[880px] flex-col items-center">
          {/* Protocol Eyebrow */}
          <Link
            href="/form-7004-api"
            className="th-arrive-down mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface/85 px-3.5 py-1 font-mono text-[11.5px] text-muted transition-colors hover:border-[#D4D4CC] hover:text-ink"
            style={{ animationDelay: "60ms" }}
          >
            <span className="relative flex h-2 w-2 items-center justify-center">
              <span className="th-status-ping absolute inline-flex h-full w-full rounded-full bg-accent/55" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            <span>
              IRS MeF · <span className="font-medium text-ink">Form 7004 Sandbox Live</span> · REST &amp; MCP
            </span>
          </Link>

          {/* Hero Box with Orbiting Signal Node */}
          <HeroTransmissionBox>
            <h1 className="max-w-[760px] text-center text-balance text-[clamp(34px,5.8vw,64px)] font-semibold leading-[1.06] tracking-[-0.045em] text-ink">
              {HERO_WORDS.map((word, index) => (
                <span key={`${word}-${index}`}>
                  <span
                    className="th-hero-word inline-block"
                    style={{ animationDelay: `${160 + index * 85}ms` }}
                  >
                    <span
                      className="th-hero-word-ink inline-block py-[0.06em]"
                      style={{ animationDelay: `${900 + index * 110}ms` }}
                    >
                      {word}
                    </span>
                  </span>
                  {index < HERO_WORDS.length - 1 ? " " : null}
                </span>
              ))}
            </h1>
          </HeroTransmissionBox>

          {/* Primary & Secondary CTAs */}
          <div
            className="th-arrive-up mt-7 flex flex-wrap items-center justify-center gap-3"
            style={{ animationDelay: "520ms" }}
          >
            <Link
              href="/form-7004-api"
              className="group inline-flex items-center gap-2 rounded-[10px] bg-ink px-5 py-2.5 text-[14px] font-medium text-canvas shadow-[0_1px_2px_rgba(17,17,17,0.1)] transition hover:bg-ink/90"
            >
              <span>Try Sandbox API</span>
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
              <span>MCP &amp; Agent Spec</span>
            </Link>
          </div>

          {/* One-Click Copyable Endpoint Bar */}
          <QuickEndpointBar />

          {/* Quiet Spec & Trust Row */}
          <div
            className="th-arrive-up mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[12px] text-muted"
            style={{ animationDelay: "720ms" }}
          >
            <Link
              href="/forms"
              className="transition-colors hover:text-ink"
            >
              Form 1065 · 1120-S · 1120
            </Link>
            <span aria-hidden="true" className="text-line">
              /
            </span>
            <Link
              href="/form-7004-checker"
              className="transition-colors hover:text-ink"
            >
              Zero-PII Pre-Flight Checker
            </Link>
            <span aria-hidden="true" className="text-line">
              /
            </span>
            <Link
              href="/mef-security-and-privacy"
              className="transition-colors hover:text-ink"
            >
              IRS Pub. 4557 &amp; §7216
            </Link>
            <span aria-hidden="true" className="hidden text-line sm:inline">
              /
            </span>
            <span className="inline-flex items-center gap-2.5 font-mono text-[11.5px]">
              <a href="/openapi.json" className="transition-colors hover:text-ink">
                /openapi.json
              </a>
              <a href="/mcp-spec.json" className="transition-colors hover:text-ink">
                /mcp-spec.json
              </a>
              <a href="/llms.txt" className="transition-colors hover:text-ink">
                /llms.txt
              </a>
            </span>
          </div>
        </div>
      </main>

      <SiteFooter minimal animateEntrance />
    </div>
  );
}
