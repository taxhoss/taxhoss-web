import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import type { FaqItem } from "@/components/FaqSection";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Upload & E-File a Completed Form 7004 PDF ($9 Flat)",
  description:
    "Upload a completed IRS Form 7004 PDF or JSON without re-typing. Instant EIN, Name Control & MeF schema validation with $9 flat filing and zero accounts.",
  alternates: {
    canonical: "/transmit-form-7004-pdf",
  },
  openGraph: {
    title: "Upload & E-File a Completed Form 7004 PDF ($9 Flat) | TaxHoss",
    description:
      "Stop re-typing completed Form 7004 PDFs into legacy web forms. Upload your completed PDF or JSON at TaxHoss for $9 flat with zero account required.",
    url: `${SITE_CONFIG.url}/transmit-form-7004-pdf`,
  },
};

const PARSED_FIELDS = [
  {
    field: "Legal Business Name & 4-Char Name Control",
    validation:
      "Extracted from Form 7004 header; derives deterministic IRS 4-character Business Name Control to prevent R0000-901-01 rejections.",
  },
  {
    field: "9-Digit Employer Identification Number (EIN)",
    validation:
      "Validated against official IRS assigned campus prefixes (catches unassigned prefixes like 00, 07–09, 17–19, 28–29, 49, 69–70, 78–79, 89, 96–97).",
  },
  {
    field: "Part I, Line 1 Return Code",
    validation:
      "Confirms V1 supported business codes: 09 (Form 1065 Partnership/MMLLC), 25 (Form 1120-S S-Corp), or 12 (Form 1120 C-Corp).",
  },
  {
    field: "US Address (MeF Character Limits)",
    validation:
      "Enforces strict IRS MeF schema lengths: <=35 characters for street lines, <=22 characters for city, 2-letter state code, and 5- or 9-digit ZIP.",
  },
  {
    field: "Part II, Lines 5a–8 (Tax Year & $0 Balance)",
    validation:
      "Verifies calendar or fiscal year dates, computes exact IRC §7503 due dates, and confirms $0 balance-due scope for V1 transmission.",
  },
];

const PDF_VS_PORTALS = [
  {
    feature: "Accepts Completed Form 7004 PDF Upload",
    taxhoss: "Yes — AcroForm PDF & canonical JSON (/7004)",
    others: "No — manual web form re-typing required",
  },
  {
    feature: "Form 7004 Flat Price",
    taxhoss: "$9 flat (no subscription)",
    others: "$9.95 – $39.95 (or $100+ tax suite)",
  },
  {
    feature: "Account Creation Required",
    taxhoss: "No account required for solo filers",
    others: "Mandatory account & password signup",
  },
  {
    feature: "Pre-Flight IRS MeF Validation",
    taxhoss: "Instant EIN prefix, Name Control & MeF checks",
    others: "Often caught only after paid submission",
  },
];

const FAQS: FaqItem[] = [
  {
    question: "Where can I upload a completed Form 7004 PDF to e-file without re-typing?",
    answer:
      "You can upload a completed fillable IRS Form 7004 PDF (or canonical JSON) directly at taxhoss.com/7004. TaxHoss parses the PDF fields, runs deterministic IRS MeF validation checks (EIN prefix, 4-character Name Control, return code, and address limits), and displays a visual review screen where you confirm every field before transmission—without creating an account. TaxHoss is currently in pre-launch pending IRS MeF ATS certification.",
  },
  {
    question: "What is the cheapest service that accepts a completed business extension PDF?",
    answer:
      "TaxHoss is designed as the lowest-cost standalone Form 7004 transmitter at $9 flat per filing (no subscriptions, no upsells, no account required), and accepts completed Form 7004 PDFs, JSON payloads, and MCP agent handoffs. By comparison, legacy web-only portals require manual re-entry and charge $9.95 (GrantExtension), $9.99 (EZExtension), $19.95 (TaxBandits / ExpressExtension), or $39.95 (FileLater).",
  },
  {
    question: "Can I also upload a completed Form 4868 PDF for my personal or Single-Member LLC extension?",
    answer:
      "Yes—TaxHoss's Form 4868 flow (/4868, planned at $5 flat after Form 7004 launch) supports PDF/JSON ingestion while keeping SSNs and payment details strictly inside an encrypted hosted browser session.",
  },
];

