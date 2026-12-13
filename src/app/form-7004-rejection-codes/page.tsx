import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import type { FaqItem } from "@/components/FaqSection";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Form 7004 Rejection Codes & 5-Day Perfection",
  description:
    "IRS Form 7004 MeF rejection codes (R0000-901-01, R0000-900-01, R0000-194, F7004-905-01), JSON recovery fixes, Pub. 4163 5-day perfection period, and CP 575 vs. 147C.",
  alternates: {
    canonical: "/form-7004-rejection-codes",
  },
  openGraph: {
    title: "Form 7004 Rejection Codes & 5-Day Perfection | TaxHoss",
    description:
      "Complete IRS Form 7004 MeF rejection code lookup table, deterministic remediation steps, 5-calendar-day perfection rules, and CP 575 verification.",
    url: `${SITE_CONFIG.url}/form-7004-rejection-codes`,
  },
};

const REJECTION_ROWS = [
  {
    code: "R0000-901-01",
    meaning: "Filer's EIN & Business Name Control Mismatch (e-File Database)",
    cause:
      "The 9-digit EIN and 4-character BusinessNameControlTxt in the Return Header do not match the IRS e-File database—often caused by using a DBA or an unprocessed legal name change.",
    fix: "Verify the exact legal name on IRS Notice CP 575 or Letter 147C (never a DBA), re-derive the 4-character Name Control, and re-run pre-flight checks.",
    jsonExample:
      '{"entity_name":"The Blue Oak LLC","name_control":"BLUE","source_doc":"CP575"}',
  },
  {
    code: "R0000-900-01",
    meaning: "Return Type / EIN Filing Requirement Mismatch",
    cause:
      "The return type indicated in the return header does not match the return type established with the IRS for that EIN (e.g., filing Form 1120-S when the IRS master file shows Form 1120).",
    fix: "Confirm IRS entity classification (Form SS-4, Form 2553 S-Corp approval, or Form 8832) and verify Part I Return Code (09, 25, or 12).",
    jsonExample:
      '{"ein":"84-2917345","form_code":"25","classification":"1120-S"}',
  },
  {
    code: "R0000-194 / R0000-932-02",
    meaning: "Duplicate Form 7004 Submission",
    cause:
      "The IRS has already accepted an electronic Form 7004 for this EIN, return type, and tax period ending date.",
    fix: "Do not retransmit. Retrieve the prior accepted 20-digit IRS MeF Submission ID from your records or verify whether a CPA or partner already filed the extension.",
    jsonExample:
      '{"action":"halt_retransmit","reason":"already_accepted_for_period"}',
  },
  {
    code: "F7004-905-01",
    meaning: "Form 7004 Line 1 Return Code Mismatch",
    cause:
      "Form 7004 Line 1 ExtensionReturnCd does not match the return type established with the IRS for the EIN (e.g., filing Code 09 for an S-Corp or filing Form 7004 for a default domestic SMLLC).",
    fix: "Confirm IRS entity classification and tax period begin/end dates. Route default domestic SMLLCs to Form 4868 instead of Form 7004.",
    jsonExample:
      '{"form_code":"25","tax_period_begin":"2026-01-01","tax_period_end":"2026-12-31"}',
  },
  {
    code: "X0000-005",
    meaning: "XML Schema Validation Failure (EIN / Address / Date / Length)",
    cause:
      "Invalid EIN format, street address exceeding 35 characters, city exceeding 22 characters, invalid 2-letter state code, malformed ZIP, or ISO date format error.",
    fix: "Verify the 9-digit EIN against CP 575, abbreviate street/suite lines to <=35 chars (use AddressLine2Txt if needed), cap city at <=22 chars, and format ZIP as 5 or 9 digits.",
    jsonExample:
      '{"street":"410 Congress Ave Ste 200","city":"Austin","state":"TX","zip":"78701"}',
  },
];

