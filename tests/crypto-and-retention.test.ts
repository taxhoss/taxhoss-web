import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";
import zlib from "node:zlib";
import {
  decryptEnvelopeFromPgBytea,
  encryptEnvelopeToPgBytea,
  hasDedicatedFilingEncryptionKey,
} from "@/lib/cryptoEnvelope";
import { redactPayloadForPostRetention } from "@/lib/supabaseFilings";

test("Versioned AES-256-GCM envelope enforces draft/filing key separation and zero-downtime rotation", () => {
  const prevDraft = process.env.TAXHOSS_DRAFT_SECRET;
  const prevFiling = process.env.TAXHOSS_FILING_ENCRYPTION_KEY;
  const prevFilingOld = process.env.TAXHOSS_FILING_ENCRYPTION_KEY_PREVIOUS;

  try {
    process.env.TAXHOSS_DRAFT_SECRET = "draft-secret-0123456789abcdef";
    process.env.TAXHOSS_FILING_ENCRYPTION_KEY = "filing-key-v1-0123456789abcdef";
    delete process.env.TAXHOSS_FILING_ENCRYPTION_KEY_PREVIOUS;

    assert.equal(hasDedicatedFilingEncryptionKey(), true);

    const secretXml = "<PrimarySSN>400011001</PrimarySSN>";
    const filingCipher = encryptEnvelopeToPgBytea(secretXml, "filing");
    assert.ok(filingCipher.startsWith("\\x54484b02")); // "THK" + v2

    // Decrypts cleanly under filing domain
    assert.equal(decryptEnvelopeFromPgBytea(filingCipher, "filing"), secretXml);

    // Domain isolation: cannot decrypt filing ciphertext under draft domain
    assert.throws(() => decryptEnvelopeFromPgBytea(filingCipher, "draft"));

    // Zero-downtime rotation: move key v1 -> PREVIOUS, set new active key v2
    process.env.TAXHOSS_FILING_ENCRYPTION_KEY_PREVIOUS =
      "filing-key-v1-0123456789abcdef";
    process.env.TAXHOSS_FILING_ENCRYPTION_KEY = "filing-key-v2-fedcba9876543210";

    // Old ciphertext still decrypts via PREVIOUS key
    assert.equal(decryptEnvelopeFromPgBytea(filingCipher, "filing"), secretXml);

    // New ciphertext encrypts under v2 key and decrypts cleanly
    const newCipher = encryptEnvelopeToPgBytea(secretXml, "filing");
    assert.equal(decryptEnvelopeFromPgBytea(newCipher, "filing"), secretXml);

    // Legacy unprefixed v1 ciphertext encrypted directly with TAXHOSS_DRAFT_SECRET still decrypts
    const legacyKey = crypto
      .createHash("sha256")
      .update(process.env.TAXHOSS_DRAFT_SECRET)
      .digest();
    const iv = crypto.randomBytes(12);
    const comp = zlib.deflateRawSync(Buffer.from("legacy-row-payload", "utf8"));
    const cipher = crypto.createCipheriv("aes-256-gcm", legacyKey, iv);
    const enc = Buffer.concat([cipher.update(comp), cipher.final()]);
    const legacyBytea = `\\x${Buffer.concat([iv, cipher.getAuthTag(), enc]).toString("hex")}`;
    assert.equal(
      decryptEnvelopeFromPgBytea(legacyBytea, "filing"),
      "legacy-row-payload"
    );
  } finally {
    if (prevDraft === undefined) delete process.env.TAXHOSS_DRAFT_SECRET;
    else process.env.TAXHOSS_DRAFT_SECRET = prevDraft;
    if (prevFiling === undefined) delete process.env.TAXHOSS_FILING_ENCRYPTION_KEY;
    else process.env.TAXHOSS_FILING_ENCRYPTION_KEY = prevFiling;
    if (prevFilingOld === undefined)
      delete process.env.TAXHOSS_FILING_ENCRYPTION_KEY_PREVIOUS;
    else process.env.TAXHOSS_FILING_ENCRYPTION_KEY_PREVIOUS = prevFilingOld;
  }
});

test("Post-retention redactor masks EIN and removes street addresses while keeping audit fields", () => {
  const redacted = redactPayloadForPostRetention({
    filing_id: "sbx_ok_12345678",
    entity_name: "Blue Oak LLC",
    ein: "84-2917345",
    derived_name_control: "BLUE",
    address: {
      street: "410 Congress Ave Ste 200",
      street2: "Suite 200",
      city: "Austin",
      state: "TX",
      zip: "78701",
    },
  });

  assert.equal(redacted.ein, "**-***7345");
  assert.equal(redacted.pii_redacted, true);
  assert.equal(redacted.derived_name_control, "BLUE");
  const addr = redacted.address as Record<string, unknown>;
  assert.equal(addr.street, "[REDACTED]");
  assert.equal(addr.street2, undefined);
  assert.equal(addr.city, "Austin");
  assert.equal(addr.state, "TX");
});
