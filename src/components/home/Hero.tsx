import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/config";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-6 pb-20 pt-16 md:pt-24 lg:grid-cols-[1.1fr_1fr] lg:gap-6 lg:pb-28">
        <div className="flex flex-col items-start">
          <Link
            href="/mef-security-and-privacy"
            className="th-rise th-rise-1 group inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-[13px] text-muted transition-colors hover:border-muted/40 hover:text-ink"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            Early access &middot; Pending IRS MeF certification
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
              &rarr;
            </span>
          </Link>

          <h1 className="th-rise th-rise-2 th-display-gradient mt-8 text-balance font-serif text-[clamp(48px,8vw,88px)] leading-[0.98] tracking-[-0.02em]">
            Tax transmission for AI agents
          </h1>

          <p className="th-rise th-rise-3 mt-6 max-w-[480px] text-pretty text-[18px] leading-relaxed text-muted">
            The IRS e-file layer for ChatGPT, Claude, and Cursor. Your agent
            validates and transmits Form 7004 extensions for{" "}
            <span className="text-ink">{SITE_CONFIG.priceDisplay} flat</span>{" "}
            &mdash; no account, no API keys.
          </p>

          <div className="th-rise th-rise-4 mt-10 flex flex-wrap items-center gap-3">
            <Link
              href="/#waitlist"
              className="inline-flex h-11 items-center rounded-full bg-ink px-6 text-[15px] font-medium text-canvas transition-opacity hover:opacity-90"
            >
              Get early access
            </Link>
            <Link
              href="/chatbot-form-7004-4868"
              className="inline-flex h-11 items-center rounded-full border border-line px-6 text-[15px] font-medium text-ink transition-colors hover:border-muted/50 hover:bg-surface"
            >
              Documentation
            </Link>
          </div>
        </div>

        <div className="th-rise th-rise-3 relative mx-auto w-full max-w-[560px]">
          <Image
            src="/images/hero-cube.png"
            alt="A floating black glass cube made of smaller ledger-etched blocks"
            width={1152}
            height={864}
            priority
            className="h-auto w-full"
          />
        </div>
      </div>
    </section>
  );
}
