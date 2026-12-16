import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ReviewerBanner } from "@/components/ReviewerBanner";
import {
  ExtensionsHubClient,
  type ExtensionCluster,
} from "@/components/ExtensionsHubClient";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "IRS Tax Extension Reference — Form 7004 & 4868",
  description:
    "20 CPA-reviewed IRS Form 7004 & Form 4868 extension topics: MeF rejection codes, 5-day perfection period, 50-state rules, penalties, and AI filing specs.",
  alternates: {
    canonical: "/information-hub/extensions",
  },
  openGraph: {
    title: "IRS Tax Extension Reference — Form 7004 & 4868 | TaxHoss",
    description:
      "CPA-reviewed IRS extension preparation and filing reference covering Form 7004, Form 4868, MeF rejection prevention, 50-state conformity, and AI transmission workflows.",
    url: `${SITE_CONFIG.url}/information-hub/extensions`,
  },
};

const EXTENSION_CLUSTERS: ExtensionCluster[] = [
  {
    id: "rejection-prevention",
    shortLabel: "Rejections & MeF Rules",
    title: "IRS Rejection Prevention & MeF Approval Rules",
    items: [
      {
        id: "rejection-codes",
        question:
          "1. What are the most common IRS Form 7004 MeF rejection codes (R0000-901-01, R0000-900-01, R0000-194, F7004-905-01) and how do you fix them?",
        supportStatus: "Supported",
        supportNote: "Free stateless pre-flight validation & sandbox recovery live today",
        answer:
          "The most frequent IRS Modernized e-File (MeF) Form 7004 rejections are R0000-901-01 (Filer's EIN and 4-character Business Name Control mismatch against the IRS e-File database), R0000-900-01 (return type in the return header does not match the return type established with the IRS for the EIN), R0000-194 / R0000-932-02 (duplicate submission—an accepted extension for that EIN, return type, and tax period is already on file), F7004-905-01 (Form 7004 Line 1 ExtensionReturnCd does not match the return type established with the IRS for the EIN), and X0000-005 (XML schema/field-length error). To remediate deterministically: confirm the exact legal name on IRS Notice CP 575 or Letter 147C (never a DBA), re-derive the 4-character Name Control, verify Part I Return Code (09 for 1065, 25 for 1120-S, 12 for 1120), enforce MeF address limits (35-char street / 22-char city), and check for an existing accepted Submission ID before retransmitting.",
        takeaway:
          "Verify your exact legal name on CP 575 or Letter 147C and run a pre-flight check before filing to prevent R0000-901-01 mismatches.",
        links: [
          {
            label: "Read full guide & rejection table",
            href: "/form-7004-rejection-codes",
          },
          { label: "Free Pre-Flight Checker", href: "/form-7004-checker" },
          { label: "IRS Name Control Lookup", href: "/irs-name-control" },
        ],
        sources: [
          {
            label: "IRS Form 7004 Instructions",
            href: "https://www.irs.gov/instructions/i7004",
          },
          {
            label: "IRS Pub. 4163 (MeF Guide)",
            href: "https://www.irs.gov/pub/irs-pdf/p4163.pdf",
          },
        ],
      },
      {
        id: "5-day-perfection",
        question:
          "2. How does the IRS 5-day e-file perfection period work if a Form 7004 or Form 4868 is rejected?",
        answer:
          "Under IRS Publication 4163 (Modernized e-File Information for Authorized IRS e-File Providers), when an electronically transmitted extension (Form 7004 or Form 4868) filed on or before the original due date is rejected by IRS MeF, the taxpayer receives a 5-calendar-day perfection period to correct and retransmit electronically (or mail a paper extension with a copy of the rejection notice). Note the distinction: full business income tax returns (Forms 1065, 1120-S, 1120) receive a 10-calendar-day perfection period, whereas extensions receive only 5 calendar days. If accepted within the 5-day window, the IRS treats the extension as timely filed as of the original transmission date.",
        takeaway:
          "Check your IRS acknowledgment immediately after filing and retransmit—or mail paper Form 7004—within 5 calendar days if rejected.",
        links: [
          {
            label: "Read full rejection & 5-day perfection guide",
            href: "/form-7004-rejection-codes#5-day-perfection-period",
          },
          { label: "2027 Form 7004 Deadlines", href: "/form-7004-deadlines" },
        ],
        sources: [
          {
            label: "IRS Pub. 4163 (Perfection Period)",
            href: "https://www.irs.gov/pub/irs-pdf/p4163.pdf",
          },
        ],
      },
      {
        id: "form-7004-blueprint",
        question:
          "3. What is the complete line-by-line preparation blueprint for IRS Form 7004 (Part I and Part II)?",
        supportStatus: "Supported",
        supportNote: "Form 7004 ($9 flat at launch; Codes 09, 25, 12; pending IRS MeF cert)",
        answer:
          "Form 7004 requires exact header and part-level fields: Legal Name (matching IRS CP 575/147C records), 9-digit EIN (with a valid IRS campus prefix), domestic or foreign address within MeF character limits (35 characters max for street, 22 characters max for city, 2-letter state code, 5- or 9-digit ZIP), Part I Line 1 (2-digit return code: 09 for Form 1065, 25 for Form 1120-S, 12 for Form 1120), Part II Lines 2–4 (foreign corporation and consolidated group checkboxes where applicable), Line 5a (calendar year or fiscal begin/end dates), Line 5b (short-year reason checkbox if applicable), Line 6 (tentative total tax), Line 7 (total payments and refundable credits), and Line 8 (balance due, Line 6 minus Line 7). Form 7004 requires no taxpayer signature.",
        takeaway:
          "Confirm your Part I code (09, 25, or 12), 35-character street limit, and 22-character city limit before generating a Form 7004.",
        links: [
          { label: "Form 7004 Return Codes (09, 12, 25)", href: "/form-7004-codes" },
          { label: "Inspect OpenAPI 3.1 Schema", href: "/openapi.json", external: true },
        ],
        sources: [
          {
            label: "IRS About Form 7004",
            href: "https://www.irs.gov/forms-pubs/about-form-7004",
          },
          {
            label: "Instructions for Form 7004",
            href: "https://www.irs.gov/instructions/i7004",
          },
        ],
      },
      {
        id: "fiscal-short-year",
        question:
          "4. How do fiscal-year and short-year Form 7004 rules work on Lines 5a and 5b?",
        answer:
          "For non-calendar fiscal years or short tax years (such as a newly formed LLC, dissolved entity, mid-year S-Corp election, or accounting period change), Form 7004 Part II Line 5a must specify exact beginning and ending tax-period dates, and Line 5b requires checking the applicable short-year reason (Initial return, Final return, Change in accounting period, Consolidated return to be filed, or Other). Under IRC §6072, partnerships (Form 1065) and S-Corporations (Form 1120-S) file by the 15th day of the 3rd month after the tax year closes, while C-Corporations (Form 1120) file by the 15th day of the 4th month (note: the special June 30 fiscal-year C-Corporation 3rd-month due date and 7-month extension rule applied only to tax years beginning before January 1, 2026; for tax years beginning after December 31, 2025, June 30 C-Corporations follow the standard 4th-month due date and 6-month extension).",
        takeaway:
          "Enter exact tax-year start and end dates on Line 5a and check the matching short-year reason box on Line 5b.",
        links: [
          { label: "Fiscal & IRC §7503 Deadline Rules", href: "/form-7004-deadlines" },
        ],
        sources: [
          {
            label: "Instructions for Form 7004 (Lines 5a & 5b)",
            href: "https://www.irs.gov/instructions/i7004",
          },
        ],
      },
      {
        id: "cp-575-letter-147c",
        question:
          "5. CP 575 vs. Letter 147C: How do you verify an exact IRS legal name and EIN before e-filing?",
        answer:
          "IRS MeF validates every Form 7004 against the exact entity name stored in the IRS Business Master File (BMF)—not a trade name, DBA, or bank account label. The two authoritative IRS source documents are Notice CP 575 (the original EIN assignment letter issued upon registration) and Letter 147C (the official EIN Verification Letter the IRS faxes or mails when a CP 575 is lost). Always derive the 4-character Business Name Control from the exact legal name printed on CP 575 or Letter 147C to avoid R0000-901-01 rejections.",
        takeaway:
          "Pull your legal name from Notice CP 575 or call the IRS at 800-829-4933 for a same-day Letter 147C before filing.",
        links: [
          {
            label: "CP 575 vs. Letter 147C checklist",
            href: "/form-7004-rejection-codes#cp-575-vs-147c",
          },
          { label: "IRS Name Control Lookup Tool", href: "/irs-name-control" },
        ],
        sources: [
          {
            label: "IRS Lost or Misplaced EIN Guidance",
            href: "https://www.irs.gov/businesses/small-businesses-self-employed/employer-identification-number",
          },
        ],
      },
    ],
  },
  {
    id: "entity-routing",
    shortLabel: "Entity Routing",
    title: "Entity Classification & Form-Routing Edge Cases",
    items: [
      {
        id: "llc-decision-matrix",
        question:
          "6. LLC Tax Extension Decision Matrix: How do SMLLCs, MMLLCs, S-Corps, C-Corps, and late Form 2553 elections route?",
        supportStatus: "Supported",
        supportNote: "Form 7004 Codes 09, 25, 12 ($9 flat); Form 4868 planned ($5 flat)",
        answer:
          "IRS extension form selection follows federal tax classification—not state LLC status. A default domestic Single-Member LLC (SMLLC) is a disregarded entity reported on Schedule C of Form 1040 and uses Form 4868 (due April 15). A default Multi-Member LLC (MMLLC) files Form 1065 and uses Form 7004 Code 09 (due March 15). An LLC electing S-Corporation status (Form 2553) files Form 1120-S and uses Form 7004 Code 25 (due March 15). An LLC electing C-Corporation status (Form 8832) files Form 1120 and uses Form 7004 Code 12 (due April 15). Spouses who wholly own an LLC as community property in a community property state may treat it as a disregarded entity under Rev. Proc. 2002-69 (reported on Schedule C with Form 4868; note that an IRC §761(f) Qualified Joint Venture election is not available to a state-law LLC), while late S-Corp elections generally align the extension with the intended return type while preserving Rev. Proc. 2013-30 relief.",
        takeaway:
          "Match your extension to federal tax classification—Form 4868 for default domestic SMLLCs, and Form 7004 for partnerships, S-Corps, and C-Corps.",
        links: [
          { label: "Form 7004 vs. Form 4868 Guide", href: "/form-7004-vs-4868" },
          { label: "Supported Business Forms", href: "/forms" },
        ],
        sources: [
          {
            label: "IRS LLC Filing as a Corporation or Partnership",
            href: "https://www.irs.gov/businesses/small-businesses-self-employed/llc-filing-as-a-corporation-or-partnership",
          },
        ],
      },
      {
        id: "form-4868-guide",
        question:
          "7. How does Form 4868 work for individuals, sole proprietors, and Single-Member LLCs?",
        supportStatus: "Planned",
        supportNote: "Form 4868 ($5 flat, no subscription) planned next after Form 7004 launch",
        answer:
          "IRS Form 4868 (Application for Automatic Extension of Time To File U.S. Individual Income Tax Return) grants an automatic 6-month filing extension for Form 1040 filers—including sole proprietors and default domestic Single-Member LLCs reporting on Schedule C—moving the April 15 deadline to October 15. Taxpayers can either e-file Form 4868 (including with $0 tax due) or obtain an automatic extension without filing Form 4868 by submitting an electronic extension payment via IRS Direct Pay or EFTPS designated specifically for Form 4868. TaxHoss launches with Form 7004 ($9 flat) first, with Form 4868 ($5 flat) planned next.",
        takeaway:
          "Pay estimated tax via IRS Direct Pay marked 'Extension' by April 15, or e-file a $0 Form 4868 for formal acceptance proof.",
        links: [
          { label: "Read full Form 4868 guide & penalty table", href: "/form-4868" },
          { label: "Compare Form 7004 vs. Form 4868", href: "/form-7004-vs-4868" },
        ],
        sources: [
          {
            label: "IRS About Form 4868",
            href: "https://www.irs.gov/forms-pubs/about-form-4868",
          },
          {
            label: "IRS Direct Pay",
            href: "https://www.irs.gov/payments/direct-pay-with-bank-account",
          },
        ],
      },
      {
        id: "form-5472-smllc",
        question:
          "8. What are the extension rules for Foreign-Owned Single-Member LLCs (Form 5472 + Pro Forma Form 1120)?",
        supportStatus: "Not Supported",
        supportNote:
          "TaxHoss V1 covers domestic Form 1065/1120-S/1120; foreign-owned SMLLC pro forma 1120 filings must be submitted by paper/fax per IRS Form 5472 rules",
        answer:
          "Foreign-owned U.S. disregarded Single-Member LLCs are a critical exception to the standard SMLLC rule. Under Treas. Reg. §1.6038A-1 and §301.7701-2(c)(2)(vi), a foreign-owned SMLLC is treated as a domestic corporation solely for IRC §6038A reporting and must file Form 5472 attached to a pro forma Form 1120 by April 15 (calendar year). To extend that deadline 6 months to October 15, the entity must file Form 7004 with Return Code 12 (Form 1120)—never Form 4868. Missing Form 5472 or a valid Form 7004 extension carries an automatic $25,000 penalty per form under IRC §6038A(d). Because foreign-owned SMLLCs typically cannot e-file pro forma Form 1120/5472 and require special 'Foreign-owned U.S. DE' header handling, TaxHoss V1 does not transmit these filings.",
        takeaway:
          "File Form 7004 Code 12 marked 'Foreign-owned U.S. DE' via the IRS Form 5472 fax or mail unit by April 15.",
        links: [
          {
            label: "Read full Foreign-Owned LLC Form 7004 / 5472 guide",
            href: "/foreign-owned-llc-form-7004-5472",
          },
        ],
        sources: [
          {
            label: "IRS About Form 5472",
            href: "https://www.irs.gov/forms-pubs/about-form-5472",
          },
          {
            label: "IRS Instructions for Form 5472",
            href: "https://www.irs.gov/instructions/i5472",
          },
        ],
      },
      {
        id: "form-1041-deadline",
        question:
          "9. How do Trust and Estate extensions (Form 1041) differ from the standard 6-month Form 7004 rule?",
        supportStatus: "Not Supported",
        supportNote: "Form 1041 (Codes 03, 04, and 05) is not supported in TaxHoss V1",
        answer:
          "While most business returns extended on Form 7004 receive a 6-month automatic extension, estates (other than bankruptcy estates) filing Form 1041 under Part I Return Code 04 and trusts filing Form 1041 under Return Code 05 receive only a 5½-month automatic extension—moving a calendar-year April 15 deadline to September 30, not October 15. By contrast, Form 1041 bankruptcy estates use Return Code 03 and receive a full 6-month extension (to October 15). TaxHoss V1 focuses exclusively on Codes 09 (1065), 25 (1120-S), and 12 (1120) and does not transmit Form 1041 extensions.",
        takeaway:
          "Calendar September 30—not October 15—for 5½-month Form 1041 extensions (Code 04 estates and Code 05 trusts); bankruptcy estates use Code 03 for 6 months.",
        links: [{ label: "2027 Extension Calendar", href: "/form-7004-deadlines" }],
        sources: [
          {
            label: "IRS About Form 1041",
            href: "https://www.irs.gov/forms-pubs/about-form-1041",
          },
          {
            label: "Instructions for Form 7004 (Code 05)",
            href: "https://www.irs.gov/instructions/i7004",
          },
        ],
      },
      {
        id: "form-8868-nonprofits",
        question:
          "10. When must a nonprofit or tax-exempt organization use Form 8868 instead of Form 7004?",
        supportStatus: "Not Supported",
        supportNote: "Tax-exempt Form 8868 extensions are not supported in TaxHoss V1",
        answer:
          "Tax-exempt organizations filing Form 990, 990-EZ, 990-PF, 990-T, or related exempt-organization returns must request an extension using IRS Form 8868—never Form 7004. For calendar-year nonprofits, Form 990 and Form 8868 are due May 15 (the 15th day of the 5th month after tax year-end), granting an automatic 6-month extension to November 15. Routing a 501(c)(3) to Form 7004 produces an invalid extension. TaxHoss does not currently support Form 8868 transmission.",
        takeaway:
          "File Form 8868—never Form 7004—by May 15 to extend a calendar-year Form 990 return for a tax-exempt organization.",
        sources: [
          {
            label: "IRS About Form 8868",
            href: "https://www.irs.gov/forms-pubs/about-form-8868",
          },
        ],
      },
    ],
  },
  {
    id: "payments-penalties-states",
    shortLabel: "Penalties & States",
    title: "Payments, Penalties, Proof & State Conformity",
    items: [
      {
        id: "penalty-math",
        question:
          "11. Extension to file vs. extension to pay: What is the exact IRS penalty math by tax year?",
        answer:
          "An extension grants more time to file, never more time to pay. For tax-due returns (Form 1120 or Form 1040), the failure-to-file penalty under IRC §6651(a)(1) is 5% of unpaid tax per month (up to 25%), whereas the failure-to-pay penalty under IRC §6651(a)(2) is 0.5% per month—a 10× difference. For pass-through returns (Form 1065 and Form 1120-S) owing $0 entity-level federal tax, late filing triggers steep inflation-adjusted per-owner monthly penalties under IRC §6698 and §6699 (up to 12 months): $235 per partner/shareholder per month for returns required to be filed in 2024; $245/month for returns filed in 2025 (Rev. Proc. 2023-34 §§3.56–3.57); $255/month for returns filed in 2026 (Rev. Proc. 2024-40 §§3.56–3.57); and $260/month for returns filed in 2027 (Rev. Proc. 2025-32). A timely Form 7004 eliminates failure-to-file penalties while you complete your return.",
        takeaway:
          "File a timely extension even if you cannot pay in full—preventing 5% monthly or per-owner late-filing penalties cuts exposure dramatically.",
        links: [
          {
            label: "See full penalty comparison table",
            href: "/form-4868#penalty-math",
          },
        ],
        sources: [
          {
            label: "IRS Rev. Proc. 2024-40 (2025/2026 Adjustments)",
            href: "https://www.irs.gov/pub/irs-drop/rp-24-40.pdf",
          },
          {
            label: "IRS Failure to File Penalty Guide",
            href: "https://www.irs.gov/payments/failure-to-file-penalty",
          },
        ],
      },
      {
        id: "estimated-tax-payment",
        question:
          "12. How should a business pay estimated tax with Form 7004 or Form 4868 (IRS Direct Pay vs. EFTPS vs. EFW)?",
        answer:
          "Business entities that owe tentative federal tax (most commonly C-Corporations filing Form 1120) should remit payment directly through EFTPS (Electronic Federal Tax Payment System) or the IRS Business Tax Account by the original due date, while individuals use IRS Direct Pay for Form 4868. Separating $0-balance extension transmission from direct Treasury payment eliminates bank-routing rejections, keeps bank credentials completely outside AI chat transcripts, and provides an independent Treasury payment confirmation.",
        takeaway:
          "Transmit $0-balance extensions separately and pay any estimated federal tax directly via EFTPS or IRS Direct Pay by the due date.",
        links: [
          {
            label: "Data Boundary & Security Architecture",
            href: "/mef-security-and-privacy",
          },
        ],
        sources: [
          {
            label: "IRS EFTPS Overview",
            href: "https://www.irs.gov/payments/eftps-the-electronic-federal-tax-payment-system",
          },
          {
            label: "IRS Direct Pay",
            href: "https://www.irs.gov/payments/direct-pay-with-bank-account",
          },
        ],
      },
      {
        id: "50-state-conformity",
        question:
          "13. State business tax extension conformity: Do states automatically honor a federal Form 7004?",
        supportStatus: "Not Supported",
        supportNote:
          "TaxHoss V1 covers federal IRS MeF Form 7004 only; state extensions are filed directly with state DOR portals",
        answer:
          "State conformity varies widely and applies only to the filing deadline—never to state tax payments. Many states (such as California for $0-due returns, Illinois, Colorado, and Georgia) automatically honor a valid federal Form 7004 when no state tax is due. High-trap states require separate action: Texas Franchise Tax requires Texas Form 05-164 by May 15 (completely independent of federal Form 7004), New York requires Form CT-5 (C-Corp) / CT-5.4 (S-Corp) / IT-370-PF (partnership), New Jersey requires Form CBT-200-T or PART-200-T, Florida corporate extensions require Form F-7004, and Delaware requires separate franchise tax / corporate extension remittance.",
        takeaway:
          "Check your state's DOR rules before assuming Form 7004 covers state filings—especially for TX, NY, NJ, FL, DE, and CA.",
        links: [
          {
            label: "Read full 50-state + DC conformity table",
            href: "/state-business-tax-extensions",
          },
        ],
        sources: [
          {
            label: "IRS State Government Tax Websites",
            href: "https://www.irs.gov/businesses/small-businesses-self-employed/state-government-websites",
          },
        ],
      },
      {
        id: "proof-of-filing",
        question:
          "14. Proof of filing: What does an audit-ready IRS MeF Submission ID and acceptance confirmation include?",
        answer:
          "A valid electronically filed extension is proved by an IRS MeF Acknowledgment (ACK) record—not merely a checkout or transmission receipt. Audit-ready confirmation contains: (1) the unique 20-digit IRS MeF Submission ID (encoding EFIN, 4-digit year, 3-digit Julian day, and sequence number), (2) IRS Acceptance Status ('Accepted'), (3) the official IRS UTC receipt timestamp establishing timely filing under IRC §7502, (4) EIN, legal name, return code, and tax period, and (5) a downloadable copy of the transmitted Form 7004.",
        takeaway:
          "Archive the official IRS MeF Acceptance record with your 20-digit Submission ID and UTC timestamp—not just a checkout receipt.",
        sources: [
          {
            label: "IRS Pub. 4163 (MeF Acknowledgements)",
            href: "https://www.irs.gov/pub/irs-pdf/p4163.pdf",
          },
        ],
      },
      {
        id: "late-extension-fta",
        question:
          "15. Missed the March 15 or April 15 deadline? What are late extension rules and First-Time Penalty Abatement (FTA)?",
        answer:
          "You cannot validly e-file Form 7004 or Form 4868 after the original due date (plus any IRC §7503 weekend/holiday rollover). If you missed the deadline, file the underlying return as quickly as possible to stop monthly penalties from accruing. If the IRS assesses a late-filing penalty, eligible taxpayers with a clean 3-year compliance history can request First-Time Penalty Abatement (FTA) under IRM 20.1.1.3.3.2.1. Qualifying small domestic partnerships (10 or fewer partners—all of whom are eligible individuals other than nonresident aliens, C corporations, or estates of deceased partners—who timely filed and reported all distributive items) may request reasonable-cause penalty relief under Revenue Procedure 84-35 in response to the IRS notice.",
        takeaway:
          "If you miss the deadline, file the underlying return right away rather than a late extension, then request penalty relief if eligible.",
        sources: [
          {
            label: "IRS Administrative Penalty Relief (FTA)",
            href: "https://www.irs.gov/payments/administrative-penalty-relief",
          },
          {
            label: "IRM 20.1.1.3.3.2.1 (First Time Abate)",
            href: "https://www.irs.gov/irm/part20/irm_20-001-001r",
          },
        ],
      },
    ],
  },
  {
    id: "ai-workflows-trust",
    shortLabel: "AI, Stats & Trust",
    title: "AI-Native Workflows, Statistics & Regulatory Trust",
    items: [
      {
        id: "ai-agent-workflow",
        question:
          "16. How do you prepare a Form 7004 with ChatGPT, Claude, or Gemini and transmit it to the IRS?",
        supportStatus: "Supported",
        supportNote: "Free live validation & sandbox today; live MeF transmission pending IRS cert",
        answer:
          "AI prepares; TaxHoss transmits. First, use your preferred AI assistant to confirm entity classification (Form 7004 Code 09, 25, or 12 vs. Form 4868) and structure your CP 575 legal name, EIN, address, and tax year. Second, validate the payload deterministically through TaxHoss's stateless validator (REST, MCP, or browser Pre-Flight Checker) to catch Name Control or schema issues before filing. Third, open the short-lived 30-minute hosted taxhoss.com browser review link to visually verify Form 7004, grant explicit IRC §7216 consent, pay the flat fee ($9 for Form 7004; $5 planned for Form 4868), and receive IRS MeF acceptance confirmation once Production certification is active.",
        takeaway:
          "Use AI to organize and validate Form 7004 fields, then complete review, IRC §7216 consent, and payment in a secure browser session.",
        links: [
          { label: "How TaxHoss Works", href: "/how-it-works" },
          {
            label: "AI Agent Integration Guide",
            href: "/chatbot-form-7004-4868",
          },
        ],
        sources: [
          {
            label: "IRS IRC §7216 Taxpayer Consent Rules",
            href: "https://www.irs.gov/tax-professionals/section-7216-information-center",
          },
        ],
      },
      {
        id: "payload-schema",
        question:
          "17. How should AI agents structure Form 7004 payloads for TaxHoss (JSON, REST, and MCP)?",
        supportStatus: "Supported",
        supportNote: "Zero-auth REST validation & sandbox live now",
        answer:
          "TaxHoss publishes open, platform-neutral specifications so any AI agent, MCP client, or accounting app can interoperate without vendor lock-in. Agents validate canonical Form 7004 JSON payloads via POST /api/v1/7004/validate (REST) or TaxHoss's MCP tool definitions—receiving deterministic validation errors, derived 4-character Name Control checks, and IRC §7503 due dates. Payment cards and final IRC §7216 taxpayer consent never enter the AI chat transcript; they happen exclusively inside the short-lived 30-minute hosted taxhoss.com browser handoff.",
        takeaway:
          "Validate canonical Form 7004 JSON payloads against TaxHoss's stateless validator first, and keep payment credentials and SSNs out of AI chats.",
        links: [
          { label: "Form 7004 API & Sandbox", href: "/form-7004-api" },
          { label: "OpenAPI 3.1 Spec", href: "/openapi.json", external: true },
          { label: "MCP Server Spec", href: "/mcp-spec.json", external: true },
        ],
        sources: [
          {
            label: "IRS Pub. 4557 (Safeguarding Taxpayer Data)",
            href: "https://www.irs.gov/pub/irs-pdf/p4557.pdf",
          },
        ],
      },
      {
        id: "irs-statistics",
        question:
          "18. IRS tax extension filing statistics: How many Form 7004 and Form 4868 extensions are filed each year?",
        answer:
          "According to IRS Statistics of Income (SOI) Publication 6186 (Rev. 12-2025), combined Form 7004 and Form 4868 filings reached 30,360,983 in CY 2024 (10,265,626 Form 7004 at 88.5% e-file + 20,095,357 Form 4868 at 89.0% e-file) and are projected by the IRS to reach 31,402,700 in CY 2026 and 32,285,100 in CY 2027 (11,036,000 Form 7004 at 91.5% e-file + 21,249,100 Form 4868 at 92.8% e-file). Meanwhile, U.S. Census Bureau Business Formation Statistics (BFS) logged 5,763,799 new business applications through November 2026—already surpassing 2025's full-year record of 5,696,742.",
        links: [
          {
            label: "Read full 2026–2027 forecast & tables",
            href: "/irs-extension-statistics",
          },
          {
            label: "2027 cost comparison & IRS statistics",
            href: "/form-7004-cost-comparison#irs-extension-statistics",
          },
        ],
        sources: [
          {
            label: "IRS SOI Projections (Pub. 6186 & Pub. 6187-A)",
            href: "https://www.irs.gov/statistics/soi-tax-stats-projections-of-federal-tax-return-filings",
          },
          {
            label: "U.S. Census Bureau Business Formation Statistics (BFS)",
            href: "https://www.census.gov/econ/bfs",
          },
        ],
      },
      {
        id: "cost-comparison",
        question:
          "19. Form 7004 & 4868 e-file cost comparison: How do independent transmitters compare to tax software and CPAs?",
        answer:
          "Published standalone Form 7004 filing fees span a wide range: traditional CPA firms and full tax suites typically charge $50–$150+ (or require a return subscription); ExpressExtension and TaxBandits list $19.95 per Form 7004; FileLater lists $39.95; EZExtension lists $9.99; and GrantExtension lists $9.95—all requiring manual web account signups and lacking native MCP agent interoperability. TaxHoss is designed as a flat-fee, no-subscription transmission utility: $9 flat per Form 7004 (launching first) and $5 flat per Form 4868 (planned next), with no account required for solo filers and native REST/MCP validation for AI agents.",
        links: [
          {
            label: "Read full 2027 cost comparison & IRS statistics",
            href: "/form-7004-cost-comparison",
          },
        ],
      },
      {
        id: "irs-e-file-providers",
        question:
          "20. How do IRS Authorized e-File Providers, EFINs, ETINs, and MeF Assurance Testing (ATS) work?",
        answer:
          "Under IRS Publication 3112, an electronic transmitter must complete IRS e-Services registration, obtain an Electronic Filing Identification Number (EFIN) and Electronic Transmitter Identification Number (ETIN), pass mandatory MeF Assurance Testing System (ATS) test scenarios for each supported form schema, and maintain IRS Publication 4557 security safeguards and IRC §7216 consent controls. Once approved for Production, providers appear in the official IRS Authorized e-File Provider locator. TaxHoss is currently in Pre-Launch / Early Access pending IRS MeF certification (not yet an Authorized IRS e-file Provider) and operates strictly as a self-file mechanical transmission utility under IRC §7701(a)(36), distinct from CPA-reviewed educational content.",
        takeaway:
          "Verify any e-file provider in the official IRS Authorized e-File Provider locator before submitting a live production tax filing.",
        links: [
          {
            label: "Security & IRS MeF Compliance",
            href: "/mef-security-and-privacy",
          },
        ],
        sources: [
          {
            label: "IRS Pub. 3112 (IRS e-file Application & Participation)",
            href: "https://www.irs.gov/pub/irs-pdf/p3112.pdf",
          },
          {
            label: "IRS Authorized e-File Provider Locator",
            href: "https://www.irs.gov/e-file-providers/authorized-irs-e-file-provider-locator-service-for-tax-professionals",
          },
        ],
      },
    ],
  },
];

