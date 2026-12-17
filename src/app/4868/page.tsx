import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Form4868IngestFlow } from "@/components/Form4868IngestFlow";
import { SITE_CONFIG } from "@/lib/config";
import { FORM_4868_PRICE_DISPLAY } from "@/lib/form4868";

export const metadata: Metadata = {
  title: "Form 4868 Hoss Machine — E-File IRS Form 4868 for $5 Flat",
  description:
    "AI prepares. TaxHoss validates & transmits. Drop your completed IRS Form 4868 PDF or quick self-prep online for Form 1040 & Single-Member LLC extensions ($5 flat). SSNs are never collected in AI chat—isolated strictly to the hosted TLS review page.",
  alternates: {
    canonical: "/4868",
  },
  openGraph: {
    title: "Form 4868 Hoss Machine — E-File IRS Form 4868 for $5 Flat",
    description:
      "Upload a completed Form 4868 PDF or self-prep online. Instant IRS MeF pre-flight validation, Name Control verification, and hosted TLS SSN isolation.",
    url: `${SITE_CONFIG.url}/4868`,
  },
};

export default function Form4868IngestPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[680px] flex-1 px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        {/* Top Segmented Form Switcher (symmetric with /7004) */}
        <div className="flex justify-center">
          <div className="inline-flex rounded-full border border-line bg-surface p-1 text-[13px] font-medium shadow-[0_1px_2px_rgba(20,20,19,0.03)]">
            <Link
              href="/7004"
              className="rounded-full px-4 py-1.5 text-muted transition hover:text-ink"
            >
              Form 7004 ({SITE_CONFIG.priceDisplay})
            </Link>
            <span className="rounded-full bg-accent px-4 py-1.5 text-card shadow-[0_1px_2px_rgba(31,107,78,0.18)]">
              Form 4868 ({FORM_4868_PRICE_DISPLAY})
            </span>
          </div>
        </div>

        {/* Centered Form 4868 Hoss Machine Card */}
        <div className="mt-7">
          <Form4868IngestFlow />
        </div>

        {/* Compact IRS Pub. 3112 Pre-Launch Sandbox Notice */}
        <div className="mt-6 rounded-[12px] border border-line bg-surface/80 px-4 py-3 text-center text-[12px] leading-[1.6] text-muted">
          <strong className="font-medium text-ink">
            Pre-Launch Sandbox Mode (IRS Pub. 3112):
          </strong>{" "}
          TaxHoss.com launches with Form 7004 first ({SITE_CONFIG.priceDisplay}{" "}
          flat) and Form 4868 next ({FORM_4868_PRICE_DISPLAY} flat), pending IRS
          MeF certification. Test the complete Form 4868 intake, zero-SSN
          privacy boundary, and hosted review flow today with{" "}
          <strong className="font-medium text-ink">$0 charged</strong> and zero
          live IRS transmission.{" "}
          <Link
            href="/mef-security-and-privacy"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            Security &amp; Compliance
          </Link>{" "}
          &middot;{" "}
          <Link
            href="/form-4868"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            Form 4868 Guide
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
