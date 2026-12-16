import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import type { FaqItem } from "@/components/FaqSection";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Can TurboTax File Form 7004 Alone? Cheapest Alternatives",
  description:
    "TurboTax Easy Extension covers personal Form 4868—not standalone business Form 7004. Compare TurboTax Business ($100+) vs. TaxHoss ($9 flat, no account).",
  alternates: {
    canonical: "/turbotax-form-7004-standalone",
  },
  openGraph: {
    title: "Can TurboTax File Form 7004 Alone? Cheapest Alternatives | TaxHoss",
    description:
      "Does TurboTax let you e-file IRS Form 7004 by itself? Compare TurboTax Business software vs. standalone Form 7004 e-file providers starting at $9 flat.",
    url: `${SITE_CONFIG.url}/turbotax-form-7004-standalone`,
  },
};

const COMPARISON_ROWS = [
  {
    provider: "TaxHoss",
    price: "$9.00 flat",
    account: "No",
    uploadPdf: "Yes",
    aiMcp: "Yes (MCP + Deep-Link + JSON)",
    nameControl: "Yes (Pub. 4163)",
    stateBulk: "Federal 1065, 1120-S, 1120 (V1: $0 balance due)",
    bestFor: "Solo LLCs/S-Corps/C-Corps, AI-prepared forms, & completed PDFs",
    highlight: true,
  },
  {
    provider: "EZExtension",
    price: "$9.99",
    account: "Yes",
    uploadPdf: "No (web wizard)",
    aiMcp: "No",
    nameControl: "Standard check",
    stateBulk: "Federal focus",
    bestFor: "Budget filers using a guided web form",
  },
  {
    provider: "ExpressExtension",
    price: "$19.95 (tiered discounts for 11+)",
    account: "Yes",
    uploadPdf: "No (wizard / CSV)",
    aiMcp: "No",
    nameControl: "Standard check + free retransmit",
    stateBulk: "Yes (state + bulk)",
    bestFor: "Firms needing state extensions or bulk CSV filing",
  },
  {
    provider: "TaxBandits",
    price: "$19.95 (tiered discounts for 11+)",
    account: "Yes",
    uploadPdf: "No (wizard / CSV)",
    aiMcp: "Enterprise API only",
    nameControl: "Standard check + free retransmit",
    stateBulk: "Yes (state + 1099/W-2 suite)",
    bestFor: "High-volume tax pros managing full payroll/1099 suites",
  },
  {
    provider: "FileLater",
    price: "~$34.95 (shown at checkout)",
    account: "Yes",
    uploadPdf: "No (guided wizard)",
    aiMcp: "No",
    nameControl: "Standard check",
    stateBulk: "Federal focus",
    bestFor: "Filers wanting step-by-step hand-holding",
  },
  {
    provider: "Paper Mail (IRS)",
    price: "$0 (+~$5–$6 Certified Mail)",
    account: "No",
    uploadPdf: "Print & mail PDF",
    aiMcp: "N/A",
    nameControl: "None (manual)",
    stateBulk: "Manual per state",
    bestFor: "Early filers who don't need instant IRS MeF confirmation",
  },
];

const FAQS: FaqItem[] = [
  {
    question: "Does TurboTax let me e-file IRS Form 7004 by itself?",
    answer:
      "No—TurboTax's free Easy Extension web tool only files Form 4868 for personal Form 1040 returns (including Schedule C sole proprietors and default domestic Single-Member LLCs). To file a business Form 7004 (Form 1065, 1120-S, or 1120) through TurboTax, you generally must purchase and install TurboTax Business desktop software ($100+), rather than paying a small standalone filing fee.",
  },
  {
    question: "What is the cheapest standalone alternative to TurboTax for Form 7004?",
    answer:
      "TaxHoss is built to be the lowest-cost standalone Form 7004 option at $9 flat per filing (with no account, no subscription, and zero re-typing via PDF/JSON/AI upload; currently in pre-launch pending IRS MeF certification). Among existing web-only portals, published standalone prices start at $9.95 (GrantExtension), $9.99 (EZExtension), $19.95 (TaxBandits / ExpressExtension), and $39.95 (FileLater).",
  },
  {
    question: "Wait—does my Single-Member LLC need Form 7004 or Form 4868?",
    answer:
      "A default domestic Single-Member LLC is a disregarded entity reported on Schedule C of Form 1040, so it uses Form 4868 (due April 15)—not Form 7004. Multi-Member LLCs (Form 1065, Code 09), S-Corporations (Form 1120-S, Code 25), and C-Corporations (Form 1120, Code 12) require Form 7004.",
  },
];

