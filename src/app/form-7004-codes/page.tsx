import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "IRS Form 7004 Return Codes (09, 12, 25) — Complete Lookup",
  description:
    "Official IRS Form 7004 Part I return codes: 09 for Form 1065 (Partnership / Multi-Member LLC), 25 for Form 1120-S (S-Corp), and 12 for Form 1120 (C-Corp), plus LLC code traps.",
  alternates: {
    canonical: "/form-7004-codes",
  },
  openGraph: {
    title: "IRS Form 7004 Return Codes (09, 12, 25)",
    description:
      "Lookup table for IRS Form 7004 Part I return codes (09, 12, 25) and common LLC entity-type mistakes.",
    url: `${SITE_CONFIG.url}/form-7004-codes`,
  },
};

const FAQS = [
  {
    question: "What Form 7004 code does an LLC use?",
    answer:
      "It depends on how the LLC is taxed by the IRS. A default Multi-Member LLC files Form 1065 using code 09. An LLC that elected S-Corporation status (Form 2553) files Form 1120-S using code 25. An LLC that elected C-Corporation status (Form 8832) files Form 1120 using code 12. A default Single-Member LLC does not use Form 7004 at all—it uses Form 4868.",
  },
  {
    question: "What happens if I enter the wrong 2-digit code on Form 7004?",
    answer:
      "Entering the wrong Part I code (for example, entering 09 instead of 25 for an S-Corp) typically causes an IRS MeF rejection if the return type does not match IRS records for your EIN, or creates an invalid extension for the wrong return type. Verify your entity classification before transmitting.",
  },
  {
    question: "Can I list multiple return codes on one Form 7004?",
    answer:
      "No. IRS Form 7004 Part I, Line 1 accepts only one 2-digit return code per filing. If you need to extend more than one eligible business tax return, you must submit a separate Form 7004 for each return.",
  },
  {
    question: "What Form 7004 code is used for Form 990 nonprofits?",
    answer:
      "None. Tax-exempt organizations filing Form 990, 990-EZ, or 990-PF do not use Form 7004; they request an extension using IRS Form 8868 instead.",
  },
];

