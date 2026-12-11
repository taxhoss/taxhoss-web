import { SITE_CONFIG } from "@/lib/config";

export const FORM_4868_PRICE_USD = 5;
export const FORM_4868_PRICE_DISPLAY = "$5";

export type Form4868FilingStatus = "single_or_hoh" | "married_filing_jointly";
export type Form4868SandboxScenario =
  | "accepted"
  | "reject_ssn_name_control"
  | "reject_duplicate_ssn";

export interface Form4868AddressInput {
  street?: unknown;
  street2?: unknown;
  city?: unknown;
  state?: unknown;
  zip?: unknown;
}

export interface Form4868ValidationInput {
  filing_status?: unknown;
  first_name?: unknown;
  middle_initial?: unknown;
  last_name?: unknown;
  spouse_first_name?: unknown;
  spouse_middle_initial?: unknown;
  spouse_last_name?: unknown;
  is_single_member_llc?: unknown;
  tax_year?: unknown;
  address?: Form4868AddressInput | unknown;
  estimated_total_tax_usd?: unknown;
  total_payments_usd?: unknown;
  amount_paying_usd?: unknown;
  is_out_of_country?: unknown;
  is_form_1040nr_no_wages?: unknown;
  // Explicitly checked & rejected on stateless APIs to enforce SSN isolation
  ssn?: unknown;
  spouse_ssn?: unknown;
  itin?: unknown;
}

export interface Form4868FieldError {
  field: string;
  code: string;
  message: string;
}

export interface Form4868ValidationResult {
  valid: boolean;
  mode: "live_stateless";
  irs_mef_transmission_active: false;
  price_usd: number;
  derived_name_control: string;
  spouse_name_control: string | null;
  name_control_rule: string;
  original_due_date: string | null;
  extended_due_date: string | null;
  estimated_total_tax_usd: number;
  total_payments_usd: number;
  balance_due_usd: number;
  amount_paying_usd: number;
  errors: Form4868FieldError[];
  warnings: string[];
}

export const COMMON_4868_REJECT_CODES: Record<
  string,
  { code: string; title: string; cause: string; remediation: string }
> = {
  "R0000-500-01": {
    code: "R0000-500-01",
    title: "Primary SSN and Individual Name Control Mismatch",
    cause:
      "The primary taxpayer's SSN and 4-character Individual Name Control (first 4 letters of last name) do not match SSA/IRS records.",
    remediation:
      "Verify the exact last name on the taxpayer's Social Security card (including hyphenated or maiden names) and double-check the 9-digit SSN before resubmitting.",
  },
  "R0000-500-02": {
    code: "R0000-500-02",
    title: "Spouse SSN and Name Control Mismatch",
    cause:
      "On a Married Filing Jointly Form 4868, the spouse's SSN and 4-character Name Control do not match SSA/IRS records.",
    remediation:
      "Confirm the spouse's legal last name on their Social Security card and verify all 9 digits of the spouse SSN.",
  },
  "R0000-902-01": {
    code: "R0000-902-01",
    title: "Duplicate Form 4868 Filing for Primary SSN",
    cause:
      "An IRS Form 4868 extension (or original Form 1040 return) has already been accepted for this Primary SSN and tax year.",
    remediation:
      "Do not retransmit. Verify the existing accepted IRS extension receipt or filed Form 1040 acknowledgement.",
  },
  "F4868-001": {
    code: "F4868-001",
    title: "Form 4868 Tax Period or Balance Due Validation Error",
    cause:
      "Line 6 Balance Due does not equal max(0, Line 4 Estimated Tax - Line 5 Total Payments) or the tax year is outside the open e-file window.",
    remediation:
      "Verify Line 4 and Line 5 whole-dollar amounts and ensure Form 4868 is filed on or before the April 15 original due date.",
  },
};

const VALID_US_STATES = new Set([
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL",
  "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME",
  "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH",
  "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI",
  "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI",
  "WY", "PR", "VI", "GU", "AS", "MP", "AA", "AE", "AP",
]);

const ZIP_REGEX = /^\d{5}(-?\d{4})?$/;
const SSN_PATTERN_REGEX = /\b\d{3}-\d{2}-\d{4}\b/;

