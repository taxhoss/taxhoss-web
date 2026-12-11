import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "IRS Form 7004 Deadlines & 2027 Extension Calendar (Tax Year 2026)",
  description:
    "Exact Tax Year 2026 filing deadlines (due in 2027) for Form 7004: March 15 to September 15 for Form 1065 and 1120-S, April 15 to October 15 for Form 1120, plus fiscal-year and IRC §7503 rollover rules.",
  alternates: {
    canonical: "/form-7004-deadlines",
  },
  openGraph: {
    title: "IRS Form 7004 Deadlines & 2027 Extension Calendar",
    description:
      "Calendar-year and fiscal-year deadlines for Form 1065, Form 1120-S, and Form 1120 extensions via IRS Form 7004.",
    url: `${SITE_CONFIG.url}/form-7004-deadlines`,
  },
};

const FAQS = [
  {
    question: "When is Form 7004 due for Tax Year 2026 (filed in 2027)?",
    answer:
      "For calendar-year businesses, Form 7004 for Tax Year 2026 is due Monday, March 15, 2027 for Form 1065 (partnerships and multi-member LLCs) and Form 1120-S (S-Corporations), extending the filing deadline to Wednesday, September 15, 2027. For Form 1120 (C-Corporations), Form 7004 is due Thursday, April 15, 2027, extending the deadline to Friday, October 15, 2027.",
  },
  {
    question: "Does Form 7004 extend the time to pay taxes owed?",
    answer:
      "No. Form 7004 grants an automatic extension of time to file the return, not an extension of time to pay tax due. If a C-Corporation (Form 1120) expects to owe tax, tentative tax should be paid by the original due date via EFTPS or IRS Direct Pay to avoid interest and late-payment penalties.",
  },
  {
    question: "What happens if a Form 7004 deadline falls on a weekend or holiday?",
    answer:
      "Under IRC §7503, when a due date falls on a Saturday, Sunday, or legal holiday in the District of Columbia, the deadline automatically shifts to the next business day. For example, March 15, 2026 fell on a Sunday so the Tax Year 2025 deadline rolled to Monday, March 16, 2026. For Tax Year 2026 (2027 filing season), both March 15, 2027 (Monday) and April 15, 2027 (Thursday) are regular business days.",
  },
  {
    question: "Can I e-file Form 7004 after the original due date has passed?",
    answer:
      "No. Form 7004 must be transmitted on or before the original due date of the return (generally by 11:59 p.m. in the taxpayer's local time zone on the due date). Once the original due date passes, an automatic extension is no longer available.",
  },
];