export default function TurboTaxForm7004StandalonePage() {
  return (
    <ReferenceLayout
      currentPath="/turbotax-form-7004-standalone"
      eyebrow="Standalone Alternative"
      title="Does TurboTax Let You File Form 7004 Alone? (2027 Alternatives)"
      summary="TurboTax Easy Extension only covers personal Form 4868—not business Form 7004 for partnerships, S-Corps, or C-Corps. Compare TurboTax Business against standalone Form 7004 e-file alternatives starting at $9 flat."
      lastUpdated="2026-12-15"
      datePublished="2026-12-15"
      parentBreadcrumb={{
        label: "Information Hub — Extensions",
        href: "/information-hub/extensions",
      }}
      takeaway="Skip buying a $100+ business tax suite just to file an extension—use a standalone Form 7004 transmitter (or verify first whether your SMLLC actually needs Form 4868)."
      wide
      faqs={FAQS}
    >
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Standalone Form 7004 E-File Alternatives Compared (2027)
        </h2>
        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full min-w-[960px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-3.5 py-3">Provider</th>
                <th className="px-3.5 py-3">Price (1 Form)</th>
                <th className="px-3.5 py-3">Account Required?</th>
                <th className="px-3.5 py-3">Upload Completed PDF?</th>
                <th className="px-3.5 py-3">AI / MCP / Deep-Link Handoff?</th>
                <th className="px-3.5 py-3">Auto IRS Name Control Check?</th>
                <th className="px-3.5 py-3">State Extensions / Bulk CPA Tools?</th>
                <th className="px-3.5 py-3">Best For</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {COMPARISON_ROWS.map((row) => (
                <tr
                  key={row.provider}
                  className={
                    row.highlight ? "align-top bg-accent/[0.04]" : "align-top"
                  }
                >
                  <td className="whitespace-nowrap px-3.5 py-3.5 font-semibold text-ink">
                    {row.provider}
                  </td>
                  <td
                    className={`px-3.5 py-3.5 font-mono text-[12.5px] ${
                      row.highlight
                        ? "font-semibold text-accent"
                        : "text-ink/85"
                    }`}
                  >
                    {row.price}
                  </td>
                  <td
                    className={`px-3.5 py-3.5 ${
                      row.highlight ? "font-semibold text-ink" : "text-muted"
                    }`}
                  >
                    {row.account}
                  </td>
                  <td
                    className={`px-3.5 py-3.5 ${
                      row.highlight ? "font-semibold text-accent" : "text-muted"
                    }`}
                  >
                    {row.uploadPdf}
                  </td>
                  <td
                    className={`px-3.5 py-3.5 ${
                      row.highlight ? "font-medium text-ink" : "text-muted"
                    }`}
                  >
                    {row.aiMcp}
                  </td>
                  <td
                    className={`px-3.5 py-3.5 ${
                      row.highlight ? "font-medium text-ink" : "text-muted"
                    }`}
                  >
                    {row.nameControl}
                  </td>
                  <td className="px-3.5 py-3.5 text-muted">{row.stateBulk}</td>
                  <td className="px-3.5 py-3.5 text-muted">{row.bestFor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[12.5px] text-muted">
          Note: TaxHoss is currently in Pre-Launch / Early Access pending IRS
          MeF ATS certification (not yet an Authorized IRS e-file Provider).
          Competitor prices reflect published standalone retail rates and are
          subject to provider changes.
        </p>
      </section>

      <section className="rounded-[12px] border border-line bg-surface/65 p-5 text-[14px]">
        <h3 className="font-semibold text-ink">Related Comparisons &amp; Tools</h3>
        <ul className="mt-2.5 space-y-1.5 text-muted">
          <li>
            &bull;{" "}
            <Link
              href="/form-7004-cost-comparison"
              className="font-medium text-accent hover:underline"
            >
              Complete 2027 Form 7004 &amp; Form 4868 Cost Comparison &rarr;
            </Link>
          </li>
          <li>
            &bull;{" "}
            <Link
              href="/form-7004-vs-4868"
              className="font-medium text-accent hover:underline"
            >
              Form 7004 vs. Form 4868 Decision Guide &rarr;
            </Link>
          </li>
          <li>
            &bull;{" "}
            <Link
              href="/form-7004-checker"
              className="font-medium text-accent hover:underline"
            >
              Free Pre-Flight Form 7004 Checker &rarr;
            </Link>
          </li>
        </ul>
      </section>
    </ReferenceLayout>
  );
}
