import crypto from "crypto";
import {
  CryptoDomain,
  decryptEnvelopeFromPgBytea,
  encryptEnvelopeToPgBytea,
  getActiveEncryptionKeyVersion,
} from "@/lib/cryptoEnvelope";
import { HostedForm7004Draft, VerifyDraftResult } from "@/lib/draftStore";
import {
  HostedForm4868Draft,
  Verify4868DraftResult,
} from "@/lib/draftStore4868";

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

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function hashClientIp(ip: string | null): string | null {
  if (!ip) return null;
  const salt = process.env.TAXHOSS_DRAFT_SECRET || "taxhoss-ip-salt-v1";
  return crypto.createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export function encryptToPgBytea(
  plaintext: string,
  domain: CryptoDomain = "filing"
): string {
  return encryptEnvelopeToPgBytea(plaintext, domain);
}

export function decryptFromPgBytea(
  byteaValue: string,
  domain: CryptoDomain = "filing"
): string {
  return decryptEnvelopeFromPgBytea(byteaValue, domain);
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
      encrypted_payload: encryptToPgBytea(JSON.stringify(draft), "draft"),
      encryption_key_version: getActiveEncryptionKeyVersion("draft"),
      form_type: "7004",
      form_code: draft.form_code,
      tax_year: draft.tax_year,
      price_usd: draft.price_usd,
      expires_at: draft.expires_at,
      platform_org_id: draft.platform_org_id ?? null,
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
      decryptFromPgBytea(row.encrypted_payload, "draft")
    ) as HostedForm7004Draft & { form?: string };
    if (draft.form === "4868") {
      return { ok: false, reason: "invalid" };
    }
    return { ok: true, draft };
  } catch {
    return { ok: false, reason: "invalid" };
  }
}

export async function saveForm4868DraftToDb(
  draft: HostedForm4868Draft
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
      encrypted_payload: encryptToPgBytea(JSON.stringify(draft), "draft"),
      encryption_key_version: getActiveEncryptionKeyVersion("draft"),
      form_type: "4868",
      form_code: "4868",
      tax_year: draft.tax_year,
      price_usd: draft.price_usd,
      expires_at: draft.expires_at,
      platform_org_id: draft.platform_org_id ?? null,
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(
      `Supabase filing_drafts (4868) insert failed (${res.status}): ${detail}`
    );
  }

  return { token };
}

export async function loadForm4868DraftFromDb(
  token: string
): Promise<Verify4868DraftResult> {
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
      decryptFromPgBytea(row.encrypted_payload, "draft")
    ) as HostedForm4868Draft;
    if (!draft || draft.form !== "4868") {
      return { ok: false, reason: "invalid" };
    }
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
      form_type: "7004",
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
      platform_org_id: params.draft.platform_org_id ?? null,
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

export interface PersistedForm4868Payload {
  draft: HostedForm4868Draft;
  ssn_masked: string;
  spouse_ssn_masked: string | null;
}

/**
 * Persists an authorized Form 4868 filing with strict IRS Pub. 4557 SSN isolation:
 * - `encrypted_filing_payload` stores ONLY the non-SSN draft + masked SSNs.
 * - Full IRS MeF Form 4868 XML lives strictly inside AES-256-GCM `encrypted_mef_xml`.
 */
export async function persistAuthorizedForm4868ToDb(params: {
  token: string;
  draft: HostedForm4868Draft;
  authorizationId: string;
  consentVersion: string;
  signerName: string;
  ssnMasked: string;
  spouseSsnMasked: string | null;
  consentedAt: string;
  initialStatus: "authorized_unpaid" | "paid_queued";
  mefSubmissionXml: string;
  clientIp: string | null;
  userAgent: string | null;
}): Promise<void> {
  if (!isDbPersistenceEnabled()) return;
  const { baseUrl, headers } = getSupabaseRestConfig();

  const storedPayload: PersistedForm4868Payload = {
    draft: params.draft,
    ssn_masked: params.ssnMasked,
    spouse_ssn_masked: params.spouseSsnMasked,
  };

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
      form_type: "4868",
      form_code: "4868",
      tax_year: params.draft.tax_year,
      derived_name_control: params.draft.derived_name_control,
      effective_name_control: params.draft.derived_name_control,
      original_due_date: params.draft.original_due_date,
      extended_due_date: params.draft.extended_due_date,
      request_payload: {
        redacted: true,
        form: "4868",
        source_channel: params.draft.source_channel,
        ssn_isolated: true,
        encrypted_column: "encrypted_filing_payload",
      },
      validation_result: {
        valid: true,
        form: "4868",
        derived_name_control: params.draft.derived_name_control,
      },
      consent_accepted_at: params.consentedAt,
      tos_version: params.consentVersion,
      expires_at: params.draft.expires_at,
      encrypted_filing_payload: encryptToPgBytea(JSON.stringify(storedPayload)),
      encrypted_mef_xml: encryptToPgBytea(params.mefSubmissionXml),
      platform_org_id: params.draft.platform_org_id ?? null,
      updated_at: params.consentedAt,
    }),
  });
  if (!filingRes.ok) {
    const detail = await filingRes.text();
    throw new Error(
      `Supabase filings (4868) upsert failed (${filingRes.status}): ${detail}`
    );
  }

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
      `Supabase consent_audit_logs (4868) insert failed (${consentRes.status}): ${detail}`
    );
  }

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

