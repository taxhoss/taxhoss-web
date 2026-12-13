import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import type { FaqItem } from "@/components/FaqSection";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "IRS Form 4868 Extension Guide & Penalty Math",
  description:
    "Complete IRS Form 4868 guide for individuals, Schedule C sole proprietors, and domestic SMLLCs: April 15 deadlines, IRS Direct Pay, and IRC §6651 math.",
  alternates: {
    canonical: "/form-4868",
  },
  openGraph: {
    title: "IRS Form 4868 Extension Guide & Penalty Math | TaxHoss",
    description:
      "Form 4868 eligibility, April 15 to October 15 deadlines, IRS Direct Pay auto-extension rule, IRC §6651 & §6698/§6699 penalty math, and TaxHoss $5 planned filing.",
    url: `${SITE_CONFIG.url}/form-4868`,
  },
};

const PENALTY_ROWS = [
  {
    statute: "IRC §6651(a)(1) — Failure to File (Form 1040 / 1120)",
    rate: "5% of unpaid tax per month (max 25%)",
    detail:
      "Reduced to 4.5% when combined with failure-to-pay in the same month; minimum penalty applies if >60 days late. Eliminated by a timely Form 4868 or Form 7004.",
  },
  {
    statute: "IRC §6651(a)(2) — Failure to Pay (Form 1040 / 1120)",
    rate: "0.5% of unpaid tax per month (max 25%)",
    detail:
      "Continues to accrue after the original due date plus statutory IRS interest. For Form 1040 (Form 4868) extensions only, Treas. Reg. §301.6651-1(c)(3) provides a safe harbor from the failure-to-pay penalty during the extension period if at least 90% of total tax is paid by April 15 and the remainder by October 15 (this 90% rule does not apply to Form 1120 C-Corp extensions).",
  },
  {
    statute: "IRC §6698 / §6699 — Pass-Through Late Filing (Form 1065 / 1120-S)",
    rate: "$235 (2024) · $245 (2025) · $255 (2026) · $260 (2027) / owner / mo",
    detail:
      "Assessed per partner or shareholder per month (up to 12 months) even when $0 federal entity tax is due. Inflation-adjusted under Rev. Proc. 2023-34, 2024-40, and 2025-32.",
  },
];

const DEADLINE_ROWS = [
  {
    taxYear: "Tax Year 2025",
    originalDue: "Wednesday, April 15, 2026",
    extendedDue: "Thursday, October 15, 2026",
    notes: "Standard calendar year; no federal IRC §7503 rollover.",
  },
  {
    taxYear: "Tax Year 2026",
    originalDue: "Thursday, April 15, 2027",
    extendedDue: "Friday, October 15, 2027",
    notes: "Standard calendar year; Emancipation Day observed April 16, 2027.",
  },
  {
    taxYear: "Tax Year 2027",
    originalDue: "Tuesday, April 18, 2028",
    extendedDue: "Monday, October 16, 2028",
    notes: "IRC §7503 rollovers for weekend + D.C. Emancipation Day.",
  },
];

const FAQS: FaqItem[] = [
  {
    question: "Does a Single-Member LLC file Form 4868 or Form 7004?",
    answer:
      "A default domestic Single-Member LLC is a disregarded entity reported on Schedule C of Form 1040, so it uses Form 4868 (due April 15). Only LLCs taxed as partnerships (1065), S-Corporations (1120-S), C-Corporations (1120), or foreign-owned SMLLCs filing Form 5472 use Form 7004.",
  },
  {
    question: "Do I have to file Form 4868 if I pay through IRS Direct Pay?",
    answer:
      "No. If you make an electronic payment via IRS Direct Pay, EFTPS, or an IRS-authorized card processor by April 15 and explicitly designate the payment as an 'Extension (Form 4868)' for the tax year, the IRS automatically grants your 6-month extension without requiring a separate Form 4868 filing.",
  },
  {
    question: "When will TaxHoss support Form 4868 e-filing and what will it cost?",
    answer:
      "TaxHoss launches first with Form 7004 ($9 flat, no subscription) pending IRS MeF certification, with Form 4868 planned next at $5 flat per filing. SSNs and payment details will be entered strictly on a hosted TLS review page—never inside an AI chat window.",
  },
];

