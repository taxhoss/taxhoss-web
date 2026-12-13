import assert from "node:assert/strict";
import test from "node:test";
import {
  deriveNameControl,
  explainRejectCode,
  validateForm7004,
} from "../dist/index.js";

test("deriveNameControl handles IRS Pub. 4163 'The', punctuation, &, and - rules", () => {
  assert.equal(deriveNameControl("The Blue Oak LLC").control, "BLUE");
  assert.equal(deriveNameControl("The Meadows").control, "THEM");
  assert.equal(deriveNameControl("A & B Construction LLC").control, "A&BC");
  assert.equal(deriveNameControl("O'Reilly Ventures LLC").control, "OREI");
  assert.equal(deriveNameControl("Mid-West Logistics Corp").control, "MID-");
  assert.equal(deriveNameControl("QED").control, "QED");
});

test("validateForm7004 passes valid Form 1065 extension and computes IRC §7503 due dates", () => {
  const res2026 = validateForm7004({
    entity_name: "The Blue Oak LLC",
    ein: "84-2917345",
    form_code: "09",
    tax_year: 2026,
    address: {
      street: "410 Congress Ave Ste 200",
      city: "Austin",
      state: "TX",
      zip: "78701",
    },
  });

  assert.equal(res2026.valid, true);
  assert.equal(res2026.derived_name_control, "BLUE");
  assert.equal(res2026.original_due_date, "2027-03-15");
  assert.equal(res2026.extended_due_date, "2027-09-15");
  assert.equal(res2026.errors.length, 0);

  // Tax Year 2025: March 15, 2026 is a Sunday -> rolls to Monday 2026-03-16
  const res2025 = validateForm7004({
    entity_name: "The Blue Oak LLC",
    ein: "84-2917345",
    form_code: "09",
    tax_year: 2025,
    address: {
      street: "410 Congress Ave Ste 200",
      city: "Austin",
      state: "TX",
      zip: "78701",
    },
  });
  assert.equal(res2025.original_due_date, "2026-03-16");

  // Tax Year 2027 C-Corp: April 15, 2028 is Saturday + DC Emancipation Day -> Tuesday 2028-04-18
  const res2027 = validateForm7004({
    entity_name: "A & B Robotics Corp",
    ein: "88-1035572",
    form_code: "12",
    tax_year: 2027,
    address: {
      street: "251 Little Falls Dr",
      city: "Wilmington",
      state: "DE",
      zip: "19808",
    },
  });
  assert.equal(res2027.original_due_date, "2028-04-18");
  assert.equal(res2027.extended_due_date, "2028-10-16");
});

test("validateForm7004 catches invalid EIN prefix, MeF street/city limits, and non-zero balance", () => {
  const res = validateForm7004({
    entity_name: "Example LLC",
    ein: "00-1234567",
    form_code: "09",
    tax_year: 2026,
    address: {
      street: "12345 Very Long Corporate Boulevard Suite 900 Building B",
      city: "Very Long Municipality Name Exceeding Limit",
      state: "TX",
      zip: "78701",
    },
    tentative_tax_usd: 1500,
    payments_and_credits_usd: 0,
  });

  assert.equal(res.valid, false);
  const codes = new Set(res.errors.map((e) => e.code));
  assert.ok(codes.has("INVALID_EIN_PREFIX"));
  assert.ok(codes.has("INVALID_STREET"));
  assert.ok(codes.has("INVALID_CITY"));
  assert.ok(codes.has("NON_ZERO_BALANCE_DUE"));
});

test("explainRejectCode returns structured R0000-900-01, R0000-905-01, and F7004-904 remediation", () => {
  const info = explainRejectCode("R0000-900-01");
  assert.ok(info);
  assert.match(info.remediation, /CP 575/);

  const efin = explainRejectCode("R0000-905-01");
  assert.ok(efin);
  assert.match(efin.title, /EFIN/);

  const period = explainRejectCode("F7004-904");
  assert.ok(period);
  assert.match(period.title, /Tax Period/);
});