/**
 * Derives the 4-character IRS Individual Name Control from a taxpayer's last name
 * per IRS Pub. 1345 / Pub. 4164 (letters and hyphens only, spaces/apostrophes stripped).
 */
export function deriveIndividualNameControl(lastName: string): {
  control: string;
  rule: string;
} {
  const trimmed = lastName.trim();
  if (!trimmed) {
    return { control: "", rule: "Enter taxpayer last name" };
  }

  // Strip common generational suffixes if accidentally included in last name
  const withoutSuffix = trimmed.replace(
    /\s+(?:JR\.?|SR\.?|II|III|IV)$/i,
    ""
  );
  const cleaned = withoutSuffix
    .toUpperCase()
    .replace(/[^A-Z-]/g, "");
  const control = cleaned.slice(0, 4);

  const rule =
    cleaned !== withoutSuffix.toUpperCase()
      ? "First 4 letters of last name (spaces/apostrophes stripped per IRS Pub. 1345)"
      : "First 4 characters of legal last name on Social Security card";

  return { control, rule };
}

/**
 * Computes exact Form 4868 original & 6-month extended due dates under IRC §7503
 * (accounting for weekends and DC Emancipation Day).
 */
export function computeForm4868DueDates(
  taxYear: number,
  isOutOfCountry: boolean = false
): { originalDueDate: string; extendedDueDate: string } {
  const filingYear = taxYear + 1;

  // Tax Year 2025 -> Apr 15, 2026 -> Oct 15, 2026
  // Tax Year 2026 -> Apr 15, 2027 -> Oct 15, 2027
  // Tax Year 2027 -> Apr 15, 2028 (Sat) + Emancipation Day Mon Apr 17 -> Tue Apr 18, 2028; Oct 15 (Sun) -> Mon Oct 16, 2028
  let originalDueDate = `${filingYear}-04-15`;
  let extendedDueDate = `${filingYear}-10-15`;

  if (filingYear === 2028) {
    originalDueDate = isOutOfCountry ? "2028-06-15" : "2028-04-18";
    extendedDueDate = "2028-10-16";
  } else if (isOutOfCountry) {
    // Out-of-country US citizens/residents get automatic 2-month extension to June 15
    originalDueDate = `${filingYear}-06-15`;
    if (filingYear === 2026) originalDueDate = "2026-06-15";
    if (filingYear === 2027) originalDueDate = "2027-06-15";
  }

  return { originalDueDate, extendedDueDate };
}

/**
 * Validates a 9-digit SSN or ITIN strictly inside the hosted TLS /4868/[token] boundary.
 */
export function validateHostedSsnOrItin(raw: string): {
  valid: boolean;
  formatted: string;
  masked: string;
  isItin: boolean;
  message?: string;
} {
  const digits = raw.replace(/\D/g, "");
  if (digits.length !== 9) {
    return {
      valid: false,
      formatted: raw.trim(),
      masked: "***-**-****",
      isItin: false,
      message: "SSN/ITIN must contain exactly 9 digits (XXX-XX-XXXX).",
    };
  }

  const area = Number(digits.slice(0, 3));
  const group = Number(digits.slice(3, 5));
  const serial = Number(digits.slice(5, 9));

  const isItin =
    digits.startsWith("9") &&
    ((group >= 50 && group <= 65) ||
      (group >= 70 && group <= 88) ||
      (group >= 90 && group <= 92) ||
      (group >= 94 && group <= 99));

  if (
    area === 0 ||
    area === 666 ||
    (area >= 900 && !isItin) ||
    group === 0 ||
    serial === 0
  ) {
    return {
      valid: false,
      formatted: `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5)}`,
      masked: `***-**-${digits.slice(5)}`,
      isItin,
      message:
        "This number does not match a valid SSA Social Security Number or IRS ITIN range.",
    };
  }

  return {
    valid: true,
    formatted: `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5)}`,
    masked: `***-**-${digits.slice(5)}`,
    isItin,
  };
}

/**
 * Stateless pre-flight validator for IRS Form 4868 (Individual / Single-Member LLC Schedule C).
 * Strictly prohibits personal SSNs/ITINs in API/chat intake per IRS Pub. 4557 data boundaries.
 */
