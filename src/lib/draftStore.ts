import crypto from "crypto";
import zlib from "zlib";
import { SITE_CONFIG } from "@/lib/config";
import {
  isDbDraftToken,
  isDbPersistenceEnabled,
  loadFilingDraftFromDb,
  saveFilingDraftToDb,
} from "@/lib/supabaseFilings";
import {
  Form7004Code,
  Form7004ValidationResult,
  PrepareDraftInput,
  SandboxScenario,
  buildSandboxStatus,
  createSandboxFilingId,
  validateForm7004,
} from "@/lib/form7004";

export const CONSENT_VERSION = "2026-12-v1";
const DRAFT_TTL_MS = 30 * 60 * 1000; // 30 minutes per IRS Pub. 4557 data minimization policy
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_SCENARIOS = new Set<SandboxScenario>([
  "accepted",
  "reject_name_control",
  "reject_duplicate_ein",
]);

export type DraftSourceChannel =
  | "pdf_acroform"
  | "pdf_text"
  | "json"
  | "manual"
  | "api"
  | "mcp";

export interface HostedForm7004Draft {
  v: 1;
  filing_id: string;
  mode: "sandbox";
  source_channel: DraftSourceChannel;
  created_at: string;
  expires_at: string;
  price_usd: number;
  sandbox_scenario: SandboxScenario;
  entity_name: string;
  ein: string;
  derived_name_control: string;
  name_control_rule: string;
  form_code: Form7004Code;
  form_label: string;
  tax_year: number;
  is_fiscal_year: boolean;
  tax_year_start?: string;
  tax_year_end?: string;
  original_due_date: string | null;
  extended_due_date: string | null;
  address: {
    street: string;
    street2?: string;
    city: string;
    state: string;
    zip: string;
  };
  tentative_tax_usd: number;
  payments_and_credits_usd: number;
  balance_due_usd: number;
  receipt_email: string;
  warnings: string[];
  platform_org_id?: string;
}

export interface HostedDraftResponse {
  filing_id: string;
  token: string;
  review_path: string;
  review_url: string;
  status_url: string;
  expires_at: string;
  price_usd: number;
  status: "sandbox_preview";
  mode: "sandbox";
  irs_mef_transmission_active: false;
  derived_name_control: string;
  original_due_date: string | null;
  extended_due_date: string | null;
  sandbox_scenario: SandboxScenario;
  sandbox_notice: string;
}

export type VerifyDraftResult =
  | { ok: true; draft: HostedForm7004Draft }
  | { ok: false; reason: "invalid" | "expired"; expiredAt?: string };

function getSandboxEncryptionKey(): Buffer {
  const secret =
    process.env.TAXHOSS_DRAFT_SECRET ||
    `taxhoss-sandbox-v1:${process.env.VERCEL_PROJECT_ID || "local-preview"}`;
  return crypto.createHash("sha256").update(secret).digest();
}

export function sealSandboxDraftToken(draft: HostedForm7004Draft): string {
  const key = getSandboxEncryptionKey();
  const iv = crypto.randomBytes(12);
  const compressed = zlib.deflateRawSync(Buffer.from(JSON.stringify(draft), "utf8"));
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(compressed), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const packed = Buffer.concat([iv, authTag, encrypted]);
  return `sbx1_${packed.toString("base64url")}`;
}

