import crypto from "crypto";
import zlib from "zlib";
import { HostedForm7004Draft, VerifyDraftResult } from "@/lib/draftStore";

const DB_TOKEN_REGEX = /^tok_[a-f0-9]{48,64}$/;

export function isDbPersistenceEnabled(): boolean {
  return Boolean(
    process.env.SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      process.env.TAXHOSS_ENABLE_DB_DRAFTS === "true"
  );
}

export function isDbDraftToken(token: string): boolean {
  return DB_TOKEN_REGEX.test(token);
}

function getDbEncryptionKey(): Buffer {
  const secret = process.env.TAXHOSS_DRAFT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "TAXHOSS_DRAFT_SECRET (min 16 chars) is required when TAXHOSS_ENABLE_DB_DRAFTS=true."
    );
  }
  return crypto.createHash("sha256").update(secret).digest();
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function hashClientIp(ip: string | null): string | null {
  if (!ip) return null;
  const salt = process.env.TAXHOSS_DRAFT_SECRET || "taxhoss-ip-salt-v1";
  return crypto.createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export function encryptToPgBytea(plaintext: string): string {
  const key = getDbEncryptionKey();
  const iv = crypto.randomBytes(12);
  const compressed = zlib.deflateRawSync(Buffer.from(plaintext, "utf8"));
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(compressed), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `\\x${Buffer.concat([iv, authTag, encrypted]).toString("hex")}`;
}

export function decryptFromPgBytea(byteaValue: string): string {
  const hex = byteaValue.startsWith("\\x") ? byteaValue.slice(2) : byteaValue;
  const raw = Buffer.from(hex, "hex");
  if (raw.length < 12 + 16 + 2) {
    throw new Error("Encrypted payload is truncated.");
  }
  const iv = raw.subarray(0, 12);
  const authTag = raw.subarray(12, 28);
  const ciphertext = raw.subarray(28);
  const key = getDbEncryptionKey();
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);
  const compressed = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]);
  return zlib.inflateRawSync(compressed).toString("utf8");
}

function getSupabaseRestConfig(): {
  baseUrl: string;
  headers: Record<string, string>;
} {
  const url = (process.env.SUPABASE_URL ?? "").replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    apikey: key,
  };
  if (key.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${key}`;
  }
  return { baseUrl: `${url}/rest/v1`, headers };
}

export async function saveFilingDraftToDb(
  draft: HostedForm7004Draft
): Promise<{ token: string }> {
  const token = `tok_${crypto.randomBytes(24).toString("hex")}`;
  const { baseUrl, headers } = getSupabaseRestConfig();

  const res = await fetch(`${baseUrl}/filing_drafts`, {
    method: "POST",
    headers: { ...headers, Prefer: "return=minimal" },
    body: JSON.stringify({
      filing_id: draft.filing_id,
      token_hash: hashToken(token),
      mode: draft.mode,
      source_channel: draft.source_channel,
      encrypted_payload: encryptToPgBytea(JSON.stringify(draft)),
      encryption_key_version: "v1",
      form_code: draft.form_code,
      tax_year: draft.tax_year,
      price_usd: draft.price_usd,
      expires_at: draft.expires_at,
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Supabase filing_drafts insert failed (${res.status}): ${detail}`);
  }

  return { token };
}

export async function loadFilingDraftFromDb(
  token: string
): Promise<VerifyDraftResult> {
  if (!isDbDraftToken(token) || !isDbPersistenceEnabled()) {
    return { ok: false, reason: "invalid" };
  }

  try {
    const { baseUrl, headers } = getSupabaseRestConfig();
    const tokenHash = hashToken(token);
    const res = await fetch(
      `${baseUrl}/filing_drafts?token_hash=eq.${encodeURIComponent(tokenHash)}&select=encrypted_payload,expires_at,consumed_at&limit=1`,
      { headers, cache: "no-store" }
    );
    if (!res.ok) return { ok: false, reason: "invalid" };
    const rows = (await res.json()) as Array<{
      encrypted_payload: string;
      expires_at: string;
      consumed_at: string | null;
    }>;
    const row = rows[0];
    if (!row) return { ok: false, reason: "invalid" };

    if (!row.consumed_at && Date.now() > Date.parse(row.expires_at)) {
      return { ok: false, reason: "expired", expiredAt: row.expires_at };
    }

    const draft = JSON.parse(
      decryptFromPgBytea(row.encrypted_payload)
    ) as HostedForm7004Draft;
    return { ok: true, draft };
  } catch {
    return { ok: false, reason: "invalid" };
  }
}

