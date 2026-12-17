import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Form7004IngestFlow } from "@/components/Form7004IngestFlow";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Form 7004 Hoss Machine — E-File IRS Form 7004 for $9 Flat",
  description:
    "AI prepares. TaxHoss validates & transmits. Drop your completed IRS Form 7004 PDF or quick self-prep online—instant pre-flight Name Control & EIN validation, IRC §7216 consent, and $9 flat transmission.",
  alternates: {
    canonical: "/7004",
  },
  openGraph: {
    title: "Form 7004 Hoss Machine — E-File IRS Form 7004 for $9 Flat",
    description:
      "Upload a completed Form 7004 PDF or self-prep online. Instant IRS MeF pre-flight validation, Name Control verification, and hosted IRC §7216 review.",
    url: `${SITE_CONFIG.url}/7004`,
  },
};

export default function Form7004IngestPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[680px] flex-1 px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        {/* Top Segmented Form Switcher (matches mockup) */}
        <div className="flex justify-center">
          <div className="inline-flex rounded-full border border-line bg-surface p-1 text-[13px] font-medium shadow-[0_1px_2px_rgba(20,20,19,0.03)]">
            <span className="rounded-full bg-accent px-4 py-1.5 text-card shadow-[0_1px_2px_rgba(31,107,78,0.18)]">
              Form 7004 ({SITE_CONFIG.priceDisplay})
            </span>
            <Link
              href="/4868"
              className="rounded-full px-4 py-1.5 text-muted transition hover:text-ink"
            >
              Form 4868 ($5)
            </Link>
          </div>
        </div>

        {/* Centered Form 7004 Hoss Machine Card */}
        <div className="mt-7">
          <Form7004IngestFlow />
        </div>

        {/* Compact IRS Pub. 3112 Pre-Launch Sandbox Notice */}
        <div className="mt-6 rounded-[12px] border border-line bg-surface/80 px-4 py-3 text-center text-[12px] leading-[1.6] text-muted">
          <strong className="font-medium text-ink">
            Pre-Launch Sandbox Mode (IRS Pub. 3112):
          </strong>{" "}
          TaxHoss.com is pending IRS MeF certification and is not yet an
          Authorized IRS e-file Provider. Test the complete PDF/JSON intake,
          pre-flight validation, and hosted IRC &sect;7216 review flow today
          with <strong className="font-medium text-ink">$0 charged</strong> and
          zero live IRS transmission.{" "}
          <Link
            href="/mef-security-and-privacy"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            Security &amp; Compliance
          </Link>{" "}
          &middot;{" "}
          <Link
            href="/form-7004-api"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            API / MCP
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