export type WorkerFilingRecord =
  | {
      form_type: "7004";
      filing_id: string;
      platform_org_id: string | null;
      mode: "sandbox" | "production";
      status: "paid_queued" | "transmitted_to_irs";
      irs_submission_id: string | null;
      draft: HostedForm7004Draft;
    }
  | {
      form_type: "4868";
      filing_id: string;
      platform_org_id: string | null;
      mode: "sandbox" | "production";
      status: "paid_queued" | "transmitted_to_irs";
      irs_submission_id: string | null;
      draft: HostedForm4868Draft;
      ssn_masked: string;
      spouse_ssn_masked: string | null;
      mef_submission_xml: string | null;
    };

/**
 * Fetches queued or in-flight Form 7004 and Form 4868 filings for the MeF A2A worker,
 * decrypting payloads strictly in memory for XML/ZIP transmission or receipt delivery.
 */
export async function listFilingsForWorkerFromDb(
  status: "paid_queued" | "transmitted_to_irs",
  limit: number = 10
): Promise<WorkerFilingRecord[]> {
  if (!isDbPersistenceEnabled()) return [];
  const { baseUrl, headers } = getSupabaseRestConfig();
  const safeLimit = Math.max(1, Math.min(50, Math.floor(limit)));
  const res = await fetch(
    `${baseUrl}/filings?status=eq.${encodeURIComponent(status)}&order=updated_at.asc&limit=${safeLimit}&select=filing_id,platform_org_id,form_type,form_code,mode,status,irs_submission_id,encrypted_filing_payload,encrypted_mef_xml`,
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
    platform_org_id?: string | null;
    form_type?: "7004" | "4868" | null;
    form_code?: string | null;
    mode: "sandbox" | "production";
    status: "paid_queued" | "transmitted_to_irs";
    irs_submission_id: string | null;
    encrypted_filing_payload: string;
    encrypted_mef_xml?: string | null;
  }>;

  const records: WorkerFilingRecord[] = [];
  for (const row of rows) {
    try {
      const is4868 = row.form_type === "4868" || row.form_code === "4868";
      const decrypted = JSON.parse(
        decryptFromPgBytea(row.encrypted_filing_payload)
      ) as HostedForm7004Draft | PersistedForm4868Payload;

      if (is4868 && "draft" in decrypted && decrypted.draft?.form === "4868") {
        const mefXml = row.encrypted_mef_xml
          ? decryptFromPgBytea(row.encrypted_mef_xml)
          : null;
        records.push({
          form_type: "4868",
          filing_id: row.filing_id,
          platform_org_id: row.platform_org_id ?? null,
          mode: row.mode,
          status: row.status,
          irs_submission_id: row.irs_submission_id,
          draft: decrypted.draft,
          ssn_masked: decrypted.ssn_masked,
          spouse_ssn_masked: decrypted.spouse_ssn_masked,
          mef_submission_xml: mefXml,
        });
      } else {
        records.push({
          form_type: "7004",
          filing_id: row.filing_id,
          platform_org_id: row.platform_org_id ?? null,
          mode: row.mode,
          status: row.status,
          irs_submission_id: row.irs_submission_id,
          draft: decrypted as HostedForm7004Draft,
        });
      }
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

/**
 * Invokes the Supabase `public.purge_expired_filing_drafts()` RPC (service_role only)
 * to permanently delete unconsumed hosted drafts past their 30-minute IRS Pub. 4557 TTL.
 */
export async function purgeExpiredFilingDraftsInDb(): Promise<{
  purged: number;
  skipped: boolean;
}> {
  if (!isDbPersistenceEnabled()) {
    return { purged: 0, skipped: true };
  }
  const { baseUrl, headers } = getSupabaseRestConfig();
  const res = await fetch(`${baseUrl}/rpc/purge_expired_filing_drafts`, {
    method: "POST",
    headers,
    body: "{}",
    cache: "no-store",
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(
      `Supabase purge_expired_filing_drafts RPC failed (${res.status}): ${detail}`
    );
  }
  const raw = await res.json();
  const purged = typeof raw === "number" ? raw : Number(raw ?? 0);
  return {
    purged: Number.isFinite(purged) ? purged : 0,
    skipped: false,
  };
}

export function getPiiRetentionDays(): number {
  const parsed = Number(process.env.TAXHOSS_PII_RETENTION_DAYS ?? 30);
  if (!Number.isFinite(parsed)) return 30;
  return Math.max(1, Math.min(365, Math.floor(parsed)));
}

/**
 * Redacts raw TINs & street addresses from an archived filing payload JSON
 * while preserving accounting, due-date, and IRS Name Control audit fields.
 */
export function redactPayloadForPostRetention(
  decryptedPayload: Record<string, unknown>
): Record<string, unknown> {
  const copy: Record<string, unknown> = { ...decryptedPayload, pii_redacted: true };
  if (typeof copy.ein === "string") {
    const digits = copy.ein.replace(/\D/g, "");
    copy.ein = digits.length === 9 ? `**-***${digits.slice(-4)}` : "**-*******";
  }
  if (copy.address && typeof copy.address === "object") {
    const addr = copy.address as Record<string, unknown>;
    copy.address = {
      ...addr,
      street: "[REDACTED]",
      street2: undefined,
    };
  }
  if (copy.draft && typeof copy.draft === "object") {
    const inner = { ...(copy.draft as Record<string, unknown>) };
    if (inner.address && typeof inner.address === "object") {
      const addr = inner.address as Record<string, unknown>;
      inner.address = {
        ...addr,
        street: "[REDACTED]",
        street2: undefined,
      };
    }
    copy.draft = inner;
  }
  return copy;
}

/**
 * Enforces IRS Pub. 4557 post-acceptance data minimization:
 * 1. Masks raw EINs & street lines inside `encrypted_filing_payload` for aged terminal filings.
 * 2. Nulls `encrypted_mef_xml` (which contains raw SSNs/EINs) & `encrypted_irs_ack` via
 *    the `public.purge_expired_filing_xml()` RPC while preserving Submission IDs & consent logs.
 */
export async function purgeExpiredFilingPiiInDb(
  retentionDays: number = getPiiRetentionDays(),
  abandonedUnpaidDays: number = 7
): Promise<{
  payloads_redacted: number;
  xml_records_purged: number;
  retention_days: number;
  skipped: boolean;
}> {
  if (!isDbPersistenceEnabled()) {
    return {
      payloads_redacted: 0,
      xml_records_purged: 0,
      retention_days: retentionDays,
      skipped: true,
    };
  }

  const { baseUrl, headers } = getSupabaseRestConfig();
  const cutoffIso = new Date(
    Date.now() - retentionDays * 86_400_000
  ).toISOString();
  let payloadsRedacted = 0;

  // 1. Redact raw EIN & street address inside encrypted_filing_payload for up to 50 aged terminal filings
  try {
    const listRes = await fetch(
      `${baseUrl}/filings?pii_purged_at=is.null&status=in.(irs_accepted,irs_rejected,expired)&updated_at=lt.${encodeURIComponent(cutoffIso)}&limit=50&select=filing_id,encrypted_filing_payload`,
      { headers, cache: "no-store" }
    );
    if (listRes.ok) {
      const rows = (await listRes.json()) as Array<{
        filing_id: string;
        encrypted_filing_payload: string;
      }>;
      for (const row of rows) {
        try {
          const parsed = JSON.parse(
            decryptFromPgBytea(row.encrypted_filing_payload, "filing")
          ) as Record<string, unknown>;
          const redacted = redactPayloadForPostRetention(parsed);
          const patchRes = await fetch(
            `${baseUrl}/filings?filing_id=eq.${encodeURIComponent(row.filing_id)}&pii_purged_at=is.null`,
            {
              method: "PATCH",
              headers: { ...headers, Prefer: "return=minimal" },
              body: JSON.stringify({
                encrypted_filing_payload: encryptToPgBytea(
                  JSON.stringify(redacted),
                  "filing"
                ),
              }),
            }
          );
          if (patchRes.ok) payloadsRedacted++;
        } catch {
          // Proceed to SQL XML purge even if individual payload decrypt fails
        }
      }
    }
  } catch {
    // Non-fatal: SQL backstop below still guarantees raw XML wipe
  }

  // 2. Atomically NULL encrypted_mef_xml & encrypted_irs_ack and stamp pii_purged_at
  const rpcRes = await fetch(`${baseUrl}/rpc/purge_expired_filing_xml`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      p_retention_days: retentionDays,
      p_abandoned_unpaid_days: abandonedUnpaidDays,
    }),
    cache: "no-store",
  });
  if (!rpcRes.ok) {
    const detail = await rpcRes.text();
    throw new Error(
      `Supabase purge_expired_filing_xml RPC failed (${rpcRes.status}): ${detail}`
    );
  }
  const rawCount = await rpcRes.json();
  const xmlPurged = typeof rawCount === "number" ? rawCount : Number(rawCount ?? 0);

  return {
    payloads_redacted: payloadsRedacted,
    xml_records_purged: Number.isFinite(xmlPurged) ? xmlPurged : 0,
    retention_days: retentionDays,
    skipped: false,
  };
}
