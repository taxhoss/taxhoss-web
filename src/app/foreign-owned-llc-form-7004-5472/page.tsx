import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import type { FaqItem } from "@/components/FaqSection";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Foreign-Owned LLC Form 7004 & 5472 Extension",
  description:
    "Why foreign-owned Single-Member LLCs must file Form 7004 Code 12 by April 15 for Form 5472 + Pro Forma Form 1120 to avoid the $25,000 automatic penalty.",
  alternates: {
    canonical: "/foreign-owned-llc-form-7004-5472",
  },
  openGraph: {
    title: "Foreign-Owned LLC Form 7004 & 5472 Extension | TaxHoss",
    description:
      "Treas. Reg. §1.6038A-1 & §301.7701-2(c)(2)(vi) guide: Form 7004 Code 12 entries, April 15 deadline, $25,000 penalty, and TaxHoss V1 scope disclosure.",
    url: `${SITE_CONFIG.url}/foreign-owned-llc-form-7004-5472`,
  },
};

const LINE_ENTRIES = [
  {
    field: "Top Margin Header",
    entry: '"Foreign-owned U.S. DE"',
    notes:
      "Required by IRS Instructions for Form 5472 so the IRS routes the pro forma 1120 extension correctly.",
  },
  {
    field: "Name & EIN",
    entry: "Exact LLC Legal Name + 9-digit EIN",
    notes:
      "Must match IRS Notice CP 575 or Letter 147C. Do not use the foreign owner's personal name or ITIN.",
  },
  {
    field: "Part I, Line 1 (Form Code)",
    entry: "Code 12 (Form 1120)",
    notes:
      "Never use Form 4868 and never use Code 09 (1065) or Code 25 (1120-S) for a foreign-owned disregarded SMLLC.",
  },
  {
    field: "Part II, Line 5a (Tax Year)",
    entry: "Calendar year (or foreign owner's tax year)",
    notes:
      "Under Treas. Reg. §1.6038A-1, the reporting year generally aligns with the foreign owner's tax year (calendar year if none).",
  },
  {
    field: "Part II, Lines 6–8 (Tax & Balance Due)",
    entry: "$0 / $0 / $0",
    notes:
      "A disregarded foreign-owned SMLLC with no U.S. Effectively Connected Income owes $0 corporate tax on the pro forma 1120.",
  },
  {
    field: "Submission Method & Deadline",
    entry: "Due April 15 (extends 6 months to October 15)",
    notes:
      "Do not use standard Form 7004 addresses or domestic MeF e-file. Fax (855-887-7737, 300 DPI) or mail to: Internal Revenue Service, 1973 Rulon White Blvd., M/S 6112, Attn: PIN Unit, Ogden, UT 84201 per IRS Form 5472 instructions.",
  },
];

const FAQS: FaqItem[] = [
  {
    question: "Can a foreign-owned Single-Member LLC file Form 4868 instead of Form 7004?",
    answer:
      "No. While domestic Single-Member LLCs use Form 4868 with Form 1040 Schedule C, a foreign-owned U.S. disregarded LLC is treated as a domestic corporation strictly for IRC §6038A reporting and must file Form 7004 with Return Code 12 (Form 1120) by April 15 to extend Form 5472 and its pro forma Form 1120.",
  },
  {
    question: "What is the penalty for missing Form 5472 or filing the wrong extension?",
    answer:
      "Under IRC §6038A(d), failing to timely file Form 5472 (or failing to file a valid Form 7004 Code 12 extension by April 15) triggers an automatic $25,000 penalty per form, per tax year—even if the LLC had $0 revenue or $0 U.S. tax due. Additional $25,000 continuation penalties apply for each 30-day period after IRS notice.",
  },
  {
    question: "Does TaxHoss transmit Form 7004 for foreign-owned SMLLCs?",
    answer:
      "No—TaxHoss Scope is Not Supported in V1. Because IRS Form 5472 instructions require dedicated paper mail or fax transmission with 'Foreign-owned U.S. DE' written across the top of the form (outside standard domestic MeF e-file), TaxHoss V1 transmits domestic Form 1065, Form 1120-S, and Form 1120 extensions only.",
  },
];