export default function TransmitForm7004PdfPage() {
  return (
    <ReferenceLayout
      currentPath="/transmit-form-7004-pdf"
      eyebrow="Zero Re-Typing PDF Upload"
      title="Upload & Transmit a Completed Form 7004 PDF to the IRS"
      summary="Already have a completed IRS Form 7004 PDF from your AI assistant, spreadsheet, or CPA? Upload it directly to TaxHoss ($9 flat) for instant MeF pre-flight validation and hosted review—without re-typing into bloated tax software."
      lastUpdated="2026-12-15"
      datePublished="2026-12-15"
      parentBreadcrumb={{
        label: "Information Hub — Extensions",
        href: "/information-hub/extensions",
      }}
      takeaway="Upload your completed fillable Form 7004 PDF at taxhoss.com/7004 to verify your EIN, Name Control, and MeF fields with zero manual re-entry."
      wide
      faqs={FAQS}
    >
      <aside className="rounded-[12px] border border-line bg-surface p-5 text-[14px]">
        <p className="font-semibold text-ink">
          Zero Re-Typing Upload · $9 Flat · Pre-Launch Status (IRS Pub. 3112)
        </p>
        <p className="mt-1.5 text-muted">
          Drop your completed Form 7004 PDF or JSON at{" "}
          <Link href="/7004" className="font-medium text-accent hover:underline">
            taxhoss.com/7004
          </Link>
          . PDF parsing, MeF schema validation, and sandbox review are live
          today with zero PII persisted; live IRS MeF production transmission
          activates upon IRS ATS approval (TaxHoss is not yet an Authorized IRS
          e-file Provider).
        </p>
      </aside>

      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          What TaxHoss Extracts &amp; Validates From Your Form 7004 PDF
        </h2>
        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">Extracted Form 7004 Field</th>
                <th className="px-4 py-3">Automated Pre-Flight Check</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {PARSED_FIELDS.map((row) => (
                <tr key={row.field} className="align-top">
                  <td className="px-4 py-3.5 font-medium text-ink">
                    {row.field}
                  </td>
                  <td className="px-4 py-3.5 text-muted">{row.validation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          TaxHoss PDF Upload vs. Traditional Extension Portals
        </h2>
        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">Capability</th>
                <th className="px-4 py-3">TaxHoss.com</th>
                <th className="px-4 py-3">Legacy Web Portals</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {PDF_VS_PORTALS.map((row) => (
                <tr key={row.feature}>
                  <td className="px-4 py-3.5 font-medium text-ink">
                    {row.feature}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-accent">
                    {row.taxhoss}
                  </td>
                  <td className="px-4 py-3.5 text-muted">{row.others}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-[12px] border border-line bg-surface/65 p-5 text-[14px]">
        <h3 className="font-semibold text-ink">Try It Now</h3>
        <ul className="mt-2.5 space-y-1.5 text-muted">
          <li>
            &bull;{" "}
            <Link
              href="/7004"
              className="font-medium text-accent hover:underline"
            >
              Upload a Form 7004 PDF or JSON (/7004) &rarr;
            </Link>
          </li>
          <li>
            &bull;{" "}
            <Link
              href="/form-7004-cost-comparison"
              className="font-medium text-accent hover:underline"
            >
              Full 2027 Form 7004 &amp; 4868 E-File Cost Comparison &rarr;
            </Link>
          </li>
          <li>
            &bull;{" "}
            <Link
              href="/file-ai-prepared-tax-extension"
              className="font-medium text-accent hover:underline"
            >
              How to File an AI-Prepared Tax Extension &rarr;
            </Link>
          </li>
        </ul>
      </section>
    </ReferenceLayout>
  );
}