export default function Form7004DeadlinesPage() {
  return (
    <ReferenceLayout
      currentPath="/form-7004-deadlines"
      eyebrow="Form 7004 Deadlines"
      title="Form 7004 Deadlines & 2027 Extension Calendar"
      summary="For calendar-year Tax Year 2026 returns filed in 2027, Form 7004 is due Monday, March 15, 2027 for Partnerships (Form 1065) and S-Corps (Form 1120-S), and Thursday, April 15, 2027 for C-Corps (Form 1120)."
      lastUpdated="2026-12-10"
      faqs={FAQS}
    >
      {/* 2027 Filing Calendar Table */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Tax Year 2026 calendar-year deadlines (filed in 2027)
        </h2>
        <p className="mt-2.5 text-muted">
          Because March 15, 2027 is a Monday and April 15, 2027 is a Thursday
          (Emancipation Day in D.C. falls on Friday, April 16, 2027), none of
          the four primary 2027 federal extension dates shift for weekends or
          holidays.
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-[14.5px]">
            <thead>
              <tr className="border-b border-line text-[12.5px] font-medium text-muted">
                <th className="py-3 pr-4 text-left">Return (Code)</th>
                <th className="py-3 pr-4 text-left">Form 7004 Due Date</th>
                <th className="py-3 text-right">Extended Filing Due Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr>
                <td className="py-3.5 pr-4 font-medium text-ink">
                  Form 1065{" "}
                  <span className="font-mono text-[13px] text-accent">
                    (09)
                  </span>
                  <div className="text-[13px] font-normal text-muted">
                    Partnership / Multi-Member LLC
                  </div>
                </td>
                <td className="py-3.5 pr-4 tabular-nums text-ink">
                  Mon, March 15, 2027
                </td>
                <td className="py-3.5 text-right tabular-nums font-medium text-ink">
                  Wed, September 15, 2027
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium text-ink">
                  Form 1120-S{" "}
                  <span className="font-mono text-[13px] text-accent">
                    (25)
                  </span>
                  <div className="text-[13px] font-normal text-muted">
                    S Corporation
                  </div>
                </td>
                <td className="py-3.5 pr-4 tabular-nums text-ink">
                  Mon, March 15, 2027
                </td>
                <td className="py-3.5 text-right tabular-nums font-medium text-ink">
                  Wed, September 15, 2027
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium text-ink">
                  Form 1120{" "}
                  <span className="font-mono text-[13px] text-accent">
                    (12)
                  </span>
                  <div className="text-[13px] font-normal text-muted">
                    C Corporation
                  </div>
                </td>
                <td className="py-3.5 pr-4 tabular-nums text-ink">
                  Thu, April 15, 2027
                </td>
                <td className="py-3.5 text-right tabular-nums font-medium text-ink">
                  Fri, October 15, 2027
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium text-ink">
                  Form 1040 / Schedule C
                  <div className="text-[13px] font-normal text-muted">
                    Single-Member LLC (uses{" "}
                    <Link
                      href="/form-7004-vs-4868"
                      className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
                    >
                      Form 4868
                    </Link>
                    )
                  </div>
                </td>
                <td className="py-3.5 pr-4 tabular-nums text-ink">
                  Thu, April 15, 2027
                </td>
                <td className="py-3.5 text-right tabular-nums font-medium text-ink">
                  Fri, October 15, 2027
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Fiscal Year Rules */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Fiscal-year business rules
        </h2>
        <p className="mt-2.5 text-muted">
          If your business does not use a December 31 calendar year-end, Form
          7004 is still due on the original due date of the return:
        </p>
        <ul className="mt-4 space-y-3 text-muted">
          <li>
            <strong className="font-medium text-ink">
              Form 1065 &amp; Form 1120-S:
            </strong>{" "}
            Due on the <strong className="font-medium text-ink">15th day of the 3rd month</strong>{" "}
            after the end of your tax year (extended by 6 months).
          </li>
          <li>
            <strong className="font-medium text-ink">Form 1120 (C-Corp):</strong>{" "}
            Due on the <strong className="font-medium text-ink">15th day of the 4th month</strong>{" "}
            after the end of your tax year (extended by 6 months). For June 30
            fiscal-year C-Corps, verify the specific IRS Form 7004 instructions
            for your tax year start date.
          </li>
        </ul>
      </section>

      {/* Extension to File vs Pay & Rejection Grace Period */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Two operational rules to know before deadline night
        </h2>
        <div className="mt-4 space-y-4 text-muted">
          <p>
            <strong className="font-medium text-ink">
              1. Extension to file, not to pay.
            </strong>{" "}
            Pass-through entities (Form 1065 and most Form 1120-S filers)
            ordinarily owe $0 entity-level federal income tax, which makes Form
            7004 straightforward. If a C-Corporation owes tentative tax on Line
            8 of Form 7004, remit payment by the original due date via{" "}
            <strong className="font-medium text-ink">EFTPS</strong> or{" "}
            <strong className="font-medium text-ink">IRS Direct Pay</strong>.
          </p>
          <p>
            <strong className="font-medium text-ink">
              2. Avoid last-minute Name Control rejections.
            </strong>{" "}
            The single most common IRS MeF rejection on Form 7004 is a mismatch
            between the EIN and the 4-character{" "}
            <Link
              href="/irs-name-control"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              IRS Business Name Control
            </Link>
            . Although IRS MeF provides a 5-calendar-day perfection period to
            retransmit a timely rejected business extension, validating your
            Name Control ahead of March 15 or April 15 avoids unnecessary
            stress.
          </p>
        </div>
      </section>
    </ReferenceLayout>
  );
}
