import type { Metadata } from "next";
import Link from "next/link";
import { InteractiveTaxChat } from "@/components/InteractiveTaxChat";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { FaqSection } from "@/components/FaqSection";
import { FAQ_ITEMS, REFERENCE_GUIDES, SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SiteHeader />

      <main>
        {/* Focused Single-Column Hero + Interactive Chat */}
        <section className="mx-auto max-w-[1080px] px-6 pb-10 pt-16 text-center sm:pb-14 sm:pt-24">
          <h1 className="mx-auto max-w-[720px] text-balance text-[clamp(36px,6vw,64px)] font-semibold leading-[1.04] tracking-[-0.045em] text-ink">
            File Form 7004 from your AI chat.
          </h1>

          <p className="mx-auto mt-5 max-w-[520px] text-[17px] text-muted">
            <strong className="font-medium text-ink">
              {SITE_CONFIG.priceDisplay} flat
            </strong>{" "}
            for Form 1065, 1120-S, and 1120. No account. No API keys.
          </p>

          <InteractiveTaxChat />
        </section>

        {/* Quiet 3-Row Comparison Table */}
        <section id="pricing" className="mx-auto mt-28 max-w-[680px] px-6">
          <h2 className="text-[13px] font-medium text-muted">
            How it compares
          </h2>

          <table className="mt-4 w-full border-collapse text-[15px]">
            <thead>
              <tr className="border-b border-line text-[13px] font-normal text-muted">
                <th className="py-4 text-left font-normal">Provider</th>
                <th className="py-4 text-right font-normal">Price per 7004</th>
                <th className="py-4 text-right font-normal">Account</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr className="font-medium text-ink">
                <td className="py-4 text-left">TaxHoss</td>
                <td className="py-4 text-right font-mono text-[14px] text-accent">
                  {SITE_CONFIG.priceDisplay} flat
                </td>
                <td className="py-4 text-right">Not required</td>
              </tr>
              <tr>
                <td className="py-4 text-left text-ink">TaxBandits</td>
                <td className="py-4 text-right font-mono text-[14px] text-muted">
                  $19.95
                </td>
                <td className="py-4 text-right text-muted">Required</td>
              </tr>
              <tr>
                <td className="py-4 text-left text-ink">ExpressExtension</td>
                <td className="py-4 text-right font-mono text-[14px] text-muted">
                  $19.95
                </td>
                <td className="py-4 text-right text-muted">Required</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* Form 7004 & 4868 Reference Guides */}
        <section id="guides" className="mx-auto mt-24 max-w-[680px] px-6">
          <h2 className="text-[13px] font-medium text-muted">
            Form 7004 &amp; LLC extension reference
          </h2>

          <ul className="mt-4 divide-y divide-line border-t border-line">
            {REFERENCE_GUIDES.map((guide) => (
              <li key={guide.href}>
                <Link
                  href={guide.href}
                  className="group block py-4 transition"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[15px] font-medium text-ink group-hover:text-accent">
                      {guide.title}
                    </span>
                    <span className="shrink-0 font-mono text-[12.5px] text-muted group-hover:text-ink">
                      &rarr;
                    </span>
                  </div>
                  <p className="mt-1 text-[14px] leading-[1.55] text-muted">
                    {guide.description}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Visible FAQs + Matching FAQPage JSON-LD */}
        <FaqSection
          items={FAQ_ITEMS}
          className="mx-auto mt-24 max-w-[680px] px-6"
        />
      </main>

      <SiteFooter />
    </div>
  );
}
