import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import { StateConformityTable } from "@/components/StateConformityTable";
import type { FaqItem } from "@/components/FaqSection";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "50-State Business Tax Extension Conformity",
  description:
    "Searchable 50-state + DC Form 7004 conformity table: which states auto-honor federal business extensions ($0 due), separate state forms, and tax traps.",
  alternates: {
    canonical: "/state-business-tax-extensions",
  },
  openGraph: {
    title: "50-State Business Tax Extension Conformity | TaxHoss",
    description:
      "Complete 50-state + DC Form 7004 business tax extension conformity table highlighting CA, NY, TX Franchise Tax Form 05-164, NJ, FL, and DE traps.",
    url: `${SITE_CONFIG.url}/state-business-tax-extensions`,
  },
};

const HIGH_TRAP_HIGHLIGHTS = [
  {
    state: "California (CA)",
    trap: "Automatic 6–7 month paperless filing extension (if in good standing), but the $800 annual LLC/Corp minimum franchise tax and LLC fee are still due by the original deadline (FTB 3539 Corp, FTB 3537 LLC, FTB 3538 LP/LLP).",
  },
  {
    state: "New York (NY)",
    trap: "Does NOT accept federal Form 7004. Must file Form CT-5 (C-Corp), CT-5.4 (S-Corp), or IT-370-PF (Partnership) electronically and pay fixed-dollar minimum/LLC fees by due date.",
  },
  {
    state: "Texas (TX)",
    trap: "No state income tax, but Texas Franchise Tax is completely separate: file Form 05-164 by May 15 to extend to November 15.",
  },
  {
    state: "New Jersey (NJ)",
    trap: "Does NOT auto-honor Form 7004. Corporations file Form CBT-200-T electronically with 90%+ tax paid (6-month extension); partnerships file Form PART-200-T with 80%+ paid (5-month extension).",
  },
  {
    state: "Florida (FL)",
    trap: "Florida C-Corporations must file Florida Form F-7004—federal Form 7004 alone does not extend Form F-1120.",
  },
  {
    state: "Delaware (DE)",
    trap: "Federal Form 7004 does not extend Delaware Corporate Franchise Tax (due March 1) or the $300 Delaware LLC Annual Tax (due June 1).",
  },
];

const FAQS: FaqItem[] = [
  {
    question: "Does filing a federal Form 7004 automatically extend my state business tax return?",
    answer:
      "It depends on the state and whether you owe state tax. Many states automatically honor a valid federal Form 7004 when $0 state tax is due, while states like New York, New Jersey, Connecticut, DC, Florida (C-Corps), Michigan, Rhode Island, Vermont, and Texas (Franchise Tax) require separate state extension forms.",
  },
  {
    question: "Does a federal Form 7004 extend state franchise taxes or minimum LLC fees?",
    answer:
      "No. State minimum taxes and franchise fees—such as California's $800 minimum franchise tax, Texas Franchise Tax (Form 05-164, due May 15), Delaware's $300 LLC tax (due June 1), and Massachusetts's $456 minimum excise tax—must still be paid or extended separately under state rules.",
  },
  {
    question: "Does TaxHoss transmit state business tax extensions?",
    answer:
      "No—TaxHoss V1 covers federal IRS MeF Form 7004 transmission only (currently in pre-launch pending IRS MeF certification). State extensions and state franchise tax payments should be filed directly through each state Department of Revenue portal linked in the table above.",
  },
];

export default function StateBusinessTaxExtensionsPage() {
  return (
    <ReferenceLayout
      currentPath="/state-business-tax-extensions"
      eyebrow="50-State Conformity Guide"
      title="50-State Business Tax Extension Conformity Guide (Form 7004)"
      summary="Complete, searchable 50-state + DC conformity matrix showing whether each state automatically honors a federal Form 7004 ($0 due), required state forms, and franchise tax payment traps."
      lastUpdated="2026-12-13"
      datePublished="2026-12-11"
      parentBreadcrumb={{
        label: "Information Hub — Extensions",
        href: "/information-hub/extensions",
      }}
      takeaway="Check your state's conformity row below before the due date—especially if operating in TX, NY, NJ, FL, DE, or CA."
      wide
      faqs={FAQS}
    >
      <aside className="rounded-[12px] border border-line bg-surface p-5 text-[14px]">
        <p className="font-medium text-ink">
          TaxHoss Scope: Federal Form 7004 Only in V1 &middot; Tax Year 2026 / 2027 Verification
        </p>
        <p className="mt-1.5 text-muted">
          TaxHoss V1 transmits federal IRS Form 7004 extensions only (pending
          IRS MeF certification; not yet an Authorized IRS e-file Provider).
          State extension rules change periodically—always verify final filing
          and payment requirements directly on the official state Department of
          Revenue portal linked below.
        </p>
      </aside>

      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          6 High-Trap States Where Federal Form 7004 Alone Will Not Protect You
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {HIGH_TRAP_HIGHLIGHTS.map((item) => (
            <div
              key={item.state}
              className="rounded-[12px] border border-amber-line bg-amber-bg/70 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[14.5px] font-semibold text-ink">
                  {item.state}
                </h3>
                <span className="rounded-full border border-amber-line bg-card px-2 py-0.5 text-[11px] font-medium text-amber-ink">
                  High Trap
                </span>
              </div>
              <p className="mt-1.5 text-[13.5px] leading-[1.6] text-ink/80">
                {item.trap}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Complete 50-State + DC Form 7004 Conformity Table
        </h2>
        <p className="mt-2 text-muted">
          Search by state name, 2-letter code, or state form number, or filter
          by conformity rule.
        </p>
        <div className="mt-5">
          <StateConformityTable />
        </div>
      </section>

      <section className="rounded-[12px] border border-line bg-surface/65 p-5 text-[14px]">
        <h3 className="font-semibold text-ink">
          Primary Sources &amp; Back to Information Hub
        </h3>
        <ul className="mt-2.5 space-y-1.5 text-muted">
          <li>
            &bull;{" "}
            <a
              href="https://www.irs.gov/businesses/small-businesses-self-employed/state-government-websites"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              IRS Directory of State Government Tax Websites
            </a>
          </li>
          <li>
            &bull;{" "}
            <Link
              href="/form-7004-checker"
              className="font-medium text-accent hover:underline"
            >
              Validate your Federal Form 7004 with our Free Pre-Flight Checker &rarr;
            </Link>
          </li>
          <li>
            &bull;{" "}
            <Link
              href="/information-hub/extensions#50-state-conformity"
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
