import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import type { FaqItem } from "@/components/FaqSection";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "E-File Form 7004 for Multiple LLCs ($9 Each, No $20 Fee)",
  description:
    "How to file IRS Form 7004 across multiple LLCs, holding companies, or S-Corps at $9 flat per entity instead of $19.95–$39.95 each, with API & MCP batch validation.",
  alternates: {
    canonical: "/multi-llc-form-7004-extension",
  },
  openGraph: {
    title: "E-File Form 7004 for Multiple LLCs ($9 Each) | TaxHoss",
    description:
      "Compare multi-LLC Form 7004 filing costs (2 to 50 entities) at $9 flat vs. $19.95–$39.95 portals, plus entity-routing rules and batch pre-flight validation.",
    url: `${SITE_CONFIG.url}/multi-llc-form-7004-extension`,
  },
};

const SAVINGS_ROWS = [
  {
    entities: "2 LLCs",
    taxhoss: "$18",
    at1995: "$39.90",
    at3995: "$79.90",
    savings: "$21.90 – $61.90",
  },
  {
    entities: "5 LLCs",
    taxhoss: "$45",
    at1995: "$99.75",
    at3995: "$199.75",
    savings: "$54.75 – $154.75",
  },
  {
    entities: "10 LLCs",
    taxhoss: "$90",
    at1995: "$199.50",
    at3995: "$399.50",
    savings: "$109.50 – $309.50",
  },
  {
    entities: "25 LLCs",
    taxhoss: "$225",
    at1995: "$498.75",
    at3995: "$998.75",
    savings: "$273.75 – $773.75",
  },
  {
    entities: "50 LLCs",
    taxhoss: "$450",
    at1995: "$997.50",
    at3995: "$1,997.50",
    savings: "$547.50 – $1,547.50",
  },
];

const FAQS: FaqItem[] = [
  {
    question: "Can I file one Form 7004 to cover multiple LLCs?",
    answer:
      "No. Unless the entities are corporations filing a consolidated Form 1120 return under a common parent (checked on Part II, Line 4), each separate partnership (Form 1065), S-Corporation (Form 1120-S), or C-Corporation (Form 1120) with its own EIN must file its own Form 7004.",
  },
  {
    question: "How do I e-file Form 7004 for multiple LLCs without paying $20 each?",
    answer:
      "Instead of paying $19.95–$39.95 per entity on legacy web portals, TaxHoss charges $9 flat per Form 7004 with no subscriptions—cutting multi-LLC extension costs by 55% to 77%. You can pre-validate every entity's EIN, 4-character IRS Name Control, and return code in batch via TaxHoss's free REST API (/api/v1/7004/validate) or MCP server (/api/mcp) before reviewing and approving each filing. TaxHoss is currently in pre-launch pending IRS MeF certification.",
  },
  {
    question: "What if some of my LLCs are Single-Member LLCs (disregarded entities)?",
    answer:
      "Default domestic Single-Member LLCs owned by an individual report on Schedule C of Form 1040—one single Form 4868 covers your personal return and all your default domestic SMLLCs (no separate Form 7004 needed for each disregarded domestic SMLLC). Only multi-member LLCs (Code 09), S-Corps (Code 25), C-Corps (Code 12), or foreign-owned SMLLCs (Code 12 via paper/fax) require Form 7004.",
  },
];

