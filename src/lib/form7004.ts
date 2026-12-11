import { SITE_CONFIG } from "@/lib/config";

export type Form7004Code = "09" | "25" | "12";
export type SandboxScenario =
  | "accepted"
  | "reject_name_control"
  | "reject_duplicate_ein";

export interface UsAddressInput {
  street?: unknown;
  street2?: unknown;
  city?: unknown;
  state?: unknown;
  zip?: unknown;
}

export interface Form7004ValidationInput {
  entity_name?: unknown;
  ein?: unknown;
  name_control?: unknown;
  form_code?: unknown;
  tax_year?: unknown;
  is_fiscal_year?: unknown;
  tax_year_start?: unknown;
  tax_year_end?: unknown;
  address?: UsAddressInput | unknown;
  tentative_tax_usd?: unknown;
  payments_and_credits_usd?: unknown;
}

export interface Form7004FieldError {
  field: string;
  code: string;
  message: string;
}

export interface Form7004ValidationResult {
  valid: boolean;
  mode: "live_stateless";
  irs_mef_transmission_active: false;
  derived_name_control: string;
  name_control_rule: string;
  form_label: string | null;
  original_due_date: string | null;
  extended_due_date: string | null;
  balance_due_usd: number;
  errors: Form7004FieldError[];
  warnings: string[];
}

export interface IrsRejectCodeInfo {
  code: string;
  title: string;
  cause: string;
  remediation: string;
}

export const COMMON_7004_REJECT_CODES: Record<string, IrsRejectCodeInfo> = {
  "R0000-900-01": {
    code: "R0000-900-01",
    title: "Return Type / EIN / Business Name Control Mismatch",
    cause:
      "The return type indicated in the return header does not match IRS records for this EIN, or the 4-character Business Name Control does not match the IRS database.",
    remediation:
      "Verify the exact legal business name on IRS CP 575 or Letter 147C (never a DBA), re-derive the 4-character Business Name Control, confirm Form Code (09, 25, or 12), and re-validate.",
  },
  "R0000-901-01": {
    code: "R0000-901-01",
    title: "EIN and Business Name Control Mismatch",
    cause:
      "The 9-digit EIN and 4-character Business Name Control in the MeF ReturnHeader do not match IRS master file records.",
    remediation:
      "Check the EIN for typos against Form SS-4 / CP 575 and verify whether the entity changed its name after the EIN was issued (the IRS may still expect the original Name Control).",
  },
  "R0000-905-01": {
    code: "R0000-905-01",
    title: "Electronic Filing Identification Number (EFIN) / ETIN Authorization",
    cause:
      "The transmitter or ERO credentials in the MeF header are not authorized for this return type or environment.",
    remediation:
      "Confirm the transmission is routed through an Authorized IRS e-file Provider with an active Production ETIN for Form 7004.",
  },
  "R0000-932-02": {
    code: "R0000-932-02",
    title: "Duplicate Form 7004 Filing",
    cause:
      "A Form 7004 extension for this EIN, return code, and tax period has already been accepted by the IRS.",
    remediation:
      "Do not retransmit. Confirm the existing accepted submission receipt with the taxpayer.",
  },
  "F7004-001": {
    code: "F7004-001",
    title: "Invalid or Missing Form 7004 Part I Return Code",
    cause:
      "The Form 7004 return code is missing or invalid for the selected tax period / entity type.",
    remediation:
      "Use '09' for Form 1065 (Partnership / Multi-Member LLC), '25' for Form 1120-S (S-Corp), or '12' for Form 1120 (C-Corp). Default Single-Member LLCs must file Form 4868 instead.",
  },
  "F7004-904": {
    code: "F7004-904",
    title: "Tax Period Ending Date Mismatch or Invalid Fiscal Period",
    cause:
      "The tax year start/end dates on Form 7004 do not align with the entity's IRS filing period or fall outside the open MeF processing window.",
    remediation:
      "Confirm calendar vs. fiscal year dates against the prior-year filed return or CP 575 notice and ensure the extension is filed on or before the original return due date.",
  },
};

export function explainRejectCode(code: string): IrsRejectCodeInfo | null {
  const normalized = code.trim().toUpperCase();
  return COMMON_7004_REJECT_CODES[normalized] ?? null;
}

const VALID_US_STATES = new Set([
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL",
  "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME",
  "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH",
  "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI",
  "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI",
  "WY", "PR", "VI", "GU", "AS", "MP", "AA", "AE", "AP",
]);

