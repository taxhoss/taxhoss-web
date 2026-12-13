import crypto from "crypto";
import zlib from "zlib";
import { SITE_CONFIG } from "@/lib/config";
import {
  FORM_4868_PRICE_USD,
  Form4868FilingStatus,
  Form4868SandboxScenario,
  Form4868ValidationInput,
  Form4868ValidationResult,
  createSandbox4868FilingId,
  validateForm4868,
} from "@/lib/form4868";
import { IRS_MEF_NAMESPACE, escapeXml } from "@/lib/mef7004Xml";
import {
  isDbDraftToken,
  isDbPersistenceEnabled,
  loadForm4868DraftFromDb,
  saveForm4868DraftToDb,
} from "@/lib/supabaseFilings";

const DRAFT_TTL_MS = 30 * 60 * 1000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_SCENARIOS = new Set<Form4868SandboxScenario>([
  "accepted",
  "reject_ssn_name_control",
  "reject_duplicate_ssn",
]);

export type Form4868SourceChannel =
  | "pdf_acroform"
  | "pdf_text"
  | "json"
  | "manual"
  | "api"
  | "mcp";

/**
 * Ephemeral hosted Form 4868 draft payload.
 * INVARIANT: NEVER contains SSN or Spouse SSN — personal SSNs are collected
 * exclusively inside the hosted TLS /4868/<token> authorization form.
 */
export interface HostedForm4868Draft {
  v: 1;
  form: "4868";
  filing_id: string;
  mode: "sandbox";
  source_channel: Form4868SourceChannel;
  created_at: string;
  expires_at: string;
  price_usd: number;
  sandbox_scenario: Form4868SandboxScenario;
  filing_status: Form4868FilingStatus;
  first_name: string;
  middle_initial?: string;
  last_name: string;
  spouse_first_name?: string;
  spouse_middle_initial?: string;
  spouse_last_name?: string;
  is_single_member_llc: boolean;
  derived_name_control: string;
  spouse_name_control: string | null;
  name_control_rule: string;
  tax_year: number;
  original_due_date: string | null;
  extended_due_date: string | null;
  address: {
    street: string;
    street2?: string;
    city: string;
    state: string;
    zip: string;
  };
  estimated_total_tax_usd: number;
  total_payments_usd: number;
  balance_due_usd: number;
  amount_paying_usd: number;
  is_out_of_country: boolean;
  is_form_1040nr_no_wages: boolean;
  receipt_email: string;
  warnings: string[];
  platform_org_id?: string;
}

export interface HostedForm4868DraftResponse {
  filing_id: string;
  form: "4868";
  token: string;
  review_path: string;
  review_url: string;
  status_url: string;
  expires_at: string;
  price_usd: number;
  status: "sandbox_preview";
  mode: "sandbox";
  irs_mef_transmission_active: false;
  ssn_collected_on_hosted_page_only: true;
  derived_name_control: string;
  original_due_date: string | null;
  extended_due_date: string | null;
  sandbox_scenario: Form4868SandboxScenario;
  sandbox_notice: string;
}

export type Verify4868DraftResult =
  | { ok: true; draft: HostedForm4868Draft }
  | { ok: false; reason: "invalid" | "expired"; expiredAt?: string };

function getEncryptionKey(): Buffer {
  const secret =
    process.env.TAXHOSS_DRAFT_SECRET ||
    `taxhoss-sandbox-v1:${process.env.VERCEL_PROJECT_ID || "local-preview"}`;
  return crypto.createHash("sha256").update(secret).digest();
}

export function sealForm4868DraftToken(draft: HostedForm4868Draft): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const compressed = zlib.deflateRawSync(
    Buffer.from(JSON.stringify(draft), "utf8")
  );
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(compressed), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `sbx4868_${Buffer.concat([iv, authTag, encrypted]).toString("base64url")}`;
}

export function openForm4868DraftToken(token: string): Verify4868DraftResult {
  if (!token || !token.startsWith("sbx4868_") || token.length > 4096) {
    return { ok: false, reason: "invalid" };
  }
  try {
    const raw = Buffer.from(token.slice("sbx4868_".length), "base64url");
    if (raw.length < 12 + 16 + 2) return { ok: false, reason: "invalid" };
    const iv = raw.subarray(0, 12);
    const authTag = raw.subarray(12, 28);
    const ciphertext = raw.subarray(28);

    const decipher = crypto.createDecipheriv("aes-256-gcm", getEncryptionKey(), iv);
    decipher.setAuthTag(authTag);
    const compressed = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);
    const parsed = JSON.parse(
      zlib.inflateRawSync(compressed).toString("utf8")
    ) as HostedForm4868Draft;

    if (!parsed || parsed.v !== 1 || parsed.form !== "4868" || !parsed.expires_at) {
      return { ok: false, reason: "invalid" };
    }
    if (Date.now() > Date.parse(parsed.expires_at)) {
      return { ok: false, reason: "expired", expiredAt: parsed.expires_at };
    }
    return { ok: true, draft: parsed };
  } catch {
    return { ok: false, reason: "invalid" };
  }
}

