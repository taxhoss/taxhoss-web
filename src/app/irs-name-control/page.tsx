import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import { NameControlChecker } from "@/components/NameControlChecker";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title:
    "IRS Business Name Control Lookup & 4-Character Rules (Form 7004 MeF)",
  description:
    "Free client-side IRS 4-character Business Name Control lookup tool and exact Form 7004 derivation rules for 'The', ampersands (&), hyphens (-), punctuation, LLC suffixes, and CP 575 verification.",
  alternates: {
    canonical: "/irs-name-control",
  },
  openGraph: {
    title: "IRS Business Name Control Lookup & 4-Character Rules",
    description:
      "Instant 4-character IRS Name Control lookup and derivation rules to prevent R0000-900-01 rejections when e-filing Form 7004.",
    url: `${SITE_CONFIG.url}/irs-name-control`,
  },
};

const EXAMPLES = [
  {
    legalName: "Juniper Supply LLC",
    nameControl: "JUNI",
    rule: "First 4 letters of legal name",
  },
  {
    legalName: "The Blue Oak LLC",
    nameControl: "BLUE",
    rule: "Drop leading 'The' when followed by 2+ words",
  },
  {
    legalName: "The Meadows",
    nameControl: "THEM",
    rule: "Keep 'The' when followed by only 1 word",
  },
  {
    legalName: "A.B.C. Holdings Inc.",
    nameControl: "ABCH",
    rule: "Strip periods and spaces; take next characters",
  },
  {
    legalName: "O'Reilly Ventures LLC",
    nameControl: "OREI",
    rule: "Strip apostrophes and punctuation",
  },
  {
    legalName: "A & B Construction LLC",
    nameControl: "A&BC",
    rule: "Strip spaces; keep '&' (valid character)",
  },
  {
    legalName: "Mid-West Logistics Corp",
    nameControl: "MID-",
    rule: "Keep '-' (valid character)",
  },
  {
    legalName: "11th Street Partners LLC",
    nameControl: "11TH",
    rule: "Numbers 0-9 are kept as-is",
  },
  {
    legalName: "QED",
    nameControl: "QED",
    rule: "Names under 4 characters are not padded",
  },
];

const FAQS = [
  {
    question: "Where can I find my official IRS Business Name Control?",
    answer:
      "Your Name Control is derived from the exact legal business name printed on your IRS Form CP 575 (original EIN Confirmation Letter) or IRS Letter 147C. If you lost both letters or recently changed your entity name, call the IRS Business & Specialty Tax Line at 1-800-829-4933 to confirm the exact 4-character Name Control on file.",
  },
  {
    question: "Why did my Form 7004 e-file get rejected with R0000-900-01?",
    answer:
      "IRS MeF rejection codes R0000-900-01 and R0000-901-01 mean the EIN and 4-character Name Control in the XML header do not match the IRS e-File database. Common causes include using a DBA / trade name instead of your legal IRS name, dropping or keeping 'The' incorrectly, or a typo in the EIN.",
  },
  {
    question: "Do I use my DBA (Doing Business As) name for the IRS Name Control?",
    answer:
      "No. Always use the legal entity name registered with the IRS on Form SS-4 / CP 575, never a DBA or marketing brand name.",
  },
  {
    question: "Are LLC or Inc suffixes included in the Name Control?",
    answer:
      "Only if the words before the suffix have fewer than 4 valid characters after removing spaces and punctuation (for example, 'AB LLC' derives 'ABLL'). Otherwise, the first 4 characters are already filled before the suffix.",
  },
];

