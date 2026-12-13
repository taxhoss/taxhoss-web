import assert from "node:assert/strict";
import test from "node:test";
import {
  generatePlatformApiKey,
  signTaxHossWebhook,
  verifyTaxHossWebhook,
} from "@/lib/platformAuth";
import {
  normalizeSubscribedEvents,
  validateWebhookTargetUrl,
} from "@/lib/platformWebhooks";

test("B2B webhook URL validator enforces HTTPS and blocks SSRF/private/metadata targets", () => {
  const valid = validateWebhookTargetUrl(
    "https://webhooks.partner-accounting.com/v1/taxhoss"
  );
  assert.equal(valid.ok, true);

  const blockedUrls = [
    "http://webhooks.partner-accounting.com/v1/taxhoss",
    "https://localhost/hook",
    "https://127.0.0.1/hook",
    "https://169.254.169.254/latest/meta-data/",
    "https://10.0.0.5/internal",
    "https://192.168.1.10/hook",
    "https://172.16.0.8/hook",
    "https://[::1]/hook",
    "https://service.internal/hook",
    "https://printer.local/hook",
    "https://user:pass@example.com/hook",
  ];

  for (const url of blockedUrls) {
    const res = validateWebhookTargetUrl(url);
    assert.equal(res.ok, false, `Expected SSRF/insecure URL to be blocked: ${url}`);
  }
});

test("B2B webhook event normalizer, API key generator, and HMAC-SHA256 signing/verification", () => {
  assert.deepEqual(normalizeSubscribedEvents(undefined), [
    "filing.paid",
    "filing.transmitted",
    "filing.accepted",
    "filing.rejected",
  ]);
  assert.deepEqual(
    normalizeSubscribedEvents(["filing.accepted", "bogus.event", "filing.accepted"]),
    ["filing.accepted"]
  );

  const key = generatePlatformApiKey("test");
  assert.match(key.apiKey, /^th_test_[a-f0-9]{48}$/);
  assert.equal(key.keyHash.length, 64);

  const secret = "whsec_th_unit_test_secret_123456";
  const body = JSON.stringify({
    id: "whd_test_1",
    event: "filing.accepted",
    filing_id: "sbx_ok_12345678",
  });
  const nowSec = Math.floor(Date.now() / 1000);
  const signed = signTaxHossWebhook(body, secret, nowSec);

  assert.equal(verifyTaxHossWebhook(body, signed.header, secret).ok, true);
  assert.equal(
    verifyTaxHossWebhook(body.replace("accepted", "rejected"), signed.header, secret).ok,
    false
  );
  assert.equal(
    verifyTaxHossWebhook(body, signed.header, "whsec_wrong").ok,
    false
  );

  const stale = signTaxHossWebhook(body, secret, nowSec - 600);
  assert.equal(verifyTaxHossWebhook(body, stale.header, secret).ok, false);
});
