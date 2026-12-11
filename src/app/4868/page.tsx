import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Form4868IngestFlow } from "@/components/Form4868IngestFlow";
import { SITE_CONFIG } from "@/lib/config";
import { FORM_4868_PRICE_DISPLAY } from "@/lib/form4868";

export const metadata: Metadata = {
  title: "Transmit IRS Form 4868 ($5 Flat) — Upload PDF or JSON from Any AI",
  description:
    "Upload a completed IRS Form 4868 PDF or JSON for individual Form 1040 or Single-Member LLC Schedule C extensions ($5 flat at launch). SSNs are never collected in AI chat—isolated strictly to the hosted TLS review page.",
  alternates: {
    canonical: "/4868",
  },
  openGraph: {
    title: "Transmit IRS Form 4868 ($5 Flat) — TaxHoss.com",
    description:
      "AI prepares. TaxHoss transmits. Form 4868 individual & Single-Member LLC extension ingestion with hosted TLS SSN isolation.",
    url: `${SITE_CONFIG.url}/4868`,
  },
};

export default function Form4868IngestPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[780px] flex-1 px-6 pt-12 sm:pt-16">
        <header className="border-b border-line pb-7">
          <p className="font-mono text-[12px] text-accent">
            AI Prepares &middot; TaxHoss Transmits &middot; Form 4868 ({FORM_4868_PRICE_DISPLAY} Flat at Launch)
          </p>
          <h1 className="mt-2.5 text-[clamp(30px,4.5vw,42px)] font-semibold leading-[1.08] tracking-[-0.035em] text-ink">
            Upload Form 4868 PDF or JSON
          </h1>
          <p className="mt-3 text-[15.5px] leading-[1.6] text-muted">
            Individual Form 1040 and Single-Member LLC (Schedule C) 6-month
            automatic tax extensions (April 15 &rarr; October 15). Import your
            AI-prepared Form 4868 without ever pasting your SSN into chat—enter
            your SSN strictly on our encrypted hosted review page.
          </p>

          <div className="mt-4 rounded-[10px] border border-line bg-surface px-4 py-3 text-[12.5px] leading-[1.55] text-muted">
            <strong className="font-medium text-ink">
              Pre-Launch Sandbox Mode (IRS Pub. 3112):
            </strong>{" "}
            TaxHoss.com launches with Form 7004 first ($9 flat) and Form 4868
            next ({FORM_4868_PRICE_DISPLAY} flat), pending IRS MeF
            certification. Test the complete Form 4868 flow today with{" "}
            <strong className="font-medium text-ink">$0 charged</strong> and
            zero live IRS transmission. Need a Partnership, S-Corp, or C-Corp
            extension? Use{" "}
            <Link
              href="/7004"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              Form 7004 (/7004)
            </Link>
            .
          </div>
        </header>

        <div className="mt-8">
          <Form4868IngestFlow />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
