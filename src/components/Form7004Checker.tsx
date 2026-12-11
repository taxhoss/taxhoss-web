"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SITE_CONFIG } from "@/lib/config";
import { Form7004Code, validateForm7004 } from "@/lib/form7004";

type CheckerEntityType = Form7004Code | "smllc";

interface Preset {
  label: string;
  entityType: CheckerEntityType;
  entityName: string;
  ein: string;
  taxYear: number;
  street: string;
  city: string;
  state: string;
  zip: string;
  tentativeTax: string;
  payments: string;
}

const PRESETS: Preset[] = [
  {
    label: "Multi-Member LLC (1065)",
    entityType: "09",
    entityName: "The Blue Oak LLC",
    ein: "84-2917345",
    taxYear: 2026,
    street: "410 Congress Ave Ste 200",
    city: "Austin",
    state: "TX",
    zip: "78701",
    tentativeTax: "0",
    payments: "0",
  },
  {
    label: "S-Corp (1120-S)",
    entityType: "25",
    entityName: "Northfield Studio Inc.",
    ein: "92-4410286",
    taxYear: 2026,
    street: "1200 Market St Suite 400",
    city: "Philadelphia",
    state: "PA",
    zip: "19107",
    tentativeTax: "0",
    payments: "0",
  },
  {
    label: "C-Corp (1120)",
    entityType: "12",
    entityName: "A & B Robotics Corp",
    ein: "88-1035572",
    taxYear: 2026,
    street: "251 Little Falls Dr",
    city: "Wilmington",
    state: "DE",
    zip: "19808",
    tentativeTax: "0",
    payments: "0",
  },
  {
    label: "Test rejection traps",
    entityType: "09",
    entityName: "O'Reilly Consulting LLC",
    ein: "00-1234567",
    taxYear: 2026,
    street: "12345 Very Long Corporate Boulevard Building B Suite 900",
    city: "San Francisco",
    state: "CA",
    zip: "94105",
    tentativeTax: "1500",
    payments: "0",
  },
];