const INVALID_EIN_PREFIXES = new Set([
  "00", "07", "08", "09", "17", "18", "19", "28", "29", "49",
  "69", "70", "78", "79", "89", "96", "97",
]);

const FORM_LABELS: Record<Form7004Code, string> = {
  "09": "Form 1065 (Partnership / Multi-Member LLC)",
  "25": "Form 1120-S (S Corporation)",
  "12": "Form 1120 (C Corporation)",
};

const CALENDAR_DUE_DATES: Record<
  number,
  Record<Form7004Code, { original: string; extended: string }>
> = {
  2025: {
    "09": { original: "2026-03-16", extended: "2026-09-15" },
    "25": { original: "2026-03-16", extended: "2026-09-15" },
    "12": { original: "2026-04-15", extended: "2026-10-15" },
  },
  2026: {
    "09": { original: "2027-03-15", extended: "2027-09-15" },
    "25": { original: "2027-03-15", extended: "2027-09-15" },
    "12": { original: "2027-04-15", extended: "2027-10-15" },
  },
  2027: {
    "09": { original: "2028-03-15", extended: "2028-09-15" },
    "25": { original: "2028-03-15", extended: "2028-09-15" },
    "12": { original: "2028-04-18", extended: "2028-10-16" },
  },
};

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const EIN_REGEX = /^\d{2}-?\d{7}$/;
const NAME_CONTROL_REGEX = /^[A-Z0-9&-]{1,4}$/;
const ZIP_REGEX = /^\d{5}(-?\d{4})?$/;

export function deriveNameControl(rawName: string): {
  control: string;
  rule: string;
} {
  const trimmed = rawName.trim().replace(/\s+/g, " ");
  if (!trimmed) {
    return {
      control: "",
      rule: "Enter the exact IRS legal business name from CP 575 or Form SS-4.",
    };
  }

  const words = trimmed.split(" ");
  let source = trimmed;
  let droppedThe = false;
  let keptSingleWordThe = false;

  if (words[0].toUpperCase() === "THE") {
    if (words.length >= 3) {
      source = words.slice(1).join(" ");
      droppedThe = true;
    } else if (words.length === 2) {
      keptSingleWordThe = true;
    }
  }

  const upper = source.toUpperCase();
  const hadPunctuation = /[^A-Z0-9&\-\s]/.test(upper);
  const cleaned = upper.replace(/[^A-Z0-9&-]/g, "");
  const control = cleaned.slice(0, 4);

  if (!control) {
    return {
      control: "",
      rule: "No valid IRS Name Control characters (A-Z, 0-9, &, -) found.",
    };
  }

  const notes: string[] = [];
  if (droppedThe) {
    notes.push("Dropped leading 'The' (followed by 2+ words)");
  } else if (keptSingleWordThe) {
    notes.push("Kept leading 'The' (followed by only 1 word)");
  }
  if (hadPunctuation) {
    notes.push("stripped periods/apostrophes/punctuation");
  }
  if (cleaned.includes("&")) {
    notes.push("kept '&'");
  }
  if (cleaned.includes("-")) {
    notes.push("kept '-'");
  }
  if (control.length < 4) {
    notes.push("not padded (<4 characters)");
  } else if (notes.length === 0) {
    notes.push("First 4 valid characters of legal name");
  }

  const joined = notes.join("; ");
  return {
    control,
    rule: joined.charAt(0).toUpperCase() + joined.slice(1),
  };
}

function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_REGEX.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

