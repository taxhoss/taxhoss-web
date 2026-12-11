import assert from "node:assert/strict";
import test from "node:test";
import {
  deriveNameControl,
  explainRejectCode,
  validateForm7004,
} from "../src/index.js";

test("deriveNameControl handles IRS 'The', punctuation, &, and - rules", () => {
  assert.equal(deriveNameControl("The Blue Oak LLC").control, "BLUE");
  assert.equal(deriveNameControl("The Meadows").control, "THEM");
  assert.equal(deriveNameControl("A & B Construction LLC").control, "A&BC");
  assert.equal(deriveNameControl("O'Reilly Ventures LLC").control, "OREI");
  assert.equal(deriveNameControl("Mid-West Logistics Corp").control, "MID-");
  assert.equal(deriveNameControl("QED").control, "QED");
});

test("validateForm7004 passes valid Form 1065 extension", () => {
  const res = validateForm7004({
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

  assert.equal(res.valid, true);
  assert.equal(res.derived_name_control, "BLUE");
  assert.equal(res.original_due_date, "2027-03-15");
  assert.equal(res.extended_due_date, "2027-09-15");
  assert.equal(res.errors.length, 0);
});

test("validateForm7004 catches invalid EIN prefix and MeF street limit", () => {
  const res = validateForm7004({
    entity_name: "Example LLC",
    ein: "00-1234567",
    form_code: "09",
    tax_year: 2026,
    address: {
      street: "12345 Very Long Corporate Boulevard Suite 900 Building B",
      city: "Austin",
      state: "TX",
      zip: "78701",
    },
  });

  assert.equal(res.valid, false);
  const codes = new Set(res.errors.map((e) => e.code));
  assert.ok(codes.has("INVALID_EIN_PREFIX"));
  assert.ok(codes.has("INVALID_STREET"));
});

test("explainRejectCode returns structured R0000-900-01 remediation", () => {
  const info = explainRejectCode("R0000-900-01");
  assert.ok(info);
  assert.match(info.remediation, /CP 575/);
});