export default function Form7004CodesPage() {
  return (
    <ReferenceLayout
      currentPath="/form-7004-codes"
      eyebrow="Form 7004 Codes"
      title="IRS Form 7004 Return Codes (09, 12, 25)"
      summary="Part I, Line 1 of IRS Form 7004 requires a 2-digit form code identifying the business return being extended. Use 09 for Form 1065 (Partnership / Multi-Member LLC), 25 for Form 1120-S (S-Corp), and 12 for Form 1120 (C-Corp)."
      lastUpdated="2026-12-10"
      faqs={FAQS}
    >
      {/* Core V1 Codes Table */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Most common Form 7004 codes (TaxHoss V1 supported)
        </h2>
        <p className="mt-2.5 text-muted">
          These three codes cover the vast majority of U.S. small businesses,
          LLCs, partnerships, S-Corporations, and C-Corporations. Every code
          below grants an automatic 6-month extension to file (not to pay).
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-[14.5px]">
            <thead>
              <tr className="border-b border-line text-[12.5px] font-medium text-muted">
                <th className="py-3 pr-4 text-left">Code</th>
                <th className="py-3 pr-4 text-left">IRS Return</th>
                <th className="py-3 pr-4 text-left">Entity Type</th>
                <th className="py-3 text-right">Calendar-Year Extension</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr>
                <td className="py-3.5 pr-4 font-mono font-medium text-accent">
                  09
                </td>
                <td className="py-3.5 pr-4 font-medium text-ink">Form 1065</td>
                <td className="py-3.5 pr-4 text-muted">
                  Partnership / Multi-Member LLC (default)
                </td>
                <td className="py-3.5 text-right tabular-nums text-ink">
                  Mar 15 &rarr; Sep 15
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-mono font-medium text-accent">
                  25
                </td>
                <td className="py-3.5 pr-4 font-medium text-ink">
                  Form 1120-S
                </td>
                <td className="py-3.5 pr-4 text-muted">
                  S Corporation (or LLC with Form 2553)
                </td>
                <td className="py-3.5 text-right tabular-nums text-ink">
                  Mar 15 &rarr; Sep 15
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-mono font-medium text-accent">
                  12
                </td>
                <td className="py-3.5 pr-4 font-medium text-ink">Form 1120</td>
                <td className="py-3.5 pr-4 text-muted">
                  C Corporation (or LLC with Form 8832)
                </td>
                <td className="py-3.5 text-right tabular-nums text-ink">
                  Apr 15 &rarr; Oct 15
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Common LLC & Entity Code Traps */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          4 common Form 7004 code mistakes
        </h2>
        <ul className="mt-4 space-y-4 text-muted">
          <li>
            <strong className="font-medium text-ink">
              1. Single-Member LLCs have no Form 7004 code.
            </strong>{" "}
            A default single-member LLC is a disregarded entity reported on
            Schedule C of Form 1040. Do not enter code{" "}
            <code className="font-mono text-[13.5px] text-ink">09</code> — file{" "}
            <Link
              href="/form-7004-vs-4868"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              Form 4868 instead
            </Link>
            .
          </li>
          <li>
            <strong className="font-medium text-ink">
              2. Confusing a Multi-Member LLC (09) with an S-Corp LLC (25).
            </strong>{" "}
            If your LLC filed Form 2553 to be taxed as an S-Corporation, your
            code is{" "}
            <code className="font-mono text-[13.5px] text-ink">25</code> (Form
            1120-S), even though your legal name still ends in &ldquo;LLC.&rdquo;
          </li>
          <li>
            <strong className="font-medium text-ink">
              3. Confusing Form 1120 (12) and Form 1120-S (25).
            </strong>{" "}
            C-Corporations use{" "}
            <code className="font-mono text-[13.5px] text-ink">12</code> (due
            April 15); S-Corporations use{" "}
            <code className="font-mono text-[13.5px] text-ink">25</code> (due
            March 15 — one month earlier).
          </li>
          <li>
            <strong className="font-medium text-ink">
              4. Using Form 7004 for exempt organizations (Form 990).
            </strong>{" "}
            Nonprofits must file IRS Form 8868 rather than Form 7004.
          </li>
        </ul>
      </section>

      {/* Other Frequently Searched Form 7004 Codes */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Other common Form 7004 Part I codes (reference)
        </h2>
        <p className="mt-2.5 text-muted">
          IRS Form 7004 supports additional specialty business and fiduciary
          returns beyond TaxHoss V1. Common examples include:
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-[14.5px]">
            <thead>
              <tr className="border-b border-line text-[12.5px] font-medium text-muted">
                <th className="py-3 pr-4 text-left">Code</th>
                <th className="py-3 pr-4 text-left">IRS Return</th>
                <th className="py-3 pr-4 text-left">Description</th>
                <th className="py-3 text-right">Extension Length</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr>
                <td className="py-3 pr-4 font-mono text-ink">05</td>
                <td className="py-3 pr-4 font-medium text-ink">
                  Form 1041 (Estates &amp; Trusts)
                </td>
                <td className="py-3 pr-4 text-muted">
                  Income tax return for estates and trusts (other than
                  bankruptcy estates)
                </td>
                <td className="py-3 text-right text-muted">5&frac12; months</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-mono text-ink">07</td>
                <td className="py-3 pr-4 font-medium text-ink">Form 1042</td>
                <td className="py-3 pr-4 text-muted">
                  Annual withholding tax return for U.S. source income of
                  foreign persons
                </td>
                <td className="py-3 text-right text-muted">6 months</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-mono text-ink">15</td>
                <td className="py-3 pr-4 font-medium text-ink">Form 1120-F</td>
                <td className="py-3 pr-4 text-muted">
                  Income tax return of a foreign corporation
                </td>
                <td className="py-3 text-right text-muted">6 months</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-mono text-ink">19</td>
                <td className="py-3 pr-4 font-medium text-ink">Form 1120-H</td>
                <td className="py-3 pr-4 text-muted">
                  Homeowners association income tax return
                </td>
                <td className="py-3 text-right text-muted">6 months</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </ReferenceLayout>
  );
}