function addMonthsIso(dateIso: string, months: number): string {
  const [y, m] = dateIso.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + months, 15));
  const day = d.getUTCDay();
  // Basic IRC §7503 weekend rollover (Sat -> Mon, Sun -> Mon)
  if (day === 6) d.setUTCDate(d.getUTCDate() + 2);
  if (day === 0) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function validateForm7004(
  input: Form7004ValidationInput
): Form7004ValidationResult {
  const errors: Form7004FieldError[] = [];
  const warnings: string[] = [];

  // 1. Entity name & derived Name Control
  const entityName =
    typeof input.entity_name === "string" ? input.entity_name.trim() : "";
  if (entityName.length < 2 || entityName.length > 75) {
    errors.push({
      field: "entity_name",
      code: "INVALID_ENTITY_NAME",
      message:
        "entity_name is required and must be between 2 and 75 characters (exact IRS CP 575 legal name).",
    });
  }

  const derived = deriveNameControl(entityName);
  if (entityName.length >= 2 && !derived.control) {
    errors.push({
      field: "entity_name",
      code: "NAME_CONTROL_UNRESOLVABLE",
      message:
        "entity_name must contain at least one valid IRS Name Control character (A-Z, 0-9, &, -).",
    });
  }

  if (input.name_control !== undefined && input.name_control !== null && input.name_control !== "") {
    if (
      typeof input.name_control !== "string" ||
      !NAME_CONTROL_REGEX.test(input.name_control.trim().toUpperCase())
    ) {
      errors.push({
        field: "name_control",
        code: "INVALID_NAME_CONTROL",
        message:
          "name_control must be 1 to 4 uppercase characters matching ^[A-Z0-9&-]{1,4}$.",
      });
    } else {
      const override = input.name_control.trim().toUpperCase();
      if (derived.control && override !== derived.control) {
        warnings.push(
          `Custom name_control '${override}' differs from derived '${derived.control}'. Confirm against IRS CP 575 / Letter 147C to avoid R0000-900-01.`
        );
      }
    }
  }

  // 2. EIN validation
  const einRaw = typeof input.ein === "string" ? input.ein.trim() : "";
  if (!EIN_REGEX.test(einRaw)) {
    errors.push({
      field: "ein",
      code: "INVALID_EIN_FORMAT",
      message:
        "ein must be a 9-digit Employer Identification Number formatted XX-XXXXXXX or XXXXXXXXX (never pass an SSN).",
    });
  } else {
    const digits = einRaw.replace("-", "");
    const prefix = digits.slice(0, 2);
    if (INVALID_EIN_PREFIXES.has(prefix) || /^(\d)\1{8}$/.test(digits)) {
      errors.push({
        field: "ein",
        code: "INVALID_EIN_PREFIX",
        message: `EIN prefix '${prefix}' is not assigned by the IRS. Verify your 9-digit EIN on Form SS-4 or CP 575.`,
      });
    }
  }

  // 3. Form code validation
  const formCodeRaw =
    typeof input.form_code === "string" ? input.form_code.trim() : "";
  const validFormCode: Form7004Code | null =
    formCodeRaw === "09" || formCodeRaw === "25" || formCodeRaw === "12"
      ? formCodeRaw
      : null;

  if (!validFormCode) {
    errors.push({
      field: "form_code",
      code: "UNSUPPORTED_FORM_CODE",
      message:
        "form_code must be '09' (Form 1065), '25' (Form 1120-S), or '12' (Form 1120). Default Single-Member LLCs use Form 4868 instead.",
    });
  }

  // 4. Tax year & fiscal year
  const taxYear =
    typeof input.tax_year === "number" && Number.isInteger(input.tax_year)
      ? input.tax_year
      : NaN;
  if (Number.isNaN(taxYear) || taxYear < 2025 || taxYear > 2027) {
    errors.push({
      field: "tax_year",
      code: "UNSUPPORTED_TAX_YEAR",
      message: "tax_year must be an integer between 2025 and 2027.",
    });
  }

  const isFiscalYear = Boolean(input.is_fiscal_year);
  let originalDueDate: string | null = null;
  let extendedDueDate: string | null = null;

  if (isFiscalYear) {
    const start =
      typeof input.tax_year_start === "string" ? input.tax_year_start.trim() : "";
    const end =
      typeof input.tax_year_end === "string" ? input.tax_year_end.trim() : "";

    if (!isValidIsoDate(start)) {
      errors.push({
        field: "tax_year_start",
        code: "INVALID_FISCAL_START",
        message: "tax_year_start (YYYY-MM-DD) is required when is_fiscal_year is true.",
      });
    }
    if (!isValidIsoDate(end)) {
      errors.push({
        field: "tax_year_end",
        code: "INVALID_FISCAL_END",
        message: "tax_year_end (YYYY-MM-DD) is required when is_fiscal_year is true.",
      });
    }
    if (isValidIsoDate(start) && isValidIsoDate(end)) {
      if (end <= start) {
        errors.push({
          field: "tax_year_end",
          code: "INVALID_FISCAL_RANGE",
          message: "tax_year_end must be after tax_year_start.",
        });
      } else if (validFormCode) {
        const monthsAfterEnd = validFormCode === "12" ? 4 : 3;
        originalDueDate = addMonthsIso(end, monthsAfterEnd);
        extendedDueDate = addMonthsIso(end, monthsAfterEnd + 6);
        if (validFormCode === "12" && end.slice(5, 7) === "06") {
          warnings.push(
            "June 30 fiscal-year C-Corporations (Form 1120) have special IRS due date rules (15th day of the 3rd month, 7-month extension)."
          );
        }
      }
    }
  } else if (validFormCode && !Number.isNaN(taxYear) && CALENDAR_DUE_DATES[taxYear]) {
    originalDueDate = CALENDAR_DUE_DATES[taxYear][validFormCode].original;
    extendedDueDate = CALENDAR_DUE_DATES[taxYear][validFormCode].extended;
  }

  // 5. US Address validation (IRS MeF length rules)
  const addr =
    input.address && typeof input.address === "object"
      ? (input.address as UsAddressInput)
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
        message: "address.street must be 2 to 35 characters (IRS MeF schema limit).",
      });
    }
    if (street2.length > 35) {
      errors.push({
        field: "address.street2",
        code: "INVALID_STREET2",
        message: "address.street2 must be 35 characters or fewer (IRS MeF schema limit).",
      });
    }
    if (city.length < 2 || city.length > 22) {
      errors.push({
        field: "address.city",
        code: "INVALID_CITY",
        message: "address.city must be 2 to 22 characters (IRS MeF schema limit).",
      });
    }
    if (!VALID_US_STATES.has(state)) {
      errors.push({
        field: "address.state",
        code: "INVALID_STATE",
        message: "address.state must be a valid 2-letter US state, DC, or territory abbreviation.",
      });
    }
    if (!ZIP_REGEX.test(zip)) {
      errors.push({
        field: "address.zip",
        code: "INVALID_ZIP",
        message: "address.zip must be a 5-digit or ZIP+4 US postal code (e.g., 78701).",
      });
    }
  }

  // 6. Tentative tax / balance due (V1 = $0 balance due)
  const tentativeTax =
    input.tentative_tax_usd === undefined ? 0 : Number(input.tentative_tax_usd);
  const paymentsAndCredits =
    input.payments_and_credits_usd === undefined
      ? 0
      : Number(input.payments_and_credits_usd);

  if (Number.isNaN(tentativeTax) || tentativeTax < 0) {
    errors.push({
      field: "tentative_tax_usd",
      code: "INVALID_TENTATIVE_TAX",
      message: "tentative_tax_usd must be a non-negative number.",
    });
  }
  if (Number.isNaN(paymentsAndCredits) || paymentsAndCredits < 0) {
    errors.push({
      field: "payments_and_credits_usd",
      code: "INVALID_PAYMENTS_CREDITS",
      message: "payments_and_credits_usd must be a non-negative number.",
    });
  }

  const balanceDue =
    !Number.isNaN(tentativeTax) && !Number.isNaN(paymentsAndCredits)
      ? Math.max(0, Math.round(tentativeTax - paymentsAndCredits))
      : 0;

  if (balanceDue > 0) {
    errors.push({
      field: "tentative_tax_usd",
      code: "NON_ZERO_BALANCE_DUE",
      message:
        "TaxHoss V1 supports $0 balance-due Form 7004 extensions only. Form 7004 extends time to file—not time to pay; remit estimated tax directly via IRS Direct Pay or EFTPS.",
    });
  } else if (validFormCode === "12") {
    warnings.push(
      "Reminder for Form 1120 C-Corporations: Form 7004 extends time to file, not time to pay. Remit any corporate tax owed separately via EFTPS or IRS Direct Pay by the original due date."
    );
  }

  return {
    valid: errors.length === 0,
    mode: "live_stateless",
    irs_mef_transmission_active: false,
    derived_name_control: derived.control,
    name_control_rule: derived.rule,
    form_label: validFormCode ? FORM_LABELS[validFormCode] : null,
    original_due_date: originalDueDate,
    extended_due_date: extendedDueDate,
    balance_due_usd: balanceDue,
    errors,
    warnings,
  };
}

