import crypto from "crypto";
import zlib from "zlib";

/**
 * Versioned AES-256-GCM encryption envelope supporting key separation & zero-downtime key rotation.
 *
 * Domains:
 * - "draft": Ephemeral 30-minute hosted review drafts (TAXHOSS_DRAFT_SECRET)
 * - "filing": Long-lived authorized filings, MeF XML, & webhook secrets
 *             (TAXHOSS_FILING_ENCRYPTION_KEY, with optional TAXHOSS_FILING_ENCRYPTION_KEY_PREVIOUS
 *              for seamless rotation, and fallback to TAXHOSS_DRAFT_SECRET for legacy rows).
 *
 * Binary format (versioned envelope):
 *   [3 bytes magic "THK"][1 byte version][12 bytes IV][16 bytes GCM AuthTag][deflated ciphertext]
 * Legacy format (auto-detected on decrypt):
 *   [12 bytes IV][16 bytes GCM AuthTag][deflated ciphertext]
 */

export type CryptoDomain = "draft" | "filing";

const ENVELOPE_MAGIC = Buffer.from("THK", "ascii");
const CURRENT_ENVELOPE_VERSION = 2;

function deriveAes256Key(secret: string, domain: CryptoDomain): Buffer {
  // Domain-separate key derivation via SHA-256 HMAC/prefix for v2 envelopes
  return crypto
    .createHash("sha256")
    .update(`taxhoss:${domain}:v2:${secret}`, "utf8")
    .digest();
}

function deriveLegacyAes256Key(secret: string): Buffer {
  return crypto.createHash("sha256").update(secret, "utf8").digest();
}

export function hasDedicatedFilingEncryptionKey(): boolean {
  return (process.env.TAXHOSS_FILING_ENCRYPTION_KEY ?? "").trim().length >= 16;
}

function getActiveSecret(domain: CryptoDomain): string {
  if (domain === "filing") {
    const dedicated = (process.env.TAXHOSS_FILING_ENCRYPTION_KEY ?? "").trim();
    if (dedicated.length >= 16) return dedicated;
  }
  const draftSecret = (process.env.TAXHOSS_DRAFT_SECRET ?? "").trim();
  if (draftSecret.length >= 16) return draftSecret;
  throw new Error(
    `Encryption secret missing: set TAXHOSS_FILING_ENCRYPTION_KEY and TAXHOSS_DRAFT_SECRET (min 16 chars).`
  );
}

function getCandidateDecryptionKeys(
  domain: CryptoDomain,
  isVersionedEnvelope: boolean
): Buffer[] {
  const keys: Buffer[] = [];
  const seen = new Set<string>();

  const add = (secret: string | undefined, mode: "v2" | "legacy") => {
    const trimmed = (secret ?? "").trim();
    if (trimmed.length < 16) return;
    const buf =
      mode === "v2"
        ? deriveAes256Key(trimmed, domain)
        : deriveLegacyAes256Key(trimmed);
    const hex = buf.toString("hex");
    if (!seen.has(hex)) {
      seen.add(hex);
      keys.push(buf);
    }
  };

  if (isVersionedEnvelope) {
    if (domain === "filing") {
      add(process.env.TAXHOSS_FILING_ENCRYPTION_KEY, "v2");
      add(process.env.TAXHOSS_FILING_ENCRYPTION_KEY_PREVIOUS, "v2");
      add(process.env.TAXHOSS_DRAFT_SECRET, "v2");
    } else {
      add(process.env.TAXHOSS_DRAFT_SECRET, "v2");
      add(process.env.TAXHOSS_DRAFT_SECRET_PREVIOUS, "v2");
    }
  } else {
    // Legacy v1 unprefixed rows were encrypted with raw sha256(TAXHOSS_DRAFT_SECRET)
    add(process.env.TAXHOSS_DRAFT_SECRET, "legacy");
    add(process.env.TAXHOSS_FILING_ENCRYPTION_KEY, "legacy");
    add(process.env.TAXHOSS_FILING_ENCRYPTION_KEY_PREVIOUS, "legacy");
  }

  return keys;
}

export function encryptEnvelopeToPgBytea(
  plaintext: string,
  domain: CryptoDomain = "filing"
): string {
  const secret = getActiveSecret(domain);
  const key = deriveAes256Key(secret, domain);
  const iv = crypto.randomBytes(12);
  const compressed = zlib.deflateRawSync(Buffer.from(plaintext, "utf8"));
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(compressed), cipher.final()]);
  const authTag = cipher.getAuthTag();

  const header = Buffer.concat([
    ENVELOPE_MAGIC,
    Buffer.from([CURRENT_ENVELOPE_VERSION]),
  ]);
  const full = Buffer.concat([header, iv, authTag, encrypted]);
  return `\\x${full.toString("hex")}`;
}

export function decryptEnvelopeFromPgBytea(
  byteaValue: string,
  domain: CryptoDomain = "filing"
): string {
  const hex = byteaValue.startsWith("\\x") ? byteaValue.slice(2) : byteaValue;
  const raw = Buffer.from(hex, "hex");

  const hasMagic =
    raw.length >= 4 + 12 + 16 + 2 &&
    raw[0] === ENVELOPE_MAGIC[0] &&
    raw[1] === ENVELOPE_MAGIC[1] &&
    raw[2] === ENVELOPE_MAGIC[2];

  const payload = hasMagic ? raw.subarray(4) : raw;
  if (payload.length < 12 + 16 + 2) {
    throw new Error("Encrypted payload is truncated.");
  }

  const iv = payload.subarray(0, 12);
  const authTag = payload.subarray(12, 28);
  const ciphertext = payload.subarray(28);

  const candidates = getCandidateDecryptionKeys(domain, hasMagic);
  let lastError: unknown;

  for (const key of candidates) {
    try {
      const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
      decipher.setAuthTag(authTag);
      const compressed = Buffer.concat([
        decipher.update(ciphertext),
        decipher.final(),
      ]);
      return zlib.inflateRawSync(compressed).toString("utf8");
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Could not decrypt payload with any configured key version.");
}

export function getActiveEncryptionKeyVersion(domain: CryptoDomain): string {
  if (domain === "filing" && hasDedicatedFilingEncryptionKey()) {
    return (process.env.TAXHOSS_FILING_KEY_VERSION ?? "filing-v2").trim();
  }
  return "v2";
}
