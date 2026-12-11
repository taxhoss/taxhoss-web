import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "LLC Tax Extension: Form 7004 vs. Form 4868 (Which Form Do You Need?)",
  description:
    "Single-Member LLCs use Form 4868 (due April 15), not Form 7004. Multi-Member LLCs (Form 1065), S-Corps (Form 1120-S), and C-Corps (Form 1120) use Form 7004. Complete comparison.",
  alternates: {
    canonical: "/form-7004-vs-4868",
  },
  openGraph: {
    title: "LLC Tax Extension: Form 7004 vs. Form 4868",
    description:
      "Clear lookup table showing whether your LLC, sole proprietorship, partnership, S-Corp, or C-Corp needs IRS Form 7004 or Form 4868.",
    url: `${SITE_CONFIG.url}/form-7004-vs-4868`,
  },
};

const FAQS = [
  {
    question: "Does a Single-Member LLC file Form 7004 or Form 4868?",
    answer:
      "A default Single-Member LLC is a disregarded entity reported on Schedule C of your personal Form 1040, so it uses Form 4868 (due April 15), NOT Form 7004—even if the LLC has its own EIN. The only exception is if your Single-Member LLC formally elected to be taxed as an S-Corp (Form 2553) or C-Corp (Form 8832), in which case it uses Form 7004.",
  },
  {
    question: "If I file Form 7004 for my Multi-Member LLC or S-Corp, does that extend my personal Form 1040?",
    answer:
      "No. Form 7004 extends only the business return (Form 1065 or Form 1120-S and its Schedule K-1s) from March 15 to September 15. If you also need extra time to file your personal Form 1040 while waiting on your K-1, you must separately file Form 4868 by April 15 to extend your personal return to October 15.",
  },
  {
    question: "Do Form 7004 or Form 4868 require a taxpayer signature?",
    answer:
      "No. Neither Form 7004 nor a $0 balance-due Form 4868 requires a taxpayer signature or Form 8879 e-file authorization.",
  },
  {
    question: "Will TaxHoss support Form 4868 in addition to Form 7004?",
    answer:
      "TaxHoss is launching with IRS Form 7004 (Forms 1065, 1120-S, and 1120) first, pending IRS MeF certification. Support for Form 4868 (Individual and Single-Member LLC extensions—collecting your SSN securely on our hosted checkout page rather than inside AI chat) is planned to follow.",
  },
];

