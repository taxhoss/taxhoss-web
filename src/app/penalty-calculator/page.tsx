import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import { PenaltyCalculator } from "@/components/PenaltyCalculator";
import type { FaqItem } from "@/components/FaqSection";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "IRS Late-Filing Penalty Calculator (Form 1065, 1120-S, 1120 & 1040)",
  description:
    "Calculate IRS late-filing penalties for Form 1065 (IRC §6698), Form 1120-S (IRC §6699), Form 1120, and Form 1040 / Single-Member LLCs (IRC §6651) and compare against filing Form 7004 ($9) or Form 4868 ($5).",
  alternates: {
    canonical: "/penalty-calculator",
  },
  openGraph: {
    title: "IRS Late-Filing Penalty Calculator | TaxHoss",
    description:
      "Interactive IRC §6698, §6699, and §6651 late-filing penalty calculator using 2024–2026 IRS inflation-adjusted rates.",
    url: `${SITE_CONFIG.url}/penalty-calculator`,
  },
};

const FAQS: FaqItem[] = [
  {
    question: "Why does a Form 1065 or Form 1120-S owe a late penalty when $0 tax is due?",
    answer:
      "Under IRC §6698 (Form 1065 partnerships and Multi-Member LLCs) and IRC §6699 (Form 1120-S S-Corporations), the IRS assesses a flat monthly penalty per partner or shareholder ($255/owner/month for Tax Year 2025; $260/owner/month for Tax Year 2026, up to 12 months) even when the business owes $0 entity-level federal income tax. A timely Form 7004 eliminates this penalty for 6 months.",
  },
  {
    question: "Does filing Form 7004 or Form 4868 stop the Failure-to-Pay penalty?",
    answer:
      "No. An extension eliminates the 4.5%–5% per month Failure-to-File penalty under IRC §6651(a)(1), which is roughly 9–10× larger than the 0.5% per month Failure-to-Pay penalty under IRC §6651(a)(2). To avoid Failure-to-Pay penalties and interest, pay estimated tax via IRS Direct Pay or EFTPS by the original due date.",
  },
];

export default function PenaltyCalculatorPage() {
  return (
    <ReferenceLayout
      currentPath="/penalty-calculator"
      eyebrow="Interactive IRS Calculator"
      title="IRS Late-Filing Penalty Calculator"
      summary="Estimate IRC §6698 (Form 1065), IRC §6699 (Form 1120-S), and IRC §6651 (Form 1120 & Form 1040 / Single-Member LLC) penalties using inflation-adjusted 2024–2026 IRS Revenue Procedure rates."
      lastUpdated="2026-12-11"
      datePublished="2026-12-11"
      faqs={FAQS}
    >
      <PenaltyCalculator />

      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Primary IRS statutory authority
        </h2>
        <ul className="mt-3 space-y-2.5 text-[14px] leading-[1.6] text-muted">
          <li>
            <strong className="font-medium text-ink">
              IRC &sect;6698 &amp; &sect;6699 (Pass-Through Returns):
            </strong>{" "}
            Inflation-adjusted to $245 (TY2024, Rev. Proc. 2023-34), $255
            (TY2025, Rev. Proc. 2024-40), and $260 (TY2026, Rev. Proc. 2025-32)
            per partner/shareholder per month for up to 12 months.
          </li>
          <li>
            <strong className="font-medium text-ink">
              IRC &sect;6651(a)(1) &amp; (a)(2) (Form 1120 &amp; Form 1040):
            </strong>{" "}
            5%/month Failure-to-File (reduced to 4.5%/month when combined with
            0.5%/month Failure-to-Pay under &sect;6651(c)(1)), capped at 25%
            each, with statutory &gt;60-day minimum penalties ($510/$525/$535).
          </li>
        </ul>
        <p className="mt-4 text-[13.5px] text-muted">
          Check your exact filing due dates in our{" "}
          <Link
            href="/form-7004-deadlines"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            Form 7004 Deadlines Calendar
          </Link>{" "}
          or{" "}
          <Link
            href="/form-4868"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            Form 4868 Guide
          </Link>
          .
        </p>
      </section>
    </ReferenceLayout>
  );
}