const FAQS: FaqItem[] = [
  {
    question: "How many days do I have to fix a rejected Form 7004 e-file?",
    answer:
      "Under IRS Publication 4163, rejected electronic extensions (Form 7004 and Form 4868) filed on or before the due date receive a 5-calendar-day perfection period to correct and retransmit electronically—or file on paper with a copy of the rejection notice—to retain the original timely filing date.",
  },
  {
    question: "Why do full business returns get 10 days while Form 7004 only gets 5 days?",
    answer:
      "IRS Pub. 4163 explicitly sets different perfection windows by transmission category: rejected corporate, partnership, and S-Corporation returns (Forms 1120, 1065, 1120-S) receive a 10-calendar-day perfection period, while rejected extension requests (Forms 7004, 4868, 8868) receive only 5 calendar days.",
  },
  {
    question: "Can I test Form 7004 rejection recovery before filing?",
    answer:
      "Yes. TaxHoss provides a free, zero-PII Pre-Flight Checker and stateless REST/MCP sandbox that validates EIN prefixes, derives IRS 4-character Name Controls, enforces MeF address lengths, and simulates R0000-901-01 and duplicate-filing rejections. TaxHoss is currently in pre-launch pending IRS MeF certification.",
  },
];

export default function Form7004RejectionCodesPage() {
  return (
    <ReferenceLayout
      currentPath="/form-7004-rejection-codes"
      eyebrow="Rejection Codes & 5-Day Perfection"
      title="IRS Form 7004 MeF Rejection Codes & 5-Day Perfection Period"
      summary="Deterministic lookup table for IRS Modernized e-File (MeF) Form 7004 rejection codes, JSON recovery payloads, IRS Pub. 4163 5-day perfection rules, and CP 575 vs. Letter 147C verification."
      lastUpdated="2026-12-13"
      datePublished="2026-12-11"
      parentBreadcrumb={{
        label: "Information Hub — Extensions",
        href: "/information-hub/extensions",
      }}
      takeaway="Confirm your exact CP 575 or Letter 147C legal name before filing, and retransmit within 5 calendar days if IRS MeF rejects your extension."
      wide
      faqs={FAQS}
    >
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Top IRS Form 7004 MeF Rejection Codes &amp; Deterministic Fixes
        </h2>
        <p className="mt-2.5 text-muted">
          When an electronic Form 7004 is rejected by IRS Modernized e-File
          (MeF), the acknowledgment XML returns a structured rule code. Use this
          table to diagnose the exact root cause and apply a deterministic fix
          before retransmitting.
        </p>

        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full min-w-[760px] border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">MeF Code</th>
                <th className="px-4 py-3">Exact IRS Meaning</th>
                <th className="px-4 py-3">Root Cause</th>
                <th className="px-4 py-3">Deterministic Fix</th>
                <th className="px-4 py-3">JSON Recovery Example</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {REJECTION_ROWS.map((row) => (
                <tr key={row.code} className="align-top">
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[12.5px] font-medium text-accent">
                    {row.code}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-ink">
                    {row.meaning}
                  </td>
                  <td className="px-4 py-3.5 text-muted">{row.cause}</td>
                  <td className="px-4 py-3.5 text-ink/85">{row.fix}</td>
                  <td className="px-4 py-3.5">
                    <code className="block max-w-[230px] break-all rounded bg-surface px-2 py-1.5 font-mono text-[11.5px] text-ink">
                      {row.jsonExample}
                    </code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-[13.5px] text-muted">
          Catch these issues before transmitting with our{" "}
          <Link
            href="/form-7004-checker"
            className="font-medium text-accent hover:underline"
          >
            Free Form 7004 Pre-Flight Checker
          </Link>
          ,{" "}
          <Link
            href="/irs-name-control"
            className="font-medium text-accent hover:underline"
          >
            IRS Name Control Lookup
          </Link>
          , or{" "}
          <Link
            href="/form-7004-api"
            className="font-medium text-accent hover:underline"
          >
            live validation &amp; sandbox API
          </Link>
          .
        </p>
      </section>

      <section id="5-day-perfection-period" className="scroll-mt-10">
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          IRS Pub. 4163: 5-Calendar-Day Perfection Period (Extensions vs. Full Returns)
        </h2>
        <p className="mt-2.5 text-muted">
          Under{" "}
          <a
            href="https://www.irs.gov/pub/irs-pdf/p4163.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            IRS Publication 4163
          </a>
          , an electronic transmission rejected on or before the filing deadline
          is not automatically late—provided it is corrected and accepted within
          the IRS perfection period. However, extensions have a shorter window
          than full business income tax returns:
        </p>

        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">Filing Type</th>
                <th className="px-4 py-3">Perfection Window</th>
                <th className="px-4 py-3">Day Counting Rule</th>
                <th className="px-4 py-3">Fallback if E-File Still Rejects</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr>
                <td className="px-4 py-3.5 font-medium text-ink">
                  Extensions (Form 7004, Form 4868, Form 8868)
                </td>
                <td className="px-4 py-3.5 font-mono font-semibold text-amber-ink">
                  5 calendar days
                </td>
                <td className="px-4 py-3.5 text-muted">
                  Strictly 5 calendar days from the IRS rejection date—not
                  extended for weekends, legal holidays, or end-of-year cutover
                  per IRS Pub. 4163.
                </td>
                <td className="px-4 py-3.5 text-muted">
                  Mail paper Form 7004 postmarked within 5 days with a copy of
                  the electronic rejection notice attached.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3.5 font-medium text-ink">
                  Full Business Returns (Forms 1065, 1120-S, 1120)
                </td>
                <td className="px-4 py-3.5 font-mono text-ink">
                  10 calendar days
                </td>
                <td className="px-4 py-3.5 text-muted">
                  Calendar days from the initial IRS rejection date for timely
                  transmitted business income tax returns.
                </td>
                <td className="px-4 py-3.5 text-muted">
                  Paper-file within 10 calendar days with rejection
                  documentation per IRS Pub. 4163.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="cp-575-vs-147c" className="scroll-mt-10">
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          CP 575 vs. Letter 147C: Verifying Legal Name &amp; EIN Before Retransmitting
        </h2>
        <p className="mt-2.5 text-muted">
          Because <code className="font-mono text-[13px]">R0000-901-01</code>{" "}
          accounts for the majority of Form 7004 Name Control rejections, always
          verify the entity&apos;s exact legal name from an official IRS
          master-file document rather than a state DBA or invoice header:
        </p>

        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">Document</th>
                <th className="px-4 py-3">What It Is</th>
                <th className="px-4 py-3">Reliable for IRS Name Control?</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr>
                <td className="px-4 py-3.5 font-medium text-ink">
                  IRS Notice CP 575
                </td>
                <td className="px-4 py-3.5 text-muted">
                  Original EIN assignment notice issued once when the EIN was
                  created. Cannot be reissued by the IRS.
                </td>
                <td className="px-4 py-3.5 font-medium text-accent">
                  Yes (Primary source unless name was later amended with IRS)
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3.5 font-medium text-ink">
                  IRS Letter 147C
                </td>
                <td className="px-4 py-3.5 text-muted">
                  Official EIN verification letter issued upon calling the IRS
                  Business &amp; Specialty Tax Line (800-829-4933); can be faxed
                  same-day.
                </td>
                <td className="px-4 py-3.5 font-medium text-accent">
                  Yes (Reflects current IRS Business Master File record)
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3.5 font-medium text-ink">
                  State DBA / Bank Statement
                </td>
                <td className="px-4 py-3.5 text-muted">
                  Trade name or commercial account title often omitting legal
                  prefixes or suffixes.
                </td>
                <td className="px-4 py-3.5 text-muted">
                  No — common trigger for R0000-901-01 mismatches
                </td>
              </tr>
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
            <a
              href="https://www.irs.gov/pub/irs-pdf/p4163.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              IRS Publication 4163 — Modernized e-File (MeF) Information
            </a>
          </li>
          <li>
            &bull;{" "}
            <a
              href="https://www.irs.gov/businesses/small-businesses-self-employed/employer-identification-number"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              IRS Lost or Misplaced EIN (CP 575 &amp; Letter 147C)
            </a>
          </li>
          <li>
            &bull;{" "}
            <Link
              href="/information-hub/extensions#rejection-codes"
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