export default function Form4868GuidePage() {
  return (
    <ReferenceLayout
      currentPath="/form-4868"
      eyebrow="IRS Form 4868 Guide"
      title="IRS Form 4868 Complete Guide (Individuals & Single-Member LLCs)"
      summary="How Form 4868 grants an automatic 6-month filing extension for Form 1040, Schedule C sole proprietors, and domestic Single-Member LLCs—deadlines, IRS Direct Pay, and IRC §6651 penalty math."
      lastUpdated="2026-12-13"
      datePublished="2026-12-11"
      parentBreadcrumb={{
        label: "Information Hub — Extensions",
        href: "/information-hub/extensions",
      }}
      takeaway="Pay estimated tax via IRS Direct Pay marked 'Extension' by April 15, or e-file a $0 Form 4868 to eliminate 5% monthly late-filing penalties."
      faqs={FAQS}
    >
      <aside className="rounded-[12px] border border-line bg-surface p-5 text-[14px]">
        <p className="font-medium text-ink">
          TaxHoss Scope: Form 4868 Planned ($5 Flat) &mdash; Launching After Form 7004 ($9 Flat)
        </p>
        <p className="mt-1.5 text-muted">
          TaxHoss is currently in Pre-Launch / Early Access pending IRS MeF
          certification (not yet an Authorized IRS e-file Provider). Form 7004
          business extensions launch first at {SITE_CONFIG.priceDisplay} flat,
          followed by Form 4868 individual extensions at $5 flat with no
          subscriptions.
        </p>
      </aside>

      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Who Uses Form 4868 &amp; Exact Multi-Year Deadlines
        </h2>
        <p className="mt-2.5 text-muted">
          <a
            href="https://www.irs.gov/forms-pubs/about-form-4868"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            IRS Form 4868
          </a>{" "}
          extends the filing deadline by 6 months for individual Form 1040
          filers, Schedule C sole proprietors, freelancers, and default domestic
          Single-Member LLCs. If you run a Multi-Member LLC, S-Corporation, or
          C-Corporation, see our{" "}
          <Link
            href="/form-7004-vs-4868"
            className="font-medium text-accent hover:underline"
          >
            Form 7004 vs. Form 4868 comparison
          </Link>
          .
        </p>

        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">Tax Year</th>
                <th className="px-4 py-3">Form 4868 Due Date</th>
                <th className="px-4 py-3">6-Month Extended Due Date</th>
                <th className="px-4 py-3">IRC §7503 Rollover Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {DEADLINE_ROWS.map((row) => (
                <tr key={row.taxYear}>
                  <td className="px-4 py-3.5 font-medium text-ink">
                    {row.taxYear}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[13px] text-accent">
                    {row.originalDue}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[13px] text-ink">
                    {row.extendedDue}
                  </td>
                  <td className="px-4 py-3.5 text-muted">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          IRS Direct Pay Auto-Extension vs. E-Filing a $0 Form 4868
        </h2>
        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Best For</th>
                <th className="px-4 py-3">Cost</th>
                <th className="px-4 py-3">How Confirmation Works</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr>
                <td className="px-4 py-3.5 font-medium text-ink">
                  IRS Direct Pay (&ldquo;Extension — Form 4868&rdquo;)
                </td>
                <td className="px-4 py-3.5 text-muted">
                  Filers owing estimated tax (even $1+) paying from a U.S. bank
                  account
                </td>
                <td className="px-4 py-3.5 font-mono text-[13px] text-accent">
                  $0 fee
                </td>
                <td className="px-4 py-3.5 text-muted">
                  Direct Pay confirmation automatically grants the 6-month
                  extension—no separate Form 4868 needed.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3.5 font-medium text-ink">
                  Standalone Form 4868 E-File ($0 Due)
                </td>
                <td className="px-4 py-3.5 text-muted">
                  Filers expecting a refund or $0 balance who want a formal IRS
                  MeF acceptance PDF
                </td>
                <td className="px-4 py-3.5 font-mono text-[13px] text-ink">
                  $5 flat (TaxHoss planned) / IRS Free File
                </td>
                <td className="px-4 py-3.5 text-muted">
                  Transmitted via IRS MeF with a 20-digit IRS Submission ID and
                  Accepted ACK record.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="penalty-math" className="scroll-mt-10">
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Exact IRS Penalty Math: IRC §6651 vs. IRC §6698 / §6699
        </h2>
        <p className="mt-2.5 text-muted">
          Filing an extension avoids the 10&times; harsher failure-to-file
          penalty (and per-owner pass-through penalties) even if you cannot pay
          your entire balance by the original deadline:
        </p>

        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">IRC Provision</th>
                <th className="px-4 py-3">Published IRS Rate</th>
                <th className="px-4 py-3">Key Rule &amp; Governing Guidance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {PENALTY_ROWS.map((row) => (
                <tr key={row.statute} className="align-top">
                  <td className="px-4 py-3.5 font-medium text-ink">
                    {row.statute}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[13px] font-semibold text-amber-ink">
                    {row.rate}
                  </td>
                  <td className="px-4 py-3.5 text-muted">{row.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-[12px] border border-line bg-surface/65 p-5 text-[14px]">
        <h3 className="font-semibold text-ink">
          Primary IRS Citations &amp; Back to Information Hub
        </h3>
        <ul className="mt-2.5 space-y-1.5 text-muted">
          <li>
            &bull;{" "}
            <a
              href="https://www.irs.gov/forms-pubs/about-form-4868"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              IRS About Form 4868
            </a>
          </li>
          <li>
            &bull;{" "}
            <a
              href="https://www.irs.gov/payments/direct-pay-with-bank-account"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              IRS Direct Pay With Bank Account
            </a>
          </li>
          <li>
            &bull;{" "}
            <a
              href="https://www.irs.gov/payments/failure-to-file-penalty"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              IRS Failure to File Penalty (IRC §6651)
            </a>
          </li>
          <li>
            &bull;{" "}
            <a
              href="https://www.irs.gov/pub/irs-drop/rp-24-40.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              IRS Rev. Proc. 2024-40 (IRC §6698 / §6699 Adjustments)
            </a>
          </li>
          <li>
            &bull;{" "}
            <Link
              href="/information-hub/extensions#form-4868-guide"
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