export default function Form7004Vs4868Page() {
  return (
    <ReferenceLayout
      currentPath="/form-7004-vs-4868"
      eyebrow="Form 7004 vs. 4868"
      title="LLC Tax Extension: Form 7004 vs. Form 4868"
      summary="An LLC does not have a single federal tax form. Default Single-Member LLCs use Form 4868 (due April 15 under your SSN), while Multi-Member LLCs, S-Corp LLCs, and C-Corp LLCs use Form 7004 (under your EIN)."
      lastUpdated="2026-12-10"
      faqs={FAQS}
    >
      {/* Entity-to-Form Lookup Table */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Which extension form does your business need?
        </h2>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-[14.5px]">
            <thead>
              <tr className="border-b border-line text-[12.5px] font-medium text-muted">
                <th className="py-3 pr-4 text-left">Entity / Tax Status</th>
                <th className="py-3 pr-4 text-left">Extension Form</th>
                <th className="py-3 pr-4 text-left">Tax ID</th>
                <th className="py-3 text-right">2027 Due &rarr; Extended</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr>
                <td className="py-3.5 pr-4 font-medium text-ink">
                  Single-Member LLC (default)
                  <div className="text-[13px] font-normal text-muted">
                    Disregarded entity &middot; Schedule C
                  </div>
                </td>
                <td className="py-3.5 pr-4 font-mono font-medium text-ink">
                  Form 4868
                </td>
                <td className="py-3.5 pr-4 text-muted">SSN / ITIN</td>
                <td className="py-3.5 text-right tabular-nums text-ink">
                  Apr 15 &rarr; Oct 15
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium text-ink">
                  Sole Proprietorship / Individual
                  <div className="text-[13px] font-normal text-muted">
                    Form 1040
                  </div>
                </td>
                <td className="py-3.5 pr-4 font-mono font-medium text-ink">
                  Form 4868
                </td>
                <td className="py-3.5 pr-4 text-muted">SSN / ITIN</td>
                <td className="py-3.5 text-right tabular-nums text-ink">
                  Apr 15 &rarr; Oct 15
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium text-ink">
                  Multi-Member LLC / Partnership
                  <div className="text-[13px] font-normal text-muted">
                    Form 1065
                  </div>
                </td>
                <td className="py-3.5 pr-4 font-mono font-medium text-accent">
                  Form 7004 (code 09)
                </td>
                <td className="py-3.5 pr-4 text-muted">EIN</td>
                <td className="py-3.5 text-right tabular-nums text-ink">
                  Mar 15 &rarr; Sep 15
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium text-ink">
                  LLC taxed as S-Corp / S-Corp
                  <div className="text-[13px] font-normal text-muted">
                    Form 1120-S (Form 2553 filed)
                  </div>
                </td>
                <td className="py-3.5 pr-4 font-mono font-medium text-accent">
                  Form 7004 (code 25)
                </td>
                <td className="py-3.5 pr-4 text-muted">EIN</td>
                <td className="py-3.5 text-right tabular-nums text-ink">
                  Mar 15 &rarr; Sep 15
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium text-ink">
                  LLC taxed as C-Corp / C-Corp
                  <div className="text-[13px] font-normal text-muted">
                    Form 1120 (Form 8832 filed)
                  </div>
                </td>
                <td className="py-3.5 pr-4 font-mono font-medium text-accent">
                  Form 7004 (code 12)
                </td>
                <td className="py-3.5 pr-4 text-muted">EIN</td>
                <td className="py-3.5 text-right tabular-nums text-ink">
                  Apr 15 &rarr; Oct 15
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Key Differences */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Key differences between Form 7004 and Form 4868
        </h2>
        <div className="mt-4 space-y-4 text-muted">
          <p>
            <strong className="font-medium text-ink">
              1. Business return vs. personal return.
            </strong>{" "}
            Form 7004 extends business income tax returns filed under an{" "}
            <strong className="font-medium text-ink">EIN</strong> (see{" "}
            <Link
              href="/form-7004-codes"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              Form 7004 codes 09, 12, and 25
            </Link>
            ). Form 4868 extends individual Form 1040 returns filed under your{" "}
            <strong className="font-medium text-ink">SSN</strong> — which
            automatically covers Schedule C for a disregarded single-member LLC.
          </p>
          <p>
            <strong className="font-medium text-ink">
              2. Many LLC owners need both forms.
            </strong>{" "}
            If you own a Multi-Member LLC or S-Corp, you file{" "}
            <strong className="font-medium text-ink">Form 7004 by March 15</strong>{" "}
            so the business return and K-1s are extended to September 15. If
            your K-1 won&rsquo;t be ready before April 15, you also file{" "}
            <strong className="font-medium text-ink">Form 4868 by April 15</strong>{" "}
            to extend your personal Form 1040 to October 15.
          </p>
          <p>
            <strong className="font-medium text-ink">
              3. Free IRS payment-extension option exists only for Form 4868.
            </strong>{" "}
            For Form 4868, making an extension payment of $1 or more via IRS
            Direct Pay automatically grants a personal extension without filing
            a separate form. For Form 7004, there is no free IRS web portal —
            businesses must e-file via an Authorized IRS e-file Provider or mail
            paper Form 7004.
          </p>
          <p>
            <strong className="font-medium text-ink">
              4. Neither form extends the time to pay.
            </strong>{" "}
            Both Form 7004 and Form 4868 extend only the time to file. Any
            estimated tax owed should still be paid by the original due date to
            minimize IRS penalties and interest.
          </p>
        </div>
      </section>
    </ReferenceLayout>
  );
}