const ALL_EXTENSION_ITEMS = EXTENSION_CLUSTERS.flatMap(
  (cluster) => cluster.items
);

const DEEP_DIVE_GUIDES = [
  {
    title: "Form 7004 Rejection Codes & 5-Day Perfection",
    description:
      "MeF error table (R0000-901-01, R0000-900-01, R0000-194, F7004-905-01), JSON recovery, and CP 575 vs. Letter 147C.",
    href: "/form-7004-rejection-codes",
  },
  {
    title: "50-State Business Tax Extension Conformity",
    description:
      "Searchable 50-state + DC table showing Form 7004 auto-conformity, separate forms, and franchise tax traps.",
    href: "/state-business-tax-extensions",
  },
  {
    title: "Foreign-Owned SMLLC (Form 5472 + 1120)",
    description:
      "Why Form 7004 Code 12 is mandatory by April 15 and how to avoid the $25,000 Form 5472 penalty.",
    href: "/foreign-owned-llc-form-7004-5472",
  },
  {
    title: "IRS Form 4868 Complete Guide",
    description:
      "Individuals, Schedule C, domestic SMLLCs, IRS Direct Pay auto-extension, and IRC §6651 penalty math.",
    href: "/form-4868",
  },
  {
    title: "2027 Cost Comparison & IRS Filing Statistics",
    description:
      "Provider pricing matrix ($9 Form 7004 / $5 Form 4868) plus multi-year IRS Pub. 6186 filing data.",
    href: "/form-7004-cost-comparison",
  },
  {
    title: "File an AI-Prepared Tax Extension",
    description:
      "How to validate and transmit a Form 7004 or Form 4868 prepared by ChatGPT, Claude, or Gemini.",
    href: "/file-ai-prepared-tax-extension",
  },
  {
    title: "Upload a Completed Form 7004 PDF",
    description:
      "Zero re-typing PDF & JSON upload with instant EIN, Name Control, and MeF validation ($9 flat).",
    href: "/transmit-form-7004-pdf",
  },
  {
    title: "TurboTax Form 7004 Standalone Alternatives",
    description:
      "Why TurboTax Easy Extension covers Form 4868 only and how standalone Form 7004 options compare.",
    href: "/turbotax-form-7004-standalone",
  },
  {
    title: "E-File Form 7004 for Multiple LLCs",
    description:
      "Multi-LLC cost savings ($9 vs. $19.95–$39.95 each), SMLLC vs. MMLLC routing, and batch validation.",
    href: "/multi-llc-form-7004-extension",
  },
];

