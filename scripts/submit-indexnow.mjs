#!/usr/bin/env node

/**
 * Submit all canonical TaxHoss.com HTML URLs to IndexNow (Bing, Yandex, Seznam, Naver, etc.).
 * Usage:
 *   node scripts/submit-indexnow.mjs
 *   node scripts/submit-indexnow.mjs --dry-run
 */

const HOST = "www.taxhoss.com";
const KEY = "d480acc613a04e438dd40b4512756e75";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

const URLS = [
  `https://${HOST}/`,
  `https://${HOST}/7004`,
  `https://${HOST}/4868`,
  `https://${HOST}/penalty-calculator`,
  `https://${HOST}/status`,
  `https://${HOST}/refund-policy`,
  `https://${HOST}/support`,
  `https://${HOST}/forms`,
  `https://${HOST}/how-it-works`,
  `https://${HOST}/information-hub`,
  `https://${HOST}/other`,
  `https://${HOST}/information-hub/extensions`,
  `https://${HOST}/information-hub/research`,
  `https://${HOST}/ai-tax-extension-benchmark`,
  `https://${HOST}/irs-extension-statistics`,
  `https://${HOST}/ai`,
  `https://${HOST}/humans`,
  `https://${HOST}/developers`,
  `https://${HOST}/transmission-guides`,
  `https://${HOST}/articles`,
  `https://${HOST}/about`,
  `https://${HOST}/faq`,
  `https://${HOST}/form-7004-codes`,
  `https://${HOST}/form-7004-vs-4868`,
  `https://${HOST}/form-7004-api`,
  `https://${HOST}/mef-security-and-privacy`,
  `https://${HOST}/form-7004-checker`,
  `https://${HOST}/form-7004-deadlines`,
  `https://${HOST}/irs-name-control`,
  `https://${HOST}/chatbot-form-7004-4868`,
  `https://${HOST}/form-7004-rejection-codes`,
  `https://${HOST}/state-business-tax-extensions`,
  `https://${HOST}/foreign-owned-llc-form-7004-5472`,
  `https://${HOST}/form-4868`,
  `https://${HOST}/form-7004-cost-comparison`,
];

const payload = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList: URLS,
};

const isDryRun = process.argv.includes("--dry-run");

if (isDryRun) {
  console.log("IndexNow dry run payload:");
  console.log(JSON.stringify(payload, null, 2));
  process.exit(0);
}

const response = await fetch(INDEXNOW_ENDPOINT, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(payload),
});

const bodyText = await response.text();
if (response.ok) {
  console.log(
    `IndexNow accepted ${URLS.length} URLs (HTTP ${response.status}).`
  );
  if (bodyText) console.log(bodyText);
} else {
  console.error(
    `IndexNow submission failed (HTTP ${response.status}): ${bodyText}`
  );
  process.exit(1);
}