export function createSandboxFilingId(scenario: SandboxScenario): string {
  const prefix =
    scenario === "reject_name_control"
      ? "sbx_r900_"
      : scenario === "reject_duplicate_ein"
        ? "sbx_dup_"
        : "sbx_ok_";
  const randomPart = Math.random().toString(36).slice(2, 10);
  const stamp = Date.now().toString(36).slice(-4);
  return `${prefix}${stamp}${randomPart}`;
}

export function buildSandboxStatus(filingId: string) {
  const now = new Date().toISOString();

  if (filingId.startsWith("sbx_r900_")) {
    return {
      filing_id: filingId,
      mode: "sandbox" as const,
      status: "irs_rejected" as const,
      irs_submission_id: "99999920270740000900",
      accepted_at: null,
      extended_due_date: null,
      confirmation_pdf_url: null,
      irs_rejection_errors: [
        {
          rule_number: "R0000-900-01",
          message:
            "The return type indicated in the return header must match the return type established with the IRS for the EIN, or the Business Name Control does not match IRS records.",
          remediation:
            "Verify the exact 4-character Business Name Control on the taxpayer's IRS CP 575 or Letter 147C (not a DBA) and confirm Form Code (09, 25, or 12), then re-validate and prepare a corrected draft.",
        },
      ],
      updated_at: now,
      sandbox_notice:
        "Simulated IRS MeF rejection for agent self-healing tests. No live IRS transmission occurred.",
    };
  }

  if (filingId.startsWith("sbx_dup_")) {
    return {
      filing_id: filingId,
      mode: "sandbox" as const,
      status: "irs_rejected" as const,
      irs_submission_id: "99999920270740000901",
      accepted_at: null,
      extended_due_date: null,
      confirmation_pdf_url: null,
      irs_rejection_errors: [
        {
          rule_number: "R0000-932-02",
          message:
            "A Form 7004 extension for this EIN, form code, and tax period has already been accepted by the IRS.",
          remediation:
            "Inform the taxpayer that an IRS Form 7004 extension is already on file for this tax year; do not retransmit.",
        },
      ],
      updated_at: now,
      sandbox_notice:
        "Simulated IRS MeF duplicate-EIN rejection for agent testing. No live IRS transmission occurred.",
    };
  }

  return {
    filing_id: filingId,
    mode: "sandbox" as const,
    status: "irs_accepted" as const,
    irs_submission_id: "99999920270740000104",
    accepted_at: now,
    extended_due_date: "2027-09-15",
    confirmation_pdf_url: `${SITE_CONFIG.url}/chatbot-form-7004-4868#sandbox`,
    irs_rejection_errors: [],
    updated_at: now,
    sandbox_notice:
      "Simulated IRS MeF acceptance for sandbox testing. Production MeF transmission opens after IRS certification.",
  };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_SCENARIOS = new Set<SandboxScenario>([
  "accepted",
  "reject_name_control",
  "reject_duplicate_ein",
]);

export interface PrepareDraftInput extends Form7004ValidationInput {
  receipt_email?: unknown;
  sandbox_scenario?: unknown;
}

export function prepareSandboxDraft(input: PrepareDraftInput):
  | { ok: true; draft: Record<string, unknown> }
  | { ok: false; validation: Form7004ValidationResult } {
  const validation = validateForm7004(input);
  const receiptEmail =
    typeof input.receipt_email === "string"
      ? input.receipt_email.trim().toLowerCase()
      : "";

  if (!EMAIL_REGEX.test(receiptEmail) || receiptEmail.length > 254) {
    validation.valid = false;
    validation.errors.push({
      field: "receipt_email",
      code: "INVALID_RECEIPT_EMAIL",
      message:
        "receipt_email must be a valid email address where the IRS Accepted PDF confirmation will be sent.",
    });
  }

  if (!validation.valid) {
    return { ok: false, validation };
  }

  const requestedScenario =
    typeof input.sandbox_scenario === "string" &&
    ALLOWED_SCENARIOS.has(input.sandbox_scenario as SandboxScenario)
      ? (input.sandbox_scenario as SandboxScenario)
      : "accepted";

  const filingId = createSandboxFilingId(requestedScenario);
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

  return {
    ok: true,
    draft: {
      filing_id: filingId,
      review_url: `${SITE_CONFIG.url}/chatbot-form-7004-4868#sandbox`,
      status_url: `${SITE_CONFIG.url}/api/v1/7004/status/${filingId}`,
      expires_at: expiresAt,
      price_usd: SITE_CONFIG.priceUsd,
      status: "sandbox_preview",
      mode: "sandbox",
      irs_mef_transmission_active: false,
      derived_name_control: validation.derived_name_control,
      original_due_date: validation.original_due_date,
      extended_due_date: validation.extended_due_date,
      sandbox_scenario: requestedScenario,
      sandbox_notice:
        "Sandbox mode active (pending IRS MeF certification). Zero PII was stored, no card was charged, and nothing was transmitted to the IRS. Poll status_url with check_status to test simulated IRS MeF acknowledgements or rejections.",
    },
  };
}

export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, Accept, Mcp-Session-Id, MCP-Protocol-Version",
  "Access-Control-Expose-Headers": "Mcp-Session-Id, MCP-Protocol-Version",
};
