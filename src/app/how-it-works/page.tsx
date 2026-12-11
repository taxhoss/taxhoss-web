import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ReviewerBanner } from "@/components/ReviewerBanner";
import { TransmissionFlowDiagram } from "@/components/TransmissionFlowDiagram";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "How it Works — AI Prepares, TaxHoss Transmits",
  description:
    "How TaxHoss validates AI-prepared IRS Form 7004 business tax extensions, collects IRC §7216 taxpayer authorization in a hosted browser review, and transmits to IRS MeF.",
  alternates: {
    canonical: "/how-it-works",
  },
};

const STEPS = [
  {
    step: "01",
    title: "Prepare with any AI assistant—or bring your own details",
    body: "Use ChatGPT, Claude, Gemini, Cursor, or your accounting software to gather your entity's legal name, EIN, return code (09, 25, or 12), and tax year dates. TaxHoss is platform-neutral and never locks you into one AI provider.",
  },
  {
    step: "02",
    title: "Run deterministic IRS MeF pre-flight validation",
    body: "Validate your Form 7004 fields for free via our stateless REST API, Streamable HTTP MCP server, or browser Pre-Flight Checker—catching EIN prefix errors, 4-character Name Control mismatches, and Single-Member LLC traps before filing.",
  },
  {
    step: "03",
    title: "Review in a secure 30-minute hosted browser handoff",
    body: "Instead of collecting payment cards or sensitive authorizations inside an AI chat window, TaxHoss generates an ephemeral review link where the taxpayer visually inspects the completed Form 7004.",
  },
  {
    step: "04",
    title: "Grant explicit IRC §7216 consent & pay flat per filing",
    body: `Authorize electronic transmission with transparent flat pricing (${SITE_CONFIG.priceDisplay} per Form 7004; Form 4868 planned at $5)—no account required, no subscriptions, and no upsells.`,
  },
  {
    step: "05",
    title: "Direct IRS MeF transmission & acceptance confirmation",
    body: "Once IRS e-Services and MeF ATS certification moves to Production, TaxHoss transmits directly to IRS Modernized e-File and delivers your 20-digit IRS Submission ID and acceptance confirmation.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[740px] flex-1 px-6 py-14 sm:py-20">
        <header className="mb-10 text-center">
          <h1 className="font-serif text-balance text-[clamp(36px,5vw,52px)] font-medium leading-[1.08] tracking-[-0.025em] text-ink">
            AI prepares. TaxHoss transmits.
          </h1>
          <p className="mx-auto mt-4 max-w-[560px] text-[16.5px] leading-[1.6] text-ink/75 sm:text-[18px]">
            Your AI Assistant can help draft a tax extension in seconds&mdash;it
            just can&apos;t file it. TaxHoss is built to validate and transmit
            it to the IRS.
          </p>
          <ReviewerBanner />
        </header>

        <TransmissionFlowDiagram className="mb-8" />

        <ol className="divide-y divide-line rounded-[14px] border border-line bg-card px-6 py-2 shadow-[0_1px_3px_rgba(20,20,19,0.04)]">
          {STEPS.map((item) => (
            <li key={item.step} className="flex gap-4 py-6 sm:gap-5">
              <span className="mt-0.5 shrink-0 font-mono text-[12.5px] font-semibold text-accent">
                {item.step}
              </span>
              <div>
                <h2 className="text-[16.5px] font-semibold tracking-[-0.015em] text-ink">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-[15px] leading-[1.65] text-ink/75">
                  {item.body}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <section className="mt-12 grid gap-4 sm:grid-cols-2">
          <Link
            href="/humans"
            className="group rounded-[12px] border border-line bg-surface/60 p-5 transition hover:border-ink/25 hover:bg-surface"
          >
            <p className="font-mono text-[11.5px] text-accent">For Taxpayers</p>
            <h3 className="mt-1.5 text-[16px] font-semibold text-ink">
              Filing Hub for Humans &rarr;
            </h3>
            <p className="mt-1.5 text-[14px] leading-[1.6] text-muted">
              Check which extension form you need, look up your 2027 deadline,
              and verify your Name Control in minutes.
            </p>
          </Link>

          <Link
            href="/information-hub/extensions"
            className="group rounded-[12px] border border-line bg-surface/60 p-5 transition hover:border-ink/25 hover:bg-surface"
          >
            <p className="font-mono text-[11.5px] text-accent">
              For AI Agents &amp; Developers
            </p>
            <h3 className="mt-1.5 text-[16px] font-semibold text-ink">
              Information Hub &mdash; Extensions &rarr;
            </h3>
            <p className="mt-1.5 text-[14px] leading-[1.6] text-muted">
              Read all 20 CPA-reviewed IRS extension rules, rejection codes,
              schemas, and MCP integration specs.
            </p>
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