export function Form7004Checker() {
  const [entityType, setEntityType] = useState<CheckerEntityType>("09");
  const [entityName, setEntityName] = useState("The Blue Oak LLC");
  const [ein, setEin] = useState("84-2917345");
  const [taxYear, setTaxYear] = useState<number>(2026);
  const [isFiscalYear, setIsFiscalYear] = useState(false);
  const [taxYearStart, setTaxYearStart] = useState("2025-07-01");
  const [taxYearEnd, setTaxYearEnd] = useState("2026-06-30");
  const [street, setStreet] = useState("410 Congress Ave Ste 200");
  const [city, setCity] = useState("Austin");
  const [stateCode, setStateCode] = useState("TX");
  const [zip, setZip] = useState("78701");
  const [tentativeTax, setTentativeTax] = useState("0");
  const [payments, setPayments] = useState("0");

  function applyPreset(preset: Preset) {
    setEntityType(preset.entityType);
    setEntityName(preset.entityName);
    setEin(preset.ein);
    setTaxYear(preset.taxYear);
    setIsFiscalYear(false);
    setStreet(preset.street);
    setCity(preset.city);
    setStateCode(preset.state);
    setZip(preset.zip);
    setTentativeTax(preset.tentativeTax);
    setPayments(preset.payments);
  }

  const isSingleMemberLlc = entityType === "smllc";

  const validation = useMemo(() => {
    if (isSingleMemberLlc) return null;
    return validateForm7004({
      entity_name: entityName,
      ein,
      form_code: entityType,
      tax_year: taxYear,
      is_fiscal_year: isFiscalYear,
      tax_year_start: isFiscalYear ? taxYearStart : undefined,
      tax_year_end: isFiscalYear ? taxYearEnd : undefined,
      address: {
        street,
        city,
        state: stateCode.toUpperCase(),
        zip,
      },
      tentative_tax_usd: Number(tentativeTax || 0),
      payments_and_credits_usd: Number(payments || 0),
    });
  }, [
    isSingleMemberLlc,
    entityName,
    ein,
    entityType,
    taxYear,
    isFiscalYear,
    taxYearStart,
    taxYearEnd,
    street,
    city,
    stateCode,
    zip,
    tentativeTax,
    payments,
  ]);

  return (
    <section
      aria-label="Free IRS Form 7004 Pre-Flight Checker"
      className="overflow-hidden rounded-[14px] border border-line bg-surface"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-accent" />
          <h2 className="text-[15.5px] font-semibold tracking-[-0.02em] text-ink">
            IRS Form 7004 Pre-Flight Checker
          </h2>
        </div>
        <span className="font-mono text-[11.5px] text-accent">
          100% client-side &middot; zero PII sent to any server
        </span>
      </div>

      <div className="p-5 sm:p-6">
        {/* Preset Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[12px] text-muted">Try an example:</span>
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset)}
              className="rounded-full border border-line bg-canvas px-2.5 py-1 text-[12px] text-ink transition hover:border-ink/40"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Form Fields */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Entity Type */}
          <div className="sm:col-span-2">
            <label
              htmlFor="checker-entity-type"
              className="block text-[12px] font-medium text-ink"
            >
              Business entity / federal tax return type
            </label>
            <select
              id="checker-entity-type"
              value={entityType}
              onChange={(e) =>
                setEntityType(e.target.value as CheckerEntityType)
              }
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
            >
              <option value="09">
                Multi-Member LLC / Partnership &mdash; Form 1065 (Code 09)
              </option>
              <option value="25">
                S-Corporation (or LLC with Form 2553) &mdash; Form 1120-S (Code
                25)
              </option>
              <option value="12">
                C-Corporation (or LLC with Form 8832) &mdash; Form 1120 (Code
                12)
              </option>
              <option value="smllc">
                Single-Member LLC (Default / Schedule C on Form 1040)
              </option>
            </select>
          </div>

          {!isSingleMemberLlc && (
            <>
              {/* Legal Name */}
              <div className="sm:col-span-2">
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="checker-entity-name"
                    className="block text-[12px] font-medium text-ink"
                  >
                    IRS legal business name (from CP 575, never a DBA)
                  </label>
                  <span
                    className={`font-mono text-[11px] ${
                      entityName.trim().length > 75
                        ? "text-red-600"
                        : "text-muted"
                    }`}
                  >
                    {entityName.trim().length}/75
                  </span>
                </div>
                <input
                  id="checker-entity-name"
                  type="text"
                  value={entityName}
                  onChange={(e) => setEntityName(e.target.value)}
                  placeholder="The Blue Oak LLC"
                  className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
                />
              </div>

              {/* EIN */}
              <div>
                <label
                  htmlFor="checker-ein"
                  className="block text-[12px] font-medium text-ink"
                >
                  Employer Identification Number (EIN)
                </label>
                <input
                  id="checker-ein"
                  type="text"
                  value={ein}
                  onChange={(e) => setEin(e.target.value)}
                  placeholder="XX-XXXXXXX"
                  className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 font-mono text-[14px] text-ink focus:border-ink focus:outline-none"
                />
              </div>

              {/* Tax Year */}
              <div>
                <label
                  htmlFor="checker-tax-year"
                  className="block text-[12px] font-medium text-ink"
                >
                  Tax year
                </label>
                <select
                  id="checker-tax-year"
                  value={taxYear}
                  onChange={(e) => setTaxYear(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
                >
                  <option value={2025}>2025</option>
                  <option value={2026}>2026</option>
                  <option value={2027}>2027</option>
                </select>
              </div>

              {/* Fiscal Year Toggle */}
              <div className="sm:col-span-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-muted">
                  <input
                    type="checkbox"
                    checked={isFiscalYear}
                    onChange={(e) => setIsFiscalYear(e.target.checked)}
                    className="h-4 w-4 rounded border-line accent-ink"
                  />
                  <span>Non-calendar fiscal year filer</span>
                </label>
              </div>

              {isFiscalYear && (
                <>
                  <div>
                    <label
                      htmlFor="checker-fy-start"
                      className="block text-[12px] font-medium text-ink"
                    >
                      Fiscal year start
                    </label>
                    <input
                      id="checker-fy-start"
                      type="date"
                      value={taxYearStart}
                      onChange={(e) => setTaxYearStart(e.target.value)}
                      className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3 py-2 font-mono text-[13.5px] text-ink focus:border-ink focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="checker-fy-end"
                      className="block text-[12px] font-medium text-ink"
                    >
                      Fiscal year end
                    </label>
                    <input
                      id="checker-fy-end"
                      type="date"
                      value={taxYearEnd}
                      onChange={(e) => setTaxYearEnd(e.target.value)}
                      className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3 py-2 font-mono text-[13.5px] text-ink focus:border-ink focus:outline-none"
                    />
                  </div>
                </>
              )}

              {/* Street */}
              <div className="sm:col-span-2">
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="checker-street"
                    className="block text-[12px] font-medium text-ink"
                  >
                    US street address (IRS MeF max 35 chars)
                  </label>
                  <span
                    className={`font-mono text-[11px] ${
                      street.trim().length > 35 ? "text-red-600" : "text-muted"
                    }`}
                  >
                    {street.trim().length}/35
                  </span>
                </div>
                <input
                  id="checker-street"
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="410 Congress Ave Ste 200"
                  className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
                />
              </div>

              {/* City / State / ZIP */}
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="checker-city"
                    className="block text-[12px] font-medium text-ink"
                  >
                    City (max 22 chars)
                  </label>
                  <span
                    className={`font-mono text-[11px] ${
                      city.trim().length > 22 ? "text-red-600" : "text-muted"
                    }`}
                  >
                    {city.trim().length}/22
                  </span>
                </div>
                <input
                  id="checker-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Austin"
                  className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="checker-state"
                    className="block text-[12px] font-medium text-ink"
                  >
                    State
                  </label>
                  <input
                    id="checker-state"
                    type="text"
                    maxLength={2}
                    value={stateCode}
                    onChange={(e) => setStateCode(e.target.value.toUpperCase())}
                    placeholder="TX"
                    className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3 py-2.5 font-mono text-[14px] uppercase text-ink focus:border-ink focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="checker-zip"
                    className="block text-[12px] font-medium text-ink"
                  >
                    ZIP
                  </label>
                  <input
                    id="checker-zip"
                    type="text"
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                    placeholder="78701"
                    className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3 py-2.5 font-mono text-[14px] text-ink focus:border-ink focus:outline-none"
                  />
                </div>
              </div>

              {/* Tentative Tax / Payments */}
              <div>
                <label
                  htmlFor="checker-tentative-tax"
                  className="block text-[12px] font-medium text-ink"
                >
                  Line 6 tentative total tax (USD)
                </label>
                <input
                  id="checker-tentative-tax"
                  type="number"
                  min={0}
                  step={1}
                  value={tentativeTax}
                  onChange={(e) => setTentativeTax(e.target.value)}
                  className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 font-mono text-[14px] text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checker-payments"
                  className="block text-[12px] font-medium text-ink"
                >
                  Line 7 payments &amp; credits (USD)
                </label>
                <input
                  id="checker-payments"
                  type="number"
                  min={0}
                  step={1}
                  value={payments}
                  onChange={(e) => setPayments(e.target.value)}
                  className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 font-mono text-[14px] text-ink focus:border-ink focus:outline-none"
                />
              </div>
            </>
          )}
        </div>

        {/* Result Panel */}
        {isSingleMemberLlc ? (
          <div className="mt-6 rounded-[12px] border border-amber-300 bg-amber-50 p-4">
            <p className="text-[14px] font-semibold text-amber-900">
              Stop: Do not file Form 7004 for a default Single-Member LLC
            </p>
            <p className="mt-1.5 text-[13.5px] leading-[1.6] text-amber-900/85">
              A default Single-Member LLC is a disregarded entity reported on
              Schedule C of your personal Form 1040. Filing Form 7004 with code
              09 will not extend your return and can trigger IRS rejections. Use{" "}
              <strong className="font-semibold">IRS Form 4868</strong> (due
              April 15) instead &mdash; unless you filed Form 2553 (S-Corp) or
              Form 8832 (C-Corp).
            </p>
            <div className="mt-3">
              <Link
                href="/form-7004-vs-4868"
                className="text-[13px] font-medium text-amber-950 underline underline-offset-4"
              >
                Read Form 7004 vs. Form 4868 rules &rarr;
              </Link>
            </div>
          </div>
        ) : validation ? (
          <div
            className={`mt-6 rounded-[12px] border p-4 sm:p-5 ${
              validation.valid
                ? "border-accent/30 bg-canvas"
                : "border-red-200 bg-canvas"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[12px] font-semibold text-white ${
                    validation.valid ? "bg-accent" : "bg-red-600"
                  }`}
                >
                  {validation.valid ? "✓" : "!"}
                </span>
                <p className="text-[14.5px] font-semibold text-ink">
                  {validation.valid
                    ? "Passed IRS Form 7004 Pre-Flight Checks"
                    : `${validation.errors.length} Pre-Flight ${
                        validation.errors.length === 1 ? "Issue" : "Issues"
                      } Found`}
                </p>
              </div>
              {validation.derived_name_control && (
                <span className="rounded-[8px] border border-line bg-surface px-2.5 py-1 font-mono text-[12.5px] font-semibold text-accent">
                  Name Control: {validation.derived_name_control}
                </span>
              )}
            </div>

            {/* Derived IRS Metadata */}
            <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-line pt-4 text-[13.5px] sm:grid-cols-3">
              <div>
                <dt className="text-[11.5px] text-muted">IRS Form &amp; Code</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {validation.form_label ?? "—"} &middot;{" "}
                  <span className="font-mono text-accent">{entityType}</span>
                </dd>
              </div>
              <div>
                <dt className="text-[11.5px] text-muted">Original due date</dt>
                <dd className="mt-0.5 font-mono text-ink">
                  {validation.original_due_date ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[11.5px] text-muted">
                  Extended due date (6 mo)
                </dt>
                <dd className="mt-0.5 font-mono font-medium text-accent">
                  {validation.extended_due_date ?? "—"}
                </dd>
              </div>
            </dl>

            {/* Errors */}
            {validation.errors.length > 0 && (
              <ul className="mt-4 space-y-2 border-t border-line pt-4">
                {validation.errors.map((err) => (
                  <li
                    key={`${err.field}-${err.code}`}
                    className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-800"
                  >
                    <span className="font-mono text-[11.5px] font-semibold">
                      {err.code}
                    </span>{" "}
                    <span className="text-red-700/80">({err.field}):</span>{" "}
                    {err.message}
                  </li>
                ))}
              </ul>
            )}

            {/* Warnings */}
            {validation.warnings.length > 0 && (
              <ul className="mt-3 space-y-2">
                {validation.warnings.map((warning) => (
                  <li
                    key={warning}
                    className="rounded-[8px] border border-amber-200 bg-amber-50 px-3 py-2 text-[13px] text-amber-900"
                  >
                    {warning}
                  </li>
                ))}
              </ul>
            )}

            {/* Conversion CTA */}
            {validation.valid && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <p className="text-[13px] text-muted">
                  Ready to transmit electronically when IRS MeF opens for{" "}
                  <strong className="font-medium text-ink">
                    {SITE_CONFIG.priceDisplay} flat
                  </strong>{" "}
                  (no account required).
                </p>
                <a
                  href="#waitlist"
                  className="inline-flex h-9 shrink-0 items-center justify-center rounded-[9px] bg-ink px-4 text-[13px] font-medium text-white transition hover:bg-ink/90"
                >
                  Join {SITE_CONFIG.priceDisplay} Early Access &rarr;
                </a>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}