export function validateForm4868(
  input: Form4868ValidationInput
): Form4868ValidationResult {
  const errors: Form4868FieldError[] = [];
  const warnings: string[] = [];

  // 0. Hard-block SSN/ITIN on stateless API/MCP intake
  if (
    (typeof input.ssn === "string" && input.ssn.trim().length > 0) ||
    (typeof input.spouse_ssn === "string" && input.spouse_ssn.trim().length > 0) ||
    (typeof input.itin === "string" && input.itin.trim().length > 0)
  ) {
    errors.push({
      field: "ssn",
      code: "SSN_PROHIBITED_IN_API",
      message:
        "Never send personal SSNs or ITINs through AI chat, MCP, or draft APIs. Omit SSN here—the taxpayer enters their SSN directly on the encrypted hosted /4868/<token> review page.",
    });
  }

  // Scan string fields for accidental SSN patterns
  for (const [k, v] of Object.entries(input)) {
    if (typeof v === "string" && SSN_PATTERN_REGEX.test(v) && k !== "ssn" && k !== "spouse_ssn") {
      errors.push({
        field: k,
        code: "SSN_PATTERN_DETECTED",
        message: `Field '${k}' appears to contain an SSN pattern (XXX-XX-XXXX). Remove SSNs from API/chat payloads; SSNs are collected exclusively on the hosted TLS checkout page.`,
      });
    }
  }

  // 1. Taxpayer legal name
  const firstName =
    typeof input.first_name === "string" ? input.first_name.trim() : "";
  const lastName =
    typeof input.last_name === "string" ? input.last_name.trim() : "";
  const middleInitial =
    typeof input.middle_initial === "string"
      ? input.middle_initial.trim().toUpperCase()
      : "";

  if (firstName.length < 1 || firstName.length > 20) {
    errors.push({
      field: "first_name",
      code: "INVALID_FIRST_NAME",
      message:
        "first_name is required and must be 1–20 characters (matching Social Security card).",
    });
  }
  if (lastName.length < 1 || lastName.length > 20) {
    errors.push({
      field: "last_name",
      code: "INVALID_LAST_NAME",
      message:
        "last_name is required and must be 1–20 characters (matching Social Security card).",
    });
  }
  if (middleInitial && !/^[A-Z]$/.test(middleInitial)) {
    errors.push({
      field: "middle_initial",
      code: "INVALID_MIDDLE_INITIAL",
      message: "middle_initial must be a single letter (A–Z).",
    });
  }

  const derived = deriveIndividualNameControl(lastName);

  // 2. Filing status & optional spouse name
  const filingStatus: Form4868FilingStatus =
    input.filing_status === "married_filing_jointly"
      ? "married_filing_jointly"
      : "single_or_hoh";
  let spouseNameControl: string | null = null;

  if (filingStatus === "married_filing_jointly") {
    const spFirst =
      typeof input.spouse_first_name === "string"
        ? input.spouse_first_name.trim()
        : "";
    const spLast =
      typeof input.spouse_last_name === "string"
        ? input.spouse_last_name.trim()
        : "";
    if (spFirst.length < 1 || spFirst.length > 20) {
      errors.push({
        field: "spouse_first_name",
        code: "INVALID_SPOUSE_FIRST_NAME",
        message:
          "spouse_first_name (1–20 chars) is required for Married Filing Jointly Form 4868.",
      });
    }
    if (spLast.length < 1 || spLast.length > 20) {
      errors.push({
        field: "spouse_last_name",
        code: "INVALID_SPOUSE_LAST_NAME",
        message:
          "spouse_last_name (1–20 chars) is required for Married Filing Jointly Form 4868.",
      });
    } else {
      spouseNameControl = deriveIndividualNameControl(spLast).control;
    }
  }

  // 3. Tax year & due dates
  const taxYear = Number(input.tax_year);
  const isOutOfCountry = Boolean(input.is_out_of_country);
  let originalDueDate: string | null = null;
  let extendedDueDate: string | null = null;

  if (!Number.isInteger(taxYear) || taxYear < 2025 || taxYear > 2027) {
    errors.push({
      field: "tax_year",
      code: "INVALID_TAX_YEAR",
      message: "tax_year must be a 4-digit calendar year between 2025 and 2027.",
    });
  } else {
    const dates = computeForm4868DueDates(taxYear, isOutOfCountry);
    originalDueDate = dates.originalDueDate;
    extendedDueDate = dates.extendedDueDate;
  }

  // 4. US Address (IRS MeF 35/22 limits)
  const addr =
    input.address && typeof input.address === "object"
      ? (input.address as Form4868AddressInput)
      : null;

  if (!addr) {
    errors.push({
      field: "address",
      code: "MISSING_ADDRESS",
      message: "address object with street, city, state, and zip is required.",
    });
  } else {
    const street = typeof addr.street === "string" ? addr.street.trim() : "";
    const street2 = typeof addr.street2 === "string" ? addr.street2.trim() : "";
    const city = typeof addr.city === "string" ? addr.city.trim() : "";
    const state =
      typeof addr.state === "string" ? addr.state.trim().toUpperCase() : "";
    const zip = typeof addr.zip === "string" ? addr.zip.trim() : "";

    if (street.length < 2 || street.length > 35) {
      errors.push({
        field: "address.street",
        code: "INVALID_STREET",
        message: "address.street must be 2–35 characters (IRS MeF limit).",
      });
    }
    if (street2.length > 35) {
      errors.push({
        field: "address.street2",
        code: "INVALID_STREET2",
        message: "address.street2 must be 35 characters or fewer.",
      });
    }
    if (city.length < 2 || city.length > 22) {
      errors.push({
        field: "address.city",
        code: "INVALID_CITY",
        message: "address.city must be 2–22 characters (IRS MeF limit).",
      });
    }
    if (!VALID_US_STATES.has(state)) {
      errors.push({
        field: "address.state",
        code: "INVALID_STATE",
        message:
          "address.state must be a valid 2-letter US state, DC, or territory abbreviation.",
      });
    }
    if (!ZIP_REGEX.test(zip)) {
      errors.push({
        field: "address.zip",
        code: "INVALID_ZIP",
        message: "address.zip must be a 5-digit or ZIP+4 US postal code.",
      });
    }
  }

  // 5. Part II Tax Figures (Lines 4, 5, 6, 7)
  const estTax =
    input.estimated_total_tax_usd === undefined
      ? 0
      : Math.round(Number(input.estimated_total_tax_usd));
  const totalPay =
    input.total_payments_usd === undefined
      ? 0
      : Math.round(Number(input.total_payments_usd));
  const amtPaying =
    input.amount_paying_usd === undefined
      ? 0
      : Math.round(Number(input.amount_paying_usd));

  if (Number.isNaN(estTax) || estTax < 0) {
    errors.push({
      field: "estimated_total_tax_usd",
      code: "INVALID_ESTIMATED_TAX",
      message: "estimated_total_tax_usd (Line 4) must be a non-negative dollar amount.",
    });
  }
  if (Number.isNaN(totalPay) || totalPay < 0) {
    errors.push({
      field: "total_payments_usd",
      code: "INVALID_TOTAL_PAYMENTS",
      message: "total_payments_usd (Line 5) must be a non-negative dollar amount.",
    });
  }
  if (Number.isNaN(amtPaying) || amtPaying < 0) {
    errors.push({
      field: "amount_paying_usd",
      code: "INVALID_AMOUNT_PAYING",
      message: "amount_paying_usd (Line 7) must be 0 or greater.",
    });
  } else if (amtPaying > 0) {
    errors.push({
      field: "amount_paying_usd",
      code: "DIRECT_DEBIT_NOT_SUPPORTED",
      message:
        "TaxHoss V1 transmits Form 4868 with Line 7 = $0 (we do not pull bank ACH debits). Keep Line 7 at $0 and remit any tax owed directly via IRS Direct Pay.",
    });
  }

  const balanceDue =
    !Number.isNaN(estTax) && !Number.isNaN(totalPay)
      ? Math.max(0, estTax - totalPay)
      : 0;

  if (balanceDue > 0) {
    warnings.push(
      `Line 6 shows a $${balanceDue.toLocaleString("en-US")} balance due. Form 4868 extends time to file—not time to pay. Remit estimated tax directly via IRS Direct Pay (irs.gov/payments) by ${originalDueDate ?? "April 15"} to minimize interest and failure-to-pay penalties.`
    );
  }

  if (input.is_single_member_llc) {
    warnings.push(
      "Single-Member LLC confirmed: a default disregarded Single-Member LLC reports on Schedule C of your personal Form 1040, so Form 4868 (not Form 7004) is the correct federal extension."
    );
  }

  if (isOutOfCountry) {
    warnings.push(
      "Line 8 (Out of Country) checked: US citizens/residents living outside the US and Puerto Rico receive an automatic 2-month extension to June 15, and Form 4868 extends filing to October 15."
    );
  }

  return {
    valid: errors.length === 0,
    mode: "live_stateless",
    irs_mef_transmission_active: false,
    price_usd: FORM_4868_PRICE_USD,
    derived_name_control: derived.control,
    spouse_name_control: spouseNameControl,
    name_control_rule: derived.rule,
    original_due_date: originalDueDate,
    extended_due_date: extendedDueDate,
    estimated_total_tax_usd: Number.isNaN(estTax) ? 0 : estTax,
    total_payments_usd: Number.isNaN(totalPay) ? 0 : totalPay,
    balance_due_usd: balanceDue,
    amount_paying_usd: Number.isNaN(amtPaying) ? 0 : amtPaying,
    errors,
    warnings,
  };
}