export default function InformationHubExtensionsPage() {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "TaxHoss",
        item: `${SITE_CONFIG.url}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Information Hub",
        item: `${SITE_CONFIG.url}/information-hub`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "Extensions",
        item: `${SITE_CONFIG.url}/information-hub/extensions`,
      },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    name: "IRS Tax Extension Preparation & Filing Reference (Form 7004 & Form 4868)",
    description:
      "20 CPA-reviewed IRS Form 7004 and Form 4868 extension topics for business owners and AI agents.",
    reviewedBy: {
      "@type": "Person",
      name: SITE_CONFIG.reviewer.name,
      jobTitle: `${SITE_CONFIG.reviewer.credential} (${SITE_CONFIG.reviewer.displayCredential})`,
    },
    datePublished: "2026-12-11",
    dateModified: "2026-12-13",
    mainEntity: ALL_EXTENSION_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <SiteHeader />

      <main className="mx-auto w-full max-w-[760px] flex-1 px-6 py-14 sm:py-20">
        {/* Clean Centered Header */}
        <header className="mb-8 text-center sm:mb-10">
          <h1 className="font-serif text-balance text-[clamp(34px,4.8vw,50px)] font-medium leading-[1.08] tracking-[-0.025em] text-ink">
            IRS Tax Extension Preparation &amp; Filing Reference
          </h1>

          <ReviewerBanner />
        </header>

        {/* Interactive Hub: Compact TOC + Expand/Collapse + 20 Deep-Linkable Topics */}
        <ExtensionsHubClient clusters={EXTENSION_CLUSTERS} />

        {/* Dedicated Deep-Dive Spoke Reference Guides */}
        <section className="mt-16">
          <h2 className="mb-4 text-[16px] font-semibold tracking-[-0.015em] text-ink">
            Deep-Dive Reference Guides &amp; Data Tables
          </h2>
          <div className="grid gap-3.5 sm:grid-cols-2">
            {DEEP_DIVE_GUIDES.map((guide) => (
              <Link
                key={guide.href}
                href={guide.href}
                className="group flex flex-col justify-between rounded-[12px] border border-line bg-card p-5 shadow-[0_1px_2px_rgba(20,20,19,0.03)] transition hover:border-ink/25 hover:bg-surface/60"
              >
                <div>
                  <h3 className="text-[15.5px] font-medium text-ink group-hover:text-accent">
                    {guide.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-[1.6] text-muted">
                    {guide.description}
                  </p>
                </div>
                <span className="mt-3 text-[13px] font-medium text-accent">
                  Read full guide &rarr;
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* IRS Pub. 3112 & IRC §7701(a)(36) Role Distinction Notice */}
        <aside className="mt-14 rounded-[12px] border border-line bg-surface/70 p-5 text-[13.5px] leading-[1.65] text-muted">
          <p>
            <strong className="font-medium text-ink">
              Pre-Launch &amp; Scope Disclosure (IRS Pub. 3112 / IRC §7701(a)(36)):
            </strong>{" "}
            Educational reference content on this page is reviewed for technical
            accuracy by {SITE_CONFIG.reviewer.displayTitle} (
            {SITE_CONFIG.reviewer.displayCredential}) for general informational
            purposes only and does not constitute individualized tax or legal
            advice. TaxHoss.com operates strictly as a self-file mechanical
            validation and electronic transmission utility—not a CPA firm or
            paid tax preparer. TaxHoss.com is currently in Pre-Launch / Early
            Access pending IRS e-file Application and MeF ATS approval and is{" "}
            <strong className="font-medium text-ink">
              not yet an Authorized IRS e-file Provider
            </strong>
            .
          </p>
        </aside>

        {/* Lightweight Centered Bottom Callout */}
        <section className="mt-14 text-center sm:mt-16">
          <h2 className="font-serif text-[24px] font-medium tracking-[-0.02em] text-ink sm:text-[28px]">
            Ready to validate a Form 7004 payload?
          </h2>
          <p className="mx-auto mt-2.5 max-w-[490px] text-[15px] leading-[1.6] text-muted sm:text-[16px]">
            No subscriptions. No upsells. Test EIN prefixes, 4-character IRS
            Name Controls, and MeF limits for free.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/form-7004-checker"
              className="inline-flex w-full items-center justify-center rounded-[10px] border border-line bg-card px-5 py-2.5 text-[14px] font-medium text-ink transition hover:bg-surface sm:w-auto"
            >
              Free Pre-Flight Checker
            </Link>
            <Link
              href="/form-7004-api"
              className="inline-flex w-full items-center justify-center rounded-[10px] bg-accent px-5 py-2.5 text-[14px] font-medium text-card transition hover:bg-accent/90 sm:w-auto"
            >
              Explore API &amp; MCP
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