export default function MultiLlcForm7004Page() {
  return (
    <ReferenceLayout
      currentPath="/multi-llc-form-7004-extension"
      eyebrow="Multi-Entity & Holding Companies"
      title="How to E-File Form 7004 for Multiple LLCs Without Paying $20 Each"
      summary="Real estate investors, holding companies, and serial founders often manage 3 to 50+ LLCs. Compare multi-entity Form 7004 pricing ($9 flat vs. $19.95–$39.95), check which LLCs actually need Form 7004, and batch-validate via REST or MCP."
      lastUpdated="2026-12-15"
      datePublished="2026-12-15"
      parentBreadcrumb={{
        label: "Information Hub — Extensions",
        href: "/information-hub/extensions",
      }}
      takeaway="File one Form 7004 per partnership/S-Corp/C-Corp EIN (never for default domestic SMLLCs), and batch-validate all Name Controls before March 15."
      wide
      faqs={FAQS}
    >
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Multi-LLC Form 7004 Cost Comparison (2 to 50 Entities)
        </h2>
        <p className="mt-2.5 text-muted">
          Because each partnership (Form 1065) or S-Corporation (Form 1120-S)
          requires its own Form 7004, per-entity fees compound quickly. At{" "}
          <strong className="font-medium text-ink">
            {SITE_CONFIG.priceDisplay} flat
          </strong>{" "}
          per Form 7004 (pre-launch pending IRS MeF certification), TaxHoss cuts
          multi-entity extension costs by 55%–77%:
        </p>

        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">Entity Count</th>
                <th className="px-4 py-3">TaxHoss ($9 flat)</th>
                <th className="px-4 py-3">At $19.95 / entity</th>
                <th className="px-4 py-3">At $39.95 / entity</th>
                <th className="px-4 py-3">Total Savings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {SAVINGS_ROWS.map((row) => (
                <tr key={row.entities}>
                  <td className="px-4 py-3.5 font-medium text-ink">
                    {row.entities}
                  </td>
                  <td className="px-4 py-3.5 font-mono font-semibold text-accent">
                    {row.taxhoss}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-muted">
                    {row.at1995}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-muted">
                    {row.at3995}
                  </td>
                  <td className="px-4 py-3.5 font-mono font-medium text-ink">
                    {row.savings}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Multi-LLC Routing Checklist (Avoid Over-Filing or Wrong Codes)
        </h2>
        <ul className="mt-3 space-y-2 text-[14.5px] leading-[1.65] text-muted">
          <li>
            &bull;{" "}
            <strong className="font-medium text-ink">
              Default Domestic SMLLCs (Disregarded):
            </strong>{" "}
            Do <strong className="font-medium text-ink">not</strong> file
            separate Form 7004s—one personal Form 4868 covers all domestic
            disregarded LLCs reported on your Form 1040 Schedule C / Schedule E.
          </li>
          <li>
            &bull;{" "}
            <strong className="font-medium text-ink">
              Multi-Member LLCs / Real Estate Partnerships:
            </strong>{" "}
            One Form 7004 with{" "}
            <strong className="font-medium text-ink">Code 09</strong> per EIN by{" "}
            <strong className="font-medium text-ink">March 15</strong> (prevents
            $255–$260/partner/month IRC §6698 penalties).
          </li>
          <li>
            &bull;{" "}
            <strong className="font-medium text-ink">
              S-Corporations (Form 2553):
            </strong>{" "}
            One Form 7004 with{" "}
            <strong className="font-medium text-ink">Code 25</strong> per EIN by{" "}
            <strong className="font-medium text-ink">March 15</strong>.
          </li>
          <li>
            &bull;{" "}
            <strong className="font-medium text-ink">
              AI &amp; Accounting Batch Validation:
            </strong>{" "}
            Validate all entity JSON records programmatically via{" "}
            <Link
              href="/form-7004-api"
              className="font-medium text-accent hover:underline"
            >
              POST /api/v1/7004/validate
            </Link>{" "}
            or our MCP server (<code className="font-mono text-[12.5px]">/api/mcp</code>)
            for free before March 15.
          </li>
        </ul>
      </section>

      <section className="rounded-[12px] border border-line bg-surface/65 p-5 text-[14px]">
        <h3 className="font-semibold text-ink">Related Tools &amp; Guides</h3>
        <ul className="mt-2.5 space-y-1.5 text-muted">
          <li>
            &bull;{" "}
            <Link
              href="/penalty-calculator"
              className="font-medium text-accent hover:underline"
            >
              Calculate Multi-Partner Late-Filing Penalty Savings &rarr;
            </Link>
          </li>
          <li>
            &bull;{" "}
            <Link
              href="/form-7004-api"
              className="font-medium text-accent hover:underline"
            >
              Batch-Validate Form 7004 Payloads via Free REST API &rarr;
            </Link>
          </li>
          <li>
            &bull;{" "}
            <Link
              href="/form-7004-cost-comparison"
              className="font-medium text-accent hover:underline"
            >
              Full 2027 Form 7004 &amp; Form 4868 Cost Comparison &rarr;
            </Link>
          </li>
        </ul>
      </section>
    </ReferenceLayout>
  );
}
