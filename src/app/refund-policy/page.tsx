import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import type { FaqItem } from "@/components/FaqSection";
import { SITE_CONFIG } from "@/lib/config";
import { FORM_4868_PRICE_DISPLAY } from "@/lib/form4868";

export const metadata: Metadata = {
  title: "Refund & IRS Rejection Resolution Policy",
  description:
    "Clear, flat-fee refund and IRS MeF rejection policy for TaxHoss.com Form 7004 ($9) and Form 4868 ($5) electronic tax extensions: free resubmissions for rejections and full refunds before transmission.",
  alternates: {
    canonical: "/refund-policy",
  },
  openGraph: {
    title: "Refund & IRS Rejection Resolution Policy | TaxHoss",
    description:
      "Transparent TaxHoss refund rules: $0 charged in sandbox, free unlimited corrections for IRS MeF rejections, 100% refund before transmission or on duplicate-EIN rejection.",
    url: `${SITE_CONFIG.url}/refund-policy`,
  },
};

const POLICY_MATRIX = [
  {
    scenario: "Pre-launch sandbox previews (current)",
    refundEligibility: "No charge ($0.00)",
    detail:
      "Per IRS Pub. 3112, TaxHoss charges $0 during pre-launch sandbox testing. No payment method is billed until IRS MeF certification is live.",
  },
  {
    scenario: "IRS MeF rejection (e.g., R0000-900-01 Name Control mismatch)",
    refundEligibility: "Free correction & retransmission (or 100% refund if not retransmitted)",
    detail:
      "If the IRS rejects your filing for a fixable error (Name Control, typo, form code), you can correct and retransmit for free on the same paid filing—or request a 100% refund if you choose not to retransmit.",
  },
  {
    scenario: "Duplicate filing already accepted by IRS (R0000-932-02 / R0000-902-01)",
    refundEligibility: "100% full refund",
    detail:
      "If the IRS rejects your extension because an accepted extension is already on file for that EIN/SSN and tax year, we refund 100% of the filing fee upon request.",
  },
  {
    scenario: "Canceled before IRS MeF transmission",
    refundEligibility: "100% full refund",
    detail:
      "Unpaid 30-minute hosted review links expire automatically at zero cost. If you paid and contact support before MeF transmission occurs, we cancel and refund 100%.",
  },
  {
    scenario: "IRS Accepted filing (official IRS Submission ID & acceptance timestamp issued)",
    refundEligibility: "Non-refundable",
    detail:
      "Once the IRS officially accepts a Form 7004 or Form 4868 transmission, the service has been fully delivered and cannot be withdrawn or refunded (the IRS does not allow cancelling an accepted extension).",
  },
  {
    scenario: "Platform prepaid API credits (B2B)",
    refundEligibility: "Only deducted on accepted / transmitted filings",
    detail:
      "Prepaid API credits for AI accounting and tax platforms are never deducted for stateless validation calls or sandbox tests. Unused credits are refundable within 30 days of purchase.",
  },
];

const FAQS: FaqItem[] = [
  {
    question: "If the IRS rejects my Form 7004 or Form 4868, do I have to pay again?",
    answer:
      "No. TaxHoss includes free correction and retransmission for rejected filings (such as R0000-900-01 Business Name Control mismatches or R0000-500-01 SSN/Name Control typos). If you decide not to retransmit—or if the IRS reports an extension was already accepted (duplicate filing)—you are eligible for a 100% refund.",
  },
  {
    question: "Are there any subscriptions, auto-renewals, or hidden fees?",
    answer:
      "Never. TaxHoss charges a single flat fee per filing ($9 for Form 7004, $5 for Form 4868) with zero recurring subscriptions, zero account lock-in, and zero tax-prep upsells.",
  },
  {
    question: "How long do approved refunds take to process?",
    answer:
      "Approved refunds are issued back to your original Stripe / Apple Pay payment method within 2 business days (card issuers typically post the credit within 3–5 business days).",
  },
];

export default function RefundPolicyPage() {
  return (
    <ReferenceLayout
      currentPath="/refund-policy"
      eyebrow="Pillar II · Transparency & Trust"
      title="Refund & IRS Rejection Resolution Policy"
      summary={`Plain-English refund rules for TaxHoss.com Form 7004 (${SITE_CONFIG.priceDisplay} flat) and Form 4868 (${FORM_4868_PRICE_DISPLAY} flat) filings—zero subscriptions, free retransmission on IRS rejections, and 100% refunds if an extension is not accepted.`}
      lastUpdated="2026-12-11"
      datePublished="2026-12-11"
      faqs={FAQS}
    >
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Refund eligibility by filing outcome
        </h2>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-[13.5px]">
            <thead>
              <tr className="border-b border-line text-[12px] font-medium text-muted">
                <th className="py-3 pr-4 text-left">Filing Scenario</th>
                <th className="py-3 pr-4 text-left">Policy</th>
                <th className="py-3 text-left">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {POLICY_MATRIX.map((row) => (
                <tr key={row.scenario}>
                  <td className="py-3.5 pr-4 align-top font-medium text-ink">
                    {row.scenario}
                  </td>
                  <td className="py-3.5 pr-4 align-top font-medium text-accent">
                    {row.refundEligibility}
                  </td>
                  <td className="py-3.5 align-top text-muted">{row.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-[12px] border border-line bg-surface p-5 text-[14px] leading-[1.65] text-muted">
        <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-ink">
          How to request a refund or free rejection fix
        </h2>
        <p className="mt-2">
          Email{" "}
          <a
            href="mailto:support@taxhoss.com"
            className="font-mono text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            support@taxhoss.com
          </a>{" "}
          within 30 days of payment with your opaque{" "}
          <code className="font-mono text-[13px] text-ink">filing_id</code> and
          confirmation email address. Please{" "}
          <strong className="font-medium text-ink">
            never email your full SSN or full EIN
          </strong>
          —your opaque <code className="font-mono text-[13px] text-ink">filing_id</code>{" "}
          is all we need to locate your record.
        </p>
        <div className="mt-4 flex flex-wrap gap-4 text-[13.5px]">
          <Link
            href="/support"
            className="font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            Visit Support Center &rarr;
          </Link>
          <Link
            href="/status"
            className="text-muted underline decoration-line underline-offset-4 hover:text-ink"
          >
            Check Live Service &amp; IRS Status &rarr;
          </Link>
        </div>
      </section>
    </ReferenceLayout>
  );
}
