import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";
import {
  getStripeCheckoutMode,
  verifyStripeWebhookSignature,
} from "@/lib/stripeCheckout";

test("IRS Pub. 3112 Stripe live-checkout guard prevents accidental real charges", () => {
  const prevKey = process.env.STRIPE_SECRET_KEY;
  const prevLive = process.env.TAXHOSS_ENABLE_LIVE_CHECKOUT;

  try {
    delete process.env.STRIPE_SECRET_KEY;
    delete process.env.TAXHOSS_ENABLE_LIVE_CHECKOUT;
    assert.equal(getStripeCheckoutMode(), "disabled");

    process.env.STRIPE_SECRET_KEY = "sk_test_example_key_123";
    assert.equal(getStripeCheckoutMode(), "test");

    // Live key WITHOUT explicit opt-in MUST remain disabled
    process.env.STRIPE_SECRET_KEY = "sk_live_example_key_123";
    process.env.TAXHOSS_ENABLE_LIVE_CHECKOUT = "false";
    assert.equal(getStripeCheckoutMode(), "disabled");

    delete process.env.TAXHOSS_ENABLE_LIVE_CHECKOUT;
    assert.equal(getStripeCheckoutMode(), "disabled");

    // Only explicit opt-in unlocks live checkout
    process.env.TAXHOSS_ENABLE_LIVE_CHECKOUT = "true";
    assert.equal(getStripeCheckoutMode(), "live");
  } finally {
    if (prevKey === undefined) delete process.env.STRIPE_SECRET_KEY;
    else process.env.STRIPE_SECRET_KEY = prevKey;
    if (prevLive === undefined) delete process.env.TAXHOSS_ENABLE_LIVE_CHECKOUT;
    else process.env.TAXHOSS_ENABLE_LIVE_CHECKOUT = prevLive;
  }
});

test("Stripe webhook HMAC-SHA256 signature verification enforces integrity and replay window", () => {
  const secret = "whsec_unit_test_secret_0123456789";
  const rawBody = JSON.stringify({
    id: "evt_test_123",
    type: "checkout.session.completed",
    data: { object: { id: "cs_test_123", amount_total: 900 } },
  });
  const nowSec = Math.floor(Date.now() / 1000);
  const validSig = crypto
    .createHmac("sha256", secret)
    .update(`${nowSec}.${rawBody}`, "utf8")
    .digest("hex");

  // Valid signature passes
  const ok = verifyStripeWebhookSignature(
    rawBody,
    `t=${nowSec},v1=${validSig}`,
    secret
  );
  assert.equal(ok.ok, true);

  // Tampered payload fails
  const tampered = verifyStripeWebhookSignature(
    rawBody.replace("900", "100"),
    `t=${nowSec},v1=${validSig}`,
    secret
  );
  assert.equal(tampered.ok, false);

  // Wrong secret fails
  const wrongSecret = verifyStripeWebhookSignature(
    rawBody,
    `t=${nowSec},v1=${validSig}`,
    "whsec_wrong_secret"
  );
  assert.equal(wrongSecret.ok, false);

  // Stale replay timestamp (>300s old) fails
  const staleTs = nowSec - 600;
  const staleSig = crypto
    .createHmac("sha256", secret)
    .update(`${staleTs}.${rawBody}`, "utf8")
    .digest("hex");
  const stale = verifyStripeWebhookSignature(
    rawBody,
    `t=${staleTs},v1=${staleSig}`,
    secret
  );
  assert.equal(stale.ok, false);

  // Missing header fails
  assert.equal(verifyStripeWebhookSignature(rawBody, null, secret).ok, false);
});
