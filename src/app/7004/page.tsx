import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Form7004IngestFlow } from "@/components/Form7004IngestFlow";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Transmit IRS Form 7004 — Upload PDF or JSON from Any AI",
  description:
    "AI prepares. TaxHoss transmits. Upload a completed IRS Form 7004 PDF or JSON file from ChatGPT, Claude, or Gemini—validate locally in your browser, then review and authorize on a 30-minute hosted link.",
  alternates: {
    canonical: "/7004",
  },
  openGraph: {
    title: "Transmit IRS Form 7004 — Upload PDF or JSON from Any AI",
    description:
      "Ingest a completed Form 7004 PDF or JSON from any AI assistant, run IRS MeF pre-flight validation locally, and preview the hosted IRC §7216 review & authorization flow.",
    url: `${SITE_CONFIG.url}/7004`,
  },
};

export default function Form7004IngestPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[780px] flex-1 px-6 pt-12 sm:pt-16">
        <header className="border-b border-line pb-7 text-center">
          <div className="inline-flex rounded-full border border-line bg-surface p-1 text-[13px] font-medium">
            <span className="rounded-full bg-accent px-4 py-1.5 text-card shadow-2xs">
              Form 7004 ({SITE_CONFIG.priceDisplay})
            </span>
            <Link
              href="/4868"
              className="rounded-full px-4 py-1.5 text-muted transition hover:text-ink"
            >
              Form 4868 ($5)
            </Link>
          </div>

          <h1 className="mt-5 font-serif text-[clamp(32px,4.5vw,44px)] font-medium leading-[1.08] tracking-[-0.025em] text-ink">
            IRS Form 7004 &mdash; {SITE_CONFIG.priceDisplay} Flat
          </h1>
          <p className="mx-auto mt-2.5 max-w-[600px] text-[15px] leading-[1.6] text-muted">
            S-Corps, C-Corps, Partnerships &amp; Multi-Member LLCs. Upload a
            completed PDF or JSON from ChatGPT, Claude, or Gemini without
            re-typing, or self-prep in under 5 minutes.
          </p>

          <div className="mt-5 rounded-[10px] border border-line bg-surface px-4 py-3 text-left text-[12.5px] leading-[1.55] text-muted">
            <strong className="font-medium text-ink">
              Pre-Launch Sandbox Mode (IRS Pub. 3112):
            </strong>{" "}
            TaxHoss.com is pending IRS MeF certification and is not yet an
            Authorized IRS e-file Provider. You can test the complete PDF/JSON
            ingestion, hosted review, and IRC &sect;7216 authorization flow
            today with <strong className="font-medium text-ink">$0 charged</strong>{" "}
            and zero live IRS transmission.
          </div>
        </header>

        <div className="mt-8">
          <Form7004IngestFlow />
        </div>

        <section className="mt-12 border-t border-line pt-7 text-[13.5px] leading-[1.65] text-muted">
          <h2 className="text-[14px] font-semibold text-ink">
            How TaxHoss isolates AI intake from IRS transmission
          </h2>
          <p className="mt-2">
            PDF and JSON parsing runs client-side in your browser. When you
            proceed to Step 2, TaxHoss creates an AES-256-GCM encrypted
            30-minute review link (<code className="font-mono text-[12.5px] text-ink">/7004/&lt;token&gt;</code>)
            where visual verification, explicit IRC &sect;7216 consent, and
            (post-certification) {SITE_CONFIG.priceDisplay} flat payment occur
            strictly outside AI chat. Read our{" "}
            <Link
              href="/mef-security-and-privacy"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              Security &amp; MeF Compliance Architecture
            </Link>{" "}
            or integrate programmatically via{" "}
            <Link
              href="/form-7004-api"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              REST / Streamable HTTP MCP
            </Link>
            .
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