export function openSandboxDraftToken(token: string): VerifyDraftResult {
  if (!token || !token.startsWith("sbx1_") || token.length > 4096) {
    return { ok: false, reason: "invalid" };
  }

  try {
    const raw = Buffer.from(token.slice(5), "base64url");
    if (raw.length < 12 + 16 + 2) {
      return { ok: false, reason: "invalid" };
    }
    const iv = raw.subarray(0, 12);
    const authTag = raw.subarray(12, 28);
    const ciphertext = raw.subarray(28);

    const key = getSandboxEncryptionKey();
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(authTag);
    const compressed = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);
    const jsonText = zlib.inflateRawSync(compressed).toString("utf8");
    const parsed = JSON.parse(jsonText) as HostedForm7004Draft;

    if (!parsed || parsed.v !== 1 || !parsed.filing_id || !parsed.expires_at) {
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

export function maskEin(ein: string): string {
  const digits = ein.replace(/\D/g, "");
  if (digits.length !== 9) return "XX-XXXXXXX";
  return `**-***${digits.slice(-4)}`;
}

export interface CreateHostedDraftInput extends PrepareDraftInput {
  source_channel?: unknown;
  platform_org_id?: string;
}

const ALLOWED_CHANNELS = new Set<DraftSourceChannel>([
  "pdf_acroform",
  "pdf_text",
  "json",
  "manual",
  "api",
  "mcp",
]);

export function createHostedSandboxDraft(
  input: CreateHostedDraftInput,
  defaultChannel: DraftSourceChannel = "api"
):
  | { ok: true; draft: HostedDraftResponse }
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

  const sourceChannel =
    typeof input.source_channel === "string" &&
    ALLOWED_CHANNELS.has(input.source_channel as DraftSourceChannel)
      ? (input.source_channel as DraftSourceChannel)
      : defaultChannel;

  const now = Date.now();
  const createdAt = new Date(now).toISOString();
  const expiresAt = new Date(now + DRAFT_TTL_MS).toISOString();
  const filingId = createSandboxFilingId(requestedScenario);

  const rawAddress = (input.address ?? {}) as Record<string, unknown>;
  const einDigits = String(input.ein ?? "").replace(/\D/g, "");
  const formattedEin =
    einDigits.length === 9
      ? `${einDigits.slice(0, 2)}-${einDigits.slice(2)}`
      : String(input.ein ?? "").trim();

  const hostedDraft: HostedForm7004Draft = {
    v: 1,
    filing_id: filingId,
    mode: "sandbox",
    source_channel: sourceChannel,
    created_at: createdAt,
    expires_at: expiresAt,
    price_usd: SITE_CONFIG.priceUsd,
    sandbox_scenario: requestedScenario,
    entity_name: String(input.entity_name ?? "").trim(),
    ein: formattedEin,
    derived_name_control: validation.derived_name_control,
    name_control_rule: validation.name_control_rule,
    form_code: String(input.form_code).trim() as Form7004Code,
    form_label: validation.form_label ?? `Form Code ${String(input.form_code)}`,
    tax_year: Number(input.tax_year),
    is_fiscal_year: Boolean(input.is_fiscal_year),
    tax_year_start:
      typeof input.tax_year_start === "string" && input.tax_year_start.trim()
        ? input.tax_year_start.trim()
        : undefined,
    tax_year_end:
      typeof input.tax_year_end === "string" && input.tax_year_end.trim()
        ? input.tax_year_end.trim()
        : undefined,
    original_due_date: validation.original_due_date,
    extended_due_date: validation.extended_due_date,
    address: {
      street: String(rawAddress.street ?? "").trim(),
      street2:
        typeof rawAddress.street2 === "string" && rawAddress.street2.trim()
          ? rawAddress.street2.trim()
          : undefined,
      city: String(rawAddress.city ?? "").trim(),
      state: String(rawAddress.state ?? "").trim().toUpperCase(),
      zip: String(rawAddress.zip ?? "").trim(),
    },
    tentative_tax_usd:
      input.tentative_tax_usd === undefined ? 0 : Number(input.tentative_tax_usd),
    payments_and_credits_usd:
      input.payments_and_credits_usd === undefined
        ? 0
        : Number(input.payments_and_credits_usd),
    balance_due_usd: validation.balance_due_usd,
    receipt_email: receiptEmail,
    warnings: validation.warnings,
    ...(input.platform_org_id ? { platform_org_id: input.platform_org_id } : {}),
  };

  const token = sealSandboxDraftToken(hostedDraft);
  const reviewPath = `/7004/${token}`;

  return {
    ok: true,
    draft: {
      filing_id: filingId,
      token,
      review_path: reviewPath,
      review_url: `${SITE_CONFIG.url}${reviewPath}`,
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
        "Sandbox mode active (pending IRS MeF certification). Open review_url to inspect the hosted Form 7004 review & IRC §7216 authorization flow. Zero PII was stored, no card was charged, and nothing was transmitted to the IRS.",
    },
  };
}

export interface AuthorizeDraftPayload {
  token?: unknown;
  signer_name?: unknown;
  accuracy_attested?: unknown;
  irc_7216_consent?: unknown;
  extension_scope_acknowledged?: unknown;
}

export function authorizeSandboxDraft(payload: AuthorizeDraftPayload):
  | {
      ok: true;
      authorization: {
        authorization_id: string;
        filing_id: string;
        mode: "sandbox";
        irs_mef_transmission_active: false;
        consent_version: string;
        consented_at: string;
        signer_name: string;
        price_usd_scheduled: number;
        amount_charged_usd: 0;
        ein_masked: string;
        status_snapshot: ReturnType<typeof buildSandboxStatus>;
      };
    }
  | { ok: false; status: number; code: string; message: string } {
  const token = typeof payload.token === "string" ? payload.token.trim() : "";
  const verified = openSandboxDraftToken(token);
  if (!verified.ok) {
    if (verified.reason === "expired") {
      return {
        ok: false,
        status: 410,
        code: "DRAFT_EXPIRED",
        message:
          "This hosted Form 7004 review link expired after 30 minutes per our IRS Pub. 4557 data-minimization policy. Re-upload or prepare a fresh draft.",
      };
    }
    return {
      ok: false,
      status: 400,
      code: "INVALID_DRAFT_TOKEN",
      message: "Draft review token is invalid or malformed.",
    };
  }

  const signerName =
    typeof payload.signer_name === "string" ? payload.signer_name.trim() : "";
  if (signerName.length < 2 || signerName.length > 100) {
    return {
      ok: false,
      status: 422,
      code: "SIGNER_NAME_REQUIRED",
      message:
        "Please enter the full name of the authorized business representative authorizing this filing.",
    };
  }

  if (
    payload.accuracy_attested !== true ||
    payload.irc_7216_consent !== true ||
    payload.extension_scope_acknowledged !== true
  ) {
    return {
      ok: false,
      status: 422,
      code: "CONSENT_REQUIRED",
      message:
        "All three explicit statutory review, IRC §7216 consent, and extension-scope acknowledgements are required before authorization.",
    };
  }

  const draft = verified.draft;
  const consentedAt = new Date().toISOString();
  const authId = `auth_sbx_${crypto.randomBytes(8).toString("hex")}`;
  const statusSnapshot = buildSandboxStatus(draft.filing_id);

  // Align simulated extended due date with the actual computed Form 7004 due date
  if (statusSnapshot.status === "irs_accepted" && draft.extended_due_date) {
    statusSnapshot.extended_due_date = draft.extended_due_date;
  }

  return {
    ok: true,
    authorization: {
      authorization_id: authId,
      filing_id: draft.filing_id,
      mode: "sandbox",
      irs_mef_transmission_active: false,
      consent_version: CONSENT_VERSION,
      consented_at: consentedAt,
      signer_name: signerName,
      price_usd_scheduled: draft.price_usd,
      amount_charged_usd: 0,
      ein_masked: maskEin(draft.ein),
      status_snapshot: statusSnapshot,
    },
  };
}

/**
 * Resolves either a Supabase-persisted high-entropy `tok_...` draft OR a
 * stateless AES-256-GCM `sbx1_...` sandbox draft token.
 */
export async function resolveHostedDraftToken(
  token: string
): Promise<VerifyDraftResult> {
  if (isDbDraftToken(token)) {
    return loadFilingDraftFromDb(token);
  }
  return openSandboxDraftToken(token);
}

/**
 * Creates a hosted Form 7004 draft:
 * - Persists encrypted payload to Supabase `filing_drafts` (`tok_...`) when
 *   TAXHOSS_ENABLE_DB_DRAFTS=true + Supabase env vars are configured.
 * - Otherwise returns a zero-PII stateless AES-256-GCM `sbx1_...` token.
 */
export async function createHostedDraftAsync(
  input: CreateHostedDraftInput,
  defaultChannel: DraftSourceChannel = "api"
): Promise<
  | { ok: true; draft: HostedDraftResponse; persisted: boolean }
  | { ok: false; validation: Form7004ValidationResult }
> {
  const base = createHostedSandboxDraft(input, defaultChannel);
  if (!base.ok) return base;

  if (!isDbPersistenceEnabled()) {
    return { ...base, persisted: false };
  }

  const unpacked = openSandboxDraftToken(base.draft.token);
  if (!unpacked.ok) {
    return { ...base, persisted: false };
  }

  const { token } = await saveFilingDraftToDb(unpacked.draft);
  const reviewPath = `/7004/${token}`;
  return {
    ok: true,
    persisted: true,
    draft: {
      ...base.draft,
      token,
      review_path: reviewPath,
      review_url: `${SITE_CONFIG.url}${reviewPath}`,
    },
  };
}