export function createSandbox4868FilingId(
  scenario: Form4868SandboxScenario
): string {
  const prefix =
    scenario === "reject_ssn_name_control"
      ? "sbx4868_r500_"
      : scenario === "reject_duplicate_ssn"
        ? "sbx4868_dup_"
        : "sbx4868_ok_";
  const rand = Math.random().toString(36).slice(2, 10);
  const stamp = Date.now().toString(36).slice(-4);
  return `${prefix}${stamp}${rand}`;
}

export function buildSandbox4868Status(filingId: string) {
  const now = new Date().toISOString();

  if (filingId.startsWith("sbx4868_r500_")) {
    return {
      filing_id: filingId,
      form: "4868" as const,
      mode: "sandbox" as const,
      status: "irs_rejected" as const,
      irs_submission_id: "99999920271050000500",
      accepted_at: null,
      extended_due_date: null,
      confirmation_pdf_url: null,
      irs_rejection_errors: [
        {
          rule_number: "R0000-500-01",
          message: COMMON_4868_REJECT_CODES["R0000-500-01"].cause,
          remediation: COMMON_4868_REJECT_CODES["R0000-500-01"].remediation,
        },
      ],
      updated_at: now,
      sandbox_notice:
        "Simulated IRS MeF Form 4868 rejection for testing. Zero PII stored; nothing transmitted to the IRS.",
    };
  }

  if (filingId.startsWith("sbx4868_dup_")) {
    return {
      filing_id: filingId,
      form: "4868" as const,
      mode: "sandbox" as const,
      status: "irs_rejected" as const,
      irs_submission_id: "99999920271050000501",
      accepted_at: null,
      extended_due_date: null,
      confirmation_pdf_url: null,
      irs_rejection_errors: [
        {
          rule_number: "R0000-902-01",
          message: COMMON_4868_REJECT_CODES["R0000-902-01"].cause,
          remediation: COMMON_4868_REJECT_CODES["R0000-902-01"].remediation,
        },
      ],
      updated_at: now,
      sandbox_notice:
        "Simulated IRS MeF duplicate Form 4868 rejection for testing. Zero PII stored.",
    };
  }

  return {
    filing_id: filingId,
    form: "4868" as const,
    mode: "sandbox" as const,
    status: "irs_accepted" as const,
    irs_submission_id: "99999920271050000486",
    accepted_at: now,
    extended_due_date: "2027-10-15",
    confirmation_pdf_url: `${SITE_CONFIG.url}/4868`,
    irs_rejection_errors: [],
    updated_at: now,
    sandbox_notice:
      "Simulated IRS MeF Form 4868 acceptance for sandbox testing. Production MeF transmission opens after IRS certification.",
  };
}