export interface Create4868DraftInput extends Form4868ValidationInput {
  receipt_email?: unknown;
  sandbox_scenario?: unknown;
  source_channel?: unknown;
  platform_org_id?: string;
}

const ALLOWED_CHANNELS = new Set<Form4868SourceChannel>([
  "pdf_acroform",
  "pdf_text",
  "json",
  "manual",
  "api",
  "mcp",
]);

export function createHosted4868Draft(
  input: Create4868DraftInput,
  defaultChannel: Form4868SourceChannel = "api"
):
  | { ok: true; draft: HostedForm4868DraftResponse }
  | { ok: false; validation: Form4868ValidationResult } {
  const validation = validateForm4868(input);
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
        "receipt_email must be a valid email address for the IRS Accepted PDF confirmation.",
    });
  }

  if (!validation.valid) {
    return { ok: false, validation };
  }

  const scenario =
    typeof input.sandbox_scenario === "string" &&
    ALLOWED_SCENARIOS.has(input.sandbox_scenario as Form4868SandboxScenario)
      ? (input.sandbox_scenario as Form4868SandboxScenario)
      : "accepted";

  const channel =
    typeof input.source_channel === "string" &&
    ALLOWED_CHANNELS.has(input.source_channel as Form4868SourceChannel)
      ? (input.source_channel as Form4868SourceChannel)
      : defaultChannel;

  const now = Date.now();
  const createdAt = new Date(now).toISOString();
  const expiresAt = new Date(now + DRAFT_TTL_MS).toISOString();
  const filingId = createSandbox4868FilingId(scenario);
  const addr = (input.address ?? {}) as Record<string, unknown>;
  const filingStatus: Form4868FilingStatus =
    input.filing_status === "married_filing_jointly"
      ? "married_filing_jointly"
      : "single_or_hoh";

  const hostedDraft: HostedForm4868Draft = {
    v: 1,
    form: "4868",
    filing_id: filingId,
    mode: "sandbox",
    source_channel: channel,
    created_at: createdAt,
    expires_at: expiresAt,
    price_usd: FORM_4868_PRICE_USD,
    sandbox_scenario: scenario,
    filing_status: filingStatus,
    first_name: String(input.first_name ?? "").trim(),
    middle_initial:
      typeof input.middle_initial === "string" && input.middle_initial.trim()
        ? input.middle_initial.trim().toUpperCase().slice(0, 1)
        : undefined,
    last_name: String(input.last_name ?? "").trim(),
    spouse_first_name:
      filingStatus === "married_filing_jointly" &&
      typeof input.spouse_first_name === "string"
        ? input.spouse_first_name.trim()
        : undefined,
    spouse_middle_initial:
      filingStatus === "married_filing_jointly" &&
      typeof input.spouse_middle_initial === "string" &&
      input.spouse_middle_initial.trim()
        ? input.spouse_middle_initial.trim().toUpperCase().slice(0, 1)
        : undefined,
    spouse_last_name:
      filingStatus === "married_filing_jointly" &&
      typeof input.spouse_last_name === "string"
        ? input.spouse_last_name.trim()
        : undefined,
    is_single_member_llc: Boolean(input.is_single_member_llc),
    derived_name_control: validation.derived_name_control,
    spouse_name_control: validation.spouse_name_control,
    name_control_rule: validation.name_control_rule,
    tax_year: Number(input.tax_year),
    original_due_date: validation.original_due_date,
    extended_due_date: validation.extended_due_date,
    address: {
      street: String(addr.street ?? "").trim(),
      street2:
        typeof addr.street2 === "string" && addr.street2.trim()
          ? addr.street2.trim()
          : undefined,
      city: String(addr.city ?? "").trim(),
      state: String(addr.state ?? "").trim().toUpperCase(),
      zip: String(addr.zip ?? "").trim(),
    },
    estimated_total_tax_usd: validation.estimated_total_tax_usd,
    total_payments_usd: validation.total_payments_usd,
    balance_due_usd: validation.balance_due_usd,
    amount_paying_usd: validation.amount_paying_usd,
    is_out_of_country: Boolean(input.is_out_of_country),
    is_form_1040nr_no_wages: Boolean(input.is_form_1040nr_no_wages),
    receipt_email: receiptEmail,
    warnings: validation.warnings,
    ...(input.platform_org_id ? { platform_org_id: input.platform_org_id } : {}),
  };

  const token = sealForm4868DraftToken(hostedDraft);
  const reviewPath = `/4868/${token}`;

  return {
    ok: true,
    draft: {
      filing_id: filingId,
      form: "4868",
      token,
      review_path: reviewPath,
      review_url: `${SITE_CONFIG.url}${reviewPath}`,
      status_url: `${SITE_CONFIG.url}/api/v1/4868/status/${filingId}`,
      expires_at: expiresAt,
      price_usd: FORM_4868_PRICE_USD,
      status: "sandbox_preview",
      mode: "sandbox",
      irs_mef_transmission_active: false,
      ssn_collected_on_hosted_page_only: true,
      derived_name_control: validation.derived_name_control,
      original_due_date: validation.original_due_date,
      extended_due_date: validation.extended_due_date,
      sandbox_scenario: scenario,
      sandbox_notice:
        "Sandbox mode active (Form 4868 — $5 flat at launch). Open review_url in the taxpayer's browser to enter SSN securely inside TLS, grant IRC §7216 consent, and complete filing. Zero SSN was stored.",
    },
  };
}