export async function persistAuthorizedFilingToDb(params: {
  token: string;
  draft: HostedForm7004Draft;
  authorizationId: string;
  consentVersion: string;
  signerName: string;
  consentedAt: string;
  initialStatus: "authorized_unpaid" | "paid_queued";
  mefSubmissionXml?: string;
  clientIp: string | null;
  userAgent: string | null;
}): Promise<void> {
  if (!isDbPersistenceEnabled()) return;
  const { baseUrl, headers } = getSupabaseRestConfig();

  // 1. Upsert filing record with encrypted payload + MeF XML (preserving existing NOT NULL schema columns with zero raw PII in JSONB)
  const filingRes = await fetch(`${baseUrl}/filings?on_conflict=filing_id`, {
    method: "POST",
    headers: {
      ...headers,
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify({
      filing_id: params.draft.filing_id,
      checkout_token: hashToken(params.token),
      mode: params.draft.mode,
      sandbox_mode: String(params.draft.mode) !== "production",
      price_usd: Math.round(params.draft.price_usd),
      receipt_email: params.draft.receipt_email,
      status: params.initialStatus,
      form_code: params.draft.form_code,
      tax_year: params.draft.tax_year,
      derived_name_control: params.draft.derived_name_control,
      effective_name_control: params.draft.derived_name_control,
      original_due_date: params.draft.original_due_date,
      extended_due_date: params.draft.extended_due_date,
      request_payload: {
        redacted: true,
        source_channel: params.draft.source_channel,
        encrypted_column: "encrypted_filing_payload",
      },
      validation_result: {
        valid: true,
        derived_name_control: params.draft.derived_name_control,
      },
      consent_accepted_at: params.consentedAt,
      tos_version: params.consentVersion,
      expires_at: params.draft.expires_at,
      encrypted_filing_payload: encryptToPgBytea(JSON.stringify(params.draft)),
      encrypted_mef_xml: params.mefSubmissionXml
        ? encryptToPgBytea(params.mefSubmissionXml)
        : null,
      updated_at: params.consentedAt,
    }),
  });
  if (!filingRes.ok) {
    const detail = await filingRes.text();
    throw new Error(`Supabase filings upsert failed (${filingRes.status}): ${detail}`);
  }

  // 2. Insert immutable IRC §7216 consent audit log
  const consentRes = await fetch(`${baseUrl}/consent_audit_logs`, {
    method: "POST",
    headers: { ...headers, Prefer: "return=minimal" },
    body: JSON.stringify({
      authorization_id: params.authorizationId,
      filing_id: params.draft.filing_id,
      consent_version: params.consentVersion,
      signer_name: params.signerName,
      accuracy_attested: true,
      irc_7216_consent: true,
      extension_scope_acknowledged: true,
      ip_hash: hashClientIp(params.clientIp),
      user_agent: (params.userAgent ?? "").slice(0, 240) || null,
      consented_at: params.consentedAt,
    }),
  });
  if (!consentRes.ok) {
    const detail = await consentRes.text();
    throw new Error(
      `Supabase consent_audit_logs insert failed (${consentRes.status}): ${detail}`
    );
  }

  // 3. Mark DB draft as consumed (if DB-backed tok_ token)
  if (isDbDraftToken(params.token)) {
    await fetch(
      `${baseUrl}/filing_drafts?token_hash=eq.${encodeURIComponent(hashToken(params.token))}`,
      {
        method: "PATCH",
        headers: { ...headers, Prefer: "return=minimal" },
        body: JSON.stringify({ consumed_at: params.consentedAt }),
      }
    );
  }
}

export async function recordStripePaymentInDb(params: {
  filingId: string;
  stripeCheckoutSessionId?: string | null;
  stripePaymentIntentId?: string | null;
  amountUsd: number;
  currency?: string;
  paymentStatus: "pending" | "succeeded" | "failed" | "refunded";
}): Promise<void> {
  if (!isDbPersistenceEnabled()) return;
  const { baseUrl, headers } = getSupabaseRestConfig();
  const now = new Date().toISOString();

  // Upsert payment row idempotently by stripe_checkout_session_id when available
  const conflictTarget = params.stripeCheckoutSessionId
    ? "?on_conflict=stripe_checkout_session_id"
    : "";
  const payRes = await fetch(`${baseUrl}/filing_payments${conflictTarget}`, {
    method: "POST",
    headers: {
      ...headers,
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify({
      filing_id: params.filingId,
      stripe_checkout_session_id: params.stripeCheckoutSessionId ?? null,
      stripe_payment_intent_id: params.stripePaymentIntentId ?? null,
      amount_usd: params.amountUsd,
      currency: (params.currency ?? "usd").toLowerCase(),
      payment_status: params.paymentStatus,
      updated_at: now,
    }),
  });

  if (!payRes.ok) {
    const detail = await payRes.text();
    throw new Error(
      `Supabase filing_payments upsert failed (${payRes.status}): ${detail}`
    );
  }

  // Advance filing state to paid_queued on payment success
  if (params.paymentStatus === "succeeded") {
    await fetch(
      `${baseUrl}/filings?filing_id=eq.${encodeURIComponent(params.filingId)}`,
      {
        method: "PATCH",
        headers: { ...headers, Prefer: "return=minimal" },
        body: JSON.stringify({
          status: "paid_queued",
          updated_at: now,
        }),
      }
    );
  }
}

export interface PersistedFilingStatus {
  filing_id: string;
  mode: "sandbox" | "production";
  status: string;
  irs_submission_id: string | null;
  accepted_at: string | null;
  extended_due_date: string | null;
  confirmation_pdf_url: string | null;
  irs_rejection_errors: Array<{
    rule_number: string;
    message: string;
    remediation?: string;
  }>;
  updated_at: string;
}

export async function getFilingStatusFromDb(
  filingId: string
): Promise<PersistedFilingStatus | null> {
  if (!isDbPersistenceEnabled()) return null;
  try {
    const { baseUrl, headers } = getSupabaseRestConfig();
    const res = await fetch(
      `${baseUrl}/filings?filing_id=eq.${encodeURIComponent(filingId)}&select=filing_id,mode,status,irs_submission_id,accepted_at,extended_due_date,irs_rejection_errors,updated_at&limit=1`,
      { headers, cache: "no-store" }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{
      filing_id: string;
      mode: "sandbox" | "production";
      status: string;
      irs_submission_id: string | null;
      accepted_at: string | null;
      extended_due_date: string | null;
      irs_rejection_errors: Array<{
        rule_number: string;
        message: string;
        remediation?: string;
      }>;
      updated_at: string;
    }>;
    const row = rows[0];
    if (!row) return null;

    return {
      filing_id: row.filing_id,
      mode: row.mode,
      status: row.status,
      irs_submission_id: row.irs_submission_id,
      accepted_at: row.accepted_at,
      extended_due_date: row.extended_due_date,
      confirmation_pdf_url: null,
      irs_rejection_errors: Array.isArray(row.irs_rejection_errors)
        ? row.irs_rejection_errors
        : [],
      updated_at: row.updated_at,
    };
  } catch {
    return null;
  }
}

export interface WorkerFilingRecord {
  filing_id: string;
  mode: "sandbox" | "production";
  status: "paid_queued" | "transmitted_to_irs";
  irs_submission_id: string | null;
  draft: HostedForm7004Draft;
}

/**
 * Fetches queued or in-flight filings for the MeF A2A worker, decrypting the
 * Form 7004 payload strictly in memory for XML generation or receipt delivery.
 */
export async function listFilingsForWorkerFromDb(
  status: "paid_queued" | "transmitted_to_irs",
  limit: number = 10
): Promise<WorkerFilingRecord[]> {
  if (!isDbPersistenceEnabled()) return [];
  const { baseUrl, headers } = getSupabaseRestConfig();
  const safeLimit = Math.max(1, Math.min(50, Math.floor(limit)));
  const res = await fetch(
    `${baseUrl}/filings?status=eq.${encodeURIComponent(status)}&order=updated_at.asc&limit=${safeLimit}&select=filing_id,mode,status,irs_submission_id,encrypted_filing_payload`,
    { headers, cache: "no-store" }
  );
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(
      `Supabase worker queue query failed (${res.status}): ${detail}`
    );
  }

  const rows = (await res.json()) as Array<{
    filing_id: string;
    mode: "sandbox" | "production";
    status: "paid_queued" | "transmitted_to_irs";
    irs_submission_id: string | null;
    encrypted_filing_payload: string;
  }>;

  const records: WorkerFilingRecord[] = [];
  for (const row of rows) {
    try {
      const draft = JSON.parse(
        decryptFromPgBytea(row.encrypted_filing_payload)
      ) as HostedForm7004Draft;
      records.push({
        filing_id: row.filing_id,
        mode: row.mode,
        status: row.status,
        irs_submission_id: row.irs_submission_id,
        draft,
      });
    } catch {
      // Skip unreadable ciphertext without crashing entire batch
    }
  }
  return records;
}

/**
 * Optimistically transitions a filing from `paid_queued` -> `transmitted_to_irs`
 * and archives the exact XSD-validated MeF submission XML + 20-char SubmissionId.
 */
export async function markFilingTransmittedInDb(params: {
  filingId: string;
  irsSubmissionId: string;
  submissionXml: string;
}): Promise<void> {
  if (!isDbPersistenceEnabled()) return;
  const { baseUrl, headers } = getSupabaseRestConfig();
  const res = await fetch(
    `${baseUrl}/filings?filing_id=eq.${encodeURIComponent(params.filingId)}&status=eq.paid_queued`,
    {
      method: "PATCH",
      headers: { ...headers, Prefer: "return=minimal" },
      body: JSON.stringify({
        status: "transmitted_to_irs",
        irs_submission_id: params.irsSubmissionId,
        encrypted_mef_xml: encryptToPgBytea(params.submissionXml),
        updated_at: new Date().toISOString(),
      }),
    }
  );
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(
      `Supabase markFilingTransmittedInDb failed (${res.status}): ${detail}`
    );
  }
}

/**
 * Transitions a transmitted filing to `irs_accepted` or `irs_rejected`, storing
 * encrypted raw IRS acknowledgement XML and structured rejection remediation hints.
 */
export async function markFilingAcknowledgedInDb(params: {
  filingId: string;
  status: "irs_accepted" | "irs_rejected";
  acceptedAt: string | null;
  irsRejectionErrors: Array<{
    rule_number: string;
    message: string;
    remediation: string;
  }>;
  rawAckXml?: string;
}): Promise<void> {
  if (!isDbPersistenceEnabled()) return;
  const { baseUrl, headers } = getSupabaseRestConfig();
  const res = await fetch(
    `${baseUrl}/filings?filing_id=eq.${encodeURIComponent(params.filingId)}&status=eq.transmitted_to_irs`,
    {
      method: "PATCH",
      headers: { ...headers, Prefer: "return=minimal" },
      body: JSON.stringify({
        status: params.status,
        accepted_at: params.status === "irs_accepted" ? params.acceptedAt : null,
        irs_rejection_errors: params.irsRejectionErrors,
        encrypted_irs_ack: params.rawAckXml
          ? encryptToPgBytea(params.rawAckXml)
          : null,
        updated_at: new Date().toISOString(),
      }),
    }
  );
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(
      `Supabase markFilingAcknowledgedInDb failed (${res.status}): ${detail}`
    );
  }
}
