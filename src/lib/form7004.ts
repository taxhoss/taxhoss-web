import { SITE_CONFIG } from "@/lib/config";
import {
  COMMON_7004_REJECT_CODES,
  IRS_MEF_7004_FIELD_LIMITS,
  deriveNameControl,
  explainRejectCode,
  validateForm7004 as validateForm7004Core,
  type Form7004Code,
  type Form7004FieldError,
  type Form7004ValidationInput,
  type Form7004ValidationResult as CoreForm7004ValidationResult,
  type IrsRejectCodeInfo,
  type UsAddressInput,
} from "../../packages/form-7004-validator/src/index";

export {
  COMMON_7004_REJECT_CODES,
  IRS_MEF_7004_FIELD_LIMITS,
  deriveNameControl,
  explainRejectCode,
};

export type {
  Form7004Code,
  Form7004FieldError,
  Form7004ValidationInput,
  IrsRejectCodeInfo,
  UsAddressInput,
};

export type SandboxScenario =
  | "accepted"
  | "reject_name_control"
  | "reject_duplicate_ein";

export interface Form7004ValidationResult extends CoreForm7004ValidationResult {
  mode: "live_stateless";
  irs_mef_transmission_active: false;
}

export function validateForm7004(
  input: Form7004ValidationInput
): Form7004ValidationResult {
  const core = validateForm7004Core(input);
  return {
    ...core,
    mode: "live_stateless",
    irs_mef_transmission_active: false,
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
        "Sandbox mode active (pending IRS MeF certification). Zero PII was stored, no card was charged, and nothing was transmitted to the IRS. Poll status_url with check_7004_status to test simulated IRS MeF acknowledgements or rejections.",
    },
  };
}

export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, Accept, Mcp-Session-Id, MCP-Protocol-Version",
  "Access-Control-Expose-Headers":
    "Mcp-Session-Id, MCP-Protocol-Version, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset, Retry-After",
};