/**
 * Resolves a hosted Form 4868 draft token from Supabase (short `tok_...`) when
 * encrypted DB persistence is active, or falls back to stateless `sbx4868_...` tokens.
 */
export async function resolveHosted4868DraftToken(
  token: string
): Promise<Verify4868DraftResult> {
  if (isDbDraftToken(token)) {
    return loadForm4868DraftFromDb(token);
  }
  return openForm4868DraftToken(token);
}

/**
 * Creates a hosted Form 4868 draft (ZERO SSN stored), persisting an encrypted 30-minute
 * DB draft with a short `tok_...` URL when Supabase persistence is enabled.
 */
export async function createHosted4868DraftAsync(
  input: Create4868DraftInput,
  defaultChannel: Form4868SourceChannel = "api"
): Promise<
  | { ok: true; draft: HostedForm4868DraftResponse }
  | { ok: false; validation: Form4868ValidationResult }
> {
  const base = createHosted4868Draft(input, defaultChannel);
  if (!base.ok || !isDbPersistenceEnabled()) {
    return base;
  }

  const opened = openForm4868DraftToken(base.draft.token);
  if (!opened.ok) {
    return base;
  }

  const { token } = await saveForm4868DraftToDb(opened.draft);
  const reviewPath = `/4868/${token}`;

  return {
    ok: true,
    draft: {
      ...base.draft,
      token,
      review_path: reviewPath,
      review_url: `${SITE_CONFIG.url}${reviewPath}`,
    },
  };
}

/**
 * Builds a masked preview of the IRS MeF Form 4868 XML structure (never prints
 * raw SSN into client-visible XML previews; uses masked SSN token in preview).
 */
export function buildForm4868MaskedXmlPreview(
  draft: HostedForm4868Draft,
  ssnMasked: string
): string {
  const fullName = [draft.first_name, draft.middle_initial, draft.last_name]
    .filter(Boolean)
    .join(" ");
  const zipClean = draft.address.zip.replace(/\D/g, "");
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<Return xmlns="${IRS_MEF_NAMESPACE}" returnVersion="${draft.tax_year}v1.0">`,
    `  <ReturnHeader binaryAttachmentCnt="0">`,
    `    <TaxYr>${draft.tax_year}</TaxYr>`,
    `    <ReturnTypeCd>4868</ReturnTypeCd>`,
    `    <Filer>`,
    `      <PrimarySSN>${escapeXml(ssnMasked)}</PrimarySSN>`,
    `      <NameLine1Txt>${escapeXml(fullName.toUpperCase().slice(0, 35))}</NameLine1Txt>`,
    `      <PrimaryNameControlTxt>${escapeXml(draft.derived_name_control)}</PrimaryNameControlTxt>`,
    `      <USAddress>`,
    `        <AddressLine1Txt>${escapeXml(draft.address.street.slice(0, 35))}</AddressLine1Txt>`,
    `        <CityNm>${escapeXml(draft.address.city.slice(0, 22))}</CityNm>`,
    `        <StateAbbreviationCd>${escapeXml(draft.address.state)}</StateAbbreviationCd>`,
    `        <ZIPCd>${escapeXml(zipClean)}</ZIPCd>`,
    `      </USAddress>`,
    `    </Filer>`,
    `  </ReturnHeader>`,
    `  <ReturnData documentCnt="1">`,
    `    <IRS4868 documentId="IRS4868">`,
    `      <TotalTaxLiabilityAmt>${draft.estimated_total_tax_usd}</TotalTaxLiabilityAmt>`,
    `      <TotalPaymentsAmt>${draft.total_payments_usd}</TotalPaymentsAmt>`,
    `      <BalanceDueAmt>${draft.balance_due_usd}</BalanceDueAmt>`,
    `      <TaxpayerPaymentAmt>${draft.amount_paying_usd}</TaxpayerPaymentAmt>`,
    ...(draft.is_out_of_country
      ? [`      <OutOfCountryInd>X</OutOfCountryInd>`]
      : []),
    ...(draft.is_form_1040nr_no_wages
      ? [`      <Form1040NRNoWagesInd>X</Form1040NRNoWagesInd>`]
      : []),
    `    </IRS4868>`,
    `  </ReturnData>`,
    `</Return>`,
  ].join("\n");
}