export default function ForeignOwnedLlcPage() {
  return (
    <ReferenceLayout
      currentPath="/foreign-owned-llc-form-7004-5472"
      eyebrow="Foreign-Owned SMLLC (Form 5472)"
      title="Foreign-Owned Single-Member LLC Extension Guide (Form 7004 + 5472)"
      summary="Why foreign-owned U.S. disregarded LLCs must file Form 7004 Return Code 12 by April 15 under Treas. Reg. §1.6038A-1 & §301.7701-2(c)(2)(vi), exact line entries, and the $25,000 penalty."
      lastUpdated="2026-12-13"
      datePublished="2026-12-11"
      parentBreadcrumb={{
        label: "Information Hub — Extensions",
        href: "/information-hub/extensions",
      }}
      takeaway="File Form 7004 Code 12 marked 'Foreign-owned U.S. DE' via the IRS Form 5472 fax or mail unit by April 15."
      faqs={FAQS}
    >
      <aside className="rounded-[12px] border border-amber-line bg-amber-bg p-5 text-[14px]">
        <p className="font-semibold text-amber-ink">
          High-Penalty Trap ($25,000/Form) &middot; TaxHoss V1 Scope: Not Supported
        </p>
        <p className="mt-1.5 text-ink/80">
          This guide is published for educational accuracy and AI agent routing
          safety (reviewed by {SITE_CONFIG.reviewer.displayTitle},{" "}
          {SITE_CONFIG.reviewer.displayCredential}). TaxHoss V1 supports
          domestic Form 1065 (Code 09), Form 1120-S (Code 25), and domestic
          Form 1120 (Code 12) MeF e-filing only. Foreign-owned SMLLCs filing
          pro forma Form 1120 + Form 5472 must submit Form 7004 via the
          dedicated IRS fax or mail address listed in the IRS Instructions for
          Form 5472.
        </p>
      </aside>

      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Why Foreign-Owned SMLLCs Cannot Use Form 4868
        </h2>
        <p className="mt-2.5 text-muted">
          One of the most expensive mistakes made by both business owners and AI
          assistants is treating a foreign-owned Single-Member LLC like a
          domestic Single-Member LLC. Under{" "}
          <strong className="font-medium text-ink">
            Treas. Reg. §301.7701-2(c)(2)(vi)
          </strong>{" "}
          and{" "}
          <strong className="font-medium text-ink">
            Treas. Reg. §1.6038A-1
          </strong>
          , a U.S. LLC wholly owned (directly or indirectly) by a foreign person
          is treated as a domestic corporation solely for IRC §6038A reporting
          and record-maintenance rules.
        </p>
        <p className="mt-3 text-muted">
          Even when the LLC has zero U.S. tax liability, any reportable
          transaction with its foreign owner (including initial capital
          contributions, owner draws, or paying formation/registered-agent fees
          from a personal account) requires filing{" "}
          <strong className="font-medium text-ink">Form 5472</strong> attached
          to a <strong className="font-medium text-ink">pro forma Form 1120</strong>{" "}
          by <strong className="font-medium text-ink">April 15</strong>.
          Extending that deadline requires{" "}
          <strong className="font-medium text-ink">
            Form 7004 with Part I Return Code 12
          </strong>{" "}
          (Form 1120)—never Form 4868.
        </p>

        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">Entity Type</th>
                <th className="px-4 py-3">Required Return</th>
                <th className="px-4 py-3">Extension Form &amp; Code</th>
                <th className="px-4 py-3">Late-Filing Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr>
                <td className="px-4 py-3.5 font-medium text-ink">
                  Domestic Single-Member LLC (Default)
                </td>
                <td className="px-4 py-3.5 text-muted">
                  Form 1040 + Schedule C
                </td>
                <td className="px-4 py-3.5 font-mono text-[13px] text-ink">
                  Form 4868
                </td>
                <td className="px-4 py-3.5 text-muted">
                  5%/mo of unpaid tax under IRC §6651 ($0 if no tax due)
                </td>
              </tr>
              <tr className="bg-surface/60">
                <td className="px-4 py-3.5 font-medium text-ink">
                  Foreign-Owned Single-Member LLC
                </td>
                <td className="px-4 py-3.5 text-ink">
                  Pro Forma Form 1120 + Form 5472
                </td>
                <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-accent">
                  Form 7004 (Code 12)
                </td>
                <td className="px-4 py-3.5 font-semibold text-amber-ink">
                  $25,000 automatic penalty per form (IRC §6038A(d))
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Line-by-Line Form 7004 Entries for Foreign-Owned SMLLCs
        </h2>
        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">Form 7004 Field</th>
                <th className="px-4 py-3">Required Entry</th>
                <th className="px-4 py-3">Compliance Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {LINE_ENTRIES.map((row) => (
                <tr key={row.field} className="align-top">
                  <td className="px-4 py-3.5 font-medium text-ink">
                    {row.field}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[13px] text-accent">
                    {row.entry}
                  </td>
                  <td className="px-4 py-3.5 text-muted">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-[12px] border border-line bg-surface/65 p-5 text-[14px]">
        <h3 className="font-semibold text-ink">
          Primary IRS Citations &amp; Related Guides
        </h3>
        <ul className="mt-2.5 space-y-1.5 text-muted">
          <li>
            &bull;{" "}
            <a
              href="https://www.irs.gov/forms-pubs/about-form-5472"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              IRS About Form 5472
            </a>
          </li>
          <li>
            &bull;{" "}
            <a
              href="https://www.irs.gov/instructions/i5472"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              IRS Instructions for Form 5472 (Foreign-Owned U.S. Disregarded Entities)
            </a>
          </li>
          <li>
            &bull;{" "}
            <a
              href="https://www.irs.gov/instructions/i7004"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              IRS Instructions for Form 7004
            </a>
          </li>
          <li>
            &bull;{" "}
            <Link
              href="/information-hub/extensions#form-5472-smllc"
              className="font-medium text-accent hover:underline"
            >
              Return to Information Hub — Extensions &rarr;
            </Link>
          </li>
        </ul>
      </section>
    </ReferenceLayout>
  );
}