export default function IrsNameControlPage() {
  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "TaxHoss IRS Business Name Control Lookup",
    url: `${SITE_CONFIG.url}/irs-name-control`,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    description:
      "Free client-side 4-character IRS Business Name Control lookup and Form 7004 MeF derivation tool.",
  };

  return (
    <ReferenceLayout
      currentPath="/irs-name-control"
      eyebrow="IRS Name Control"
      title="IRS 4-Character Business Name Control Lookup & Rules"
      summary="Every electronic IRS Form 7004 transmission must include a 1-to-4-character Business Name Control matching the IRS database for your EIN. Use the client-side lookup below to verify your Name Control and prevent R0000-900-01 rejections."
      lastUpdated="2026-12-10"
      faqs={FAQS}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />

      {/* Interactive Name Control Lookup */}
      <NameControlChecker />

      {/* Core Rules */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Core IRS MeF derivation rules
        </h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-muted">
          <li>
            <strong className="font-medium text-ink">
              Start with your IRS legal name (CP 575 / Form SS-4).
            </strong>{" "}
            Never derive from a DBA or trade name.
          </li>
          <li>
            <strong className="font-medium text-ink">
              Allowed characters only:
            </strong>{" "}
            Uppercase letters{" "}
            <code className="font-mono text-[13.5px] text-ink">A-Z</code>,
            digits <code className="font-mono text-[13.5px] text-ink">0-9</code>
            , ampersand{" "}
            <code className="font-mono text-[13.5px] text-ink">&amp;</code>, and
            hyphen <code className="font-mono text-[13.5px] text-ink">-</code>.
            Remove all spaces, periods, commas, apostrophes, slashes, and other
            symbols.
          </li>
          <li>
            <strong className="font-medium text-ink">
              Leading &ldquo;The&rdquo; rule:
            </strong>{" "}
            Omit a leading <code className="font-mono text-[13.5px] text-ink">The</code>{" "}
            when it is followed by <strong className="font-medium text-ink">two or more words</strong>{" "}
            (counting <code className="font-mono text-[13.5px] text-ink">LLC</code>{" "}
            or <code className="font-mono text-[13.5px] text-ink">Inc</code> as a
            word). Keep <code className="font-mono text-[13.5px] text-ink">The</code>{" "}
            only when followed by a single word (for example,{" "}
            <code className="font-mono text-[13.5px] text-ink">The Meadows</code>{" "}
            &rarr; <code className="font-mono text-[13.5px] text-ink">THEM</code>
            &mdash;the exact edge case caught by deterministic validation in our{" "}
            <Link
              href="/ai-tax-extension-benchmark"
              className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              TaxHoss ExtensionBench-20 AI Form 7004 accuracy study
            </Link>
            ).
          </li>
          <li>
            <strong className="font-medium text-ink">
              Take the first 4 remaining characters.
            </strong>{" "}
            If the legal name has fewer than 4 valid characters total, use all
            of them without padding.
          </li>
          <li>
            <strong className="font-medium text-ink">
              Partnerships formed from individual names:
            </strong>{" "}
            If a partnership&rsquo;s IRS-registered name is simply a list of
            partners&rsquo; full names (e.g., &ldquo;John Smith and Jane
            Doe&rdquo;), the IRS often assigns the first 4 letters of the first
            partner&rsquo;s <strong className="font-medium text-ink">last name</strong>{" "}
            (<code className="font-mono text-[13.5px] text-ink">SMIT</code>).
            Check your CP 575 letter to be certain.
          </li>
        </ol>
      </section>

      {/* Examples Table */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Valid Name Control examples
        </h2>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-[14.5px]">
            <thead>
              <tr className="border-b border-line text-[12.5px] font-medium text-muted">
                <th className="py-3 pr-4 text-left">Legal Entity Name</th>
                <th className="py-3 pr-4 text-left">Name Control</th>
                <th className="py-3 text-left">Rule Applied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {EXAMPLES.map((row) => (
                <tr key={row.legalName}>
                  <td className="py-3.5 pr-4 font-medium text-ink">
                    {row.legalName}
                  </td>
                  <td className="py-3.5 pr-4 font-mono font-medium text-accent">
                    {row.nameControl}
                  </td>
                  <td className="py-3.5 text-muted">{row.rule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Troubleshooting Rejections */}
      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          How to verify if your Name Control is rejected
        </h2>
        <p className="mt-2.5 text-muted">
          If an e-file transmission returns IRS rejection{" "}
          <code className="font-mono text-[13.5px] text-ink">R0000-900-01</code>{" "}
          or{" "}
          <code className="font-mono text-[13.5px] text-ink">R0000-901-01</code>
          , check these three items in order:
        </p>
        <ul className="mt-3.5 list-disc space-y-2 pl-5 text-muted">
          <li>
            Look at the top-left address block of your{" "}
            <strong className="font-medium text-ink">CP 575</strong> or{" "}
            <strong className="font-medium text-ink">Letter 147C</strong> to see
            the exact spelling and word order the IRS stored when issuing your
            EIN.
          </li>
          <li>
            If the business legally changed its name after receiving its EIN,
            the IRS may still retain the <strong className="font-medium text-ink">original</strong>{" "}
            Name Control until a name-change notice is processed.
          </li>
          <li>
            Call the IRS Business &amp; Specialty Tax Line at{" "}
            <span className="font-mono text-[13.5px] text-ink">
              1-800-829-4933
            </span>{" "}
            (authorized officer/partner) and ask for the 4-character Name
            Control on file.
          </li>
        </ul>
      </section>
    </ReferenceLayout>
  );
}
