"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SITE_CONFIG } from "@/lib/config";
import { FORM_4868_PRICE_DISPLAY, FORM_4868_PRICE_USD } from "@/lib/form4868";

type EntityKind = "1065" | "1120-S" | "1120" | "1040-smllc";
type TaxYearOption = 2024 | 2025 | 2026;

// Rev. Proc. 2023-34 (TY2024 -> filed 2025), Rev. Proc. 2024-40 (TY2025 -> filed 2026), Rev. Proc. 2025-32 (TY2026 -> filed 2027)
const PASSTHROUGH_MONTHLY_RATE: Record<TaxYearOption, number> = {
  2024: 245,
  2025: 255,
  2026: 260,
};

const MIN_FTF_60_DAY: Record<TaxYearOption, number> = {
  2024: 510,
  2025: 525,
  2026: 535,
};

export function PenaltyCalculator() {
  const [entity, setEntity] = useState<EntityKind>("1065");
  const [taxYear, setTaxYear] = useState<TaxYearOption>(2026);
  const [owners, setOwners] = useState<number>(2);
  const [unpaidTax, setUnpaidTax] = useState<number>(10000);
  const [monthsLate, setMonthsLate] = useState<number>(3);

  const isPassThrough = entity === "1065" || entity === "1120-S";
  const isForm4868 = entity === "1040-smllc";
  const extensionFee = isForm4868 ? FORM_4868_PRICE_USD : SITE_CONFIG.priceUsd;
  const extensionFormLabel = isForm4868 ? "Form 4868" : "Form 7004";
  const extensionHref = isForm4868 ? "/4868" : "/7004";

  const calc = useMemo(() => {
    const safeMonths = Math.max(1, Math.min(12, Math.floor(monthsLate || 1)));
    const safeOwners = Math.max(1, Math.min(500, Math.floor(owners || 1)));
    const safeTax = Math.max(0, Math.round(unpaidTax || 0));

    if (isPassThrough) {
      const rate = PASSTHROUGH_MONTHLY_RATE[taxYear];
      const ftfWithoutExt = rate * safeOwners * safeMonths;
      const ftpWithoutExt = 0;
      const totalWithoutExt = ftfWithoutExt;
      // Valid Form 7004 covers up to 6 months; months beyond 6 accrue IRC §6698/§6699
      const monthsBeyondExt = Math.max(0, safeMonths - 6);
      const totalWithExt = rate * safeOwners * monthsBeyondExt;
      const savings = Math.max(0, totalWithoutExt - totalWithExt);

      return {
        statute: entity === "1065" ? "IRC §6698" : "IRC §6699",
        rateNote: `$${rate}/owner/month × ${safeOwners} owner${safeOwners === 1 ? "" : "s"} × ${safeMonths} mo (even at $0 tax due)`,
        ftfWithoutExt,
        ftpWithoutExt,
        totalWithoutExt,
        totalWithExt,
        savings,
      };
    }

    // Form 1120 / Form 1040 (SMLLC): IRC §6651(a)(1) FTF + §6651(a)(2) FTP
    const ftpMonths = Math.min(50, safeMonths);
    const ftfMonths = Math.min(5, safeMonths);

    // IRC §6651(c)(1): FTF reduced from 5% to 4.5% in any month FTP also applies
    const rawFtf = safeTax * 0.045 * ftfMonths;
    const min60Day =
      safeMonths >= 3 && safeTax > 0
        ? Math.min(safeTax, MIN_FTF_60_DAY[taxYear])
        : 0;
    const ftfWithoutExt = Math.round(Math.max(rawFtf, min60Day));
    const ftpWithoutExt = Math.round(safeTax * 0.005 * ftpMonths);
    const totalWithoutExt = ftfWithoutExt + ftpWithoutExt;

    // With valid 6-month extension: FTF is eliminated for months 1..6; FTP still applies to unpaid tax
    const monthsBeyondExt = Math.max(0, safeMonths - 6);
    const ftfWithExt =
      monthsBeyondExt > 0
        ? Math.round(safeTax * 0.045 * Math.min(5, monthsBeyondExt))
        : 0;
    const totalWithExt = ftfWithExt + ftpWithoutExt;
    const savings = Math.max(0, totalWithoutExt - totalWithExt);

    return {
      statute: "IRC §6651(a)(1) & (a)(2)",
      rateNote: `4.5%/mo Failure-to-File (max 25%) + 0.5%/mo Failure-to-Pay on $${safeTax.toLocaleString("en-US")} unpaid tax`,
      ftfWithoutExt,
      ftpWithoutExt,
      totalWithoutExt,
      totalWithExt,
      savings,
    };
  }, [entity, isPassThrough, monthsLate, owners, taxYear, unpaidTax]);

  return (
    <section
      aria-label="IRS Late-Filing Penalty Calculator"
      className="overflow-hidden rounded-[14px] border border-line bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-accent" />
          <h2 className="text-[15.5px] font-semibold tracking-[-0.02em] text-ink">
            IRS Late-Filing &amp; Extension Savings Calculator
          </h2>
        </div>
        <span className="font-mono text-[11.5px] text-accent">
          {calc.statute} &middot; 2024–2026 inflation-adjusted rates
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6">
        {/* Return Type */}
        <div className="sm:col-span-2">
          <label
            htmlFor="calc-entity"
            className="block text-[12px] font-medium text-ink"
          >
            Federal tax return / business entity type
          </label>
          <select
            id="calc-entity"
            value={entity}
            onChange={(e) => setEntity(e.target.value as EntityKind)}
            className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3 py-2.5 text-[14px] text-ink focus:border-ink focus:outline-none"
          >
            <option value="1065">
              Form 1065 &mdash; Partnership / Multi-Member LLC (IRC &sect;6698)
            </option>
            <option value="1120-S">
              Form 1120-S &mdash; S-Corporation (IRC &sect;6699)
            </option>
            <option value="1120">
              Form 1120 &mdash; C-Corporation (IRC &sect;6651)
            </option>
            <option value="1040-smllc">
              Form 1040 / Single-Member LLC Schedule C (IRC &sect;6651)
            </option>
          </select>
        </div>

        {/* Tax Year */}
        <div>
          <label
            htmlFor="calc-year"
            className="block text-[12px] font-medium text-ink"
          >
            Tax year
          </label>
          <select
            id="calc-year"
            value={taxYear}
            onChange={(e) =>
              setTaxYear(Number(e.target.value) as TaxYearOption)
            }
            className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas px-3 py-2.5 font-mono text-[14px] text-ink focus:border-ink focus:outline-none"
          >
            <option value={2026}>2026 (Filed in 2027 · $260/owner/mo)</option>
            <option value={2025}>2025 (Filed in 2026 · $255/owner/mo)</option>
            <option value={2024}>2024 (Filed in 2025 · $245/owner/mo)</option>
          </select>
        </div>

        {/* Months Late */}
        <div>
          <div className="flex items-baseline justify-between">
            <label
              htmlFor="calc-months"
              className="block text-[12px] font-medium text-ink"
            >
              Months filed after original due date
            </label>
            <span className="font-mono text-[12px] text-accent">
              {monthsLate} month{monthsLate === 1 ? "" : "s"}
            </span>
          </div>
          <input
            id="calc-months"
            type="range"
            min={1}
            max={12}
            value={monthsLate}
            onChange={(e) => setMonthsLate(Number(e.target.value))}
            className="mt-3 w-full accent-accent"
          />
        </div>

        {/* Conditional: Owners (1065/1120-S) OR Unpaid Tax (1120/1040) */}
        {isPassThrough ? (
          <div className="sm:col-span-2">
            <label
              htmlFor="calc-owners"
              className="block text-[12px] font-medium text-ink"
            >
              Number of {entity === "1065" ? "partners / LLC members" : "S-Corp shareholders"} (Schedule K-1 count)
            </label>
            <input
              id="calc-owners"
              type="number"
              min={1}
              max={500}
              value={owners}
              onChange={(e) => setOwners(Number(e.target.value || 1))}
              className="mt-1.5 w-full max-w-[240px] rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 font-mono text-[14px] text-ink focus:border-ink focus:outline-none"
            />
          </div>
        ) : (
          <div className="sm:col-span-2">
            <label
              htmlFor="calc-tax"
              className="block text-[12px] font-medium text-ink"
            >
              Estimated unpaid federal tax balance at original due date (USD)
            </label>
            <input
              id="calc-tax"
              type="number"
              min={0}
              step={500}
              value={unpaidTax}
              onChange={(e) => setUnpaidTax(Number(e.target.value || 0))}
              className="mt-1.5 w-full max-w-[260px] rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 font-mono text-[14px] text-ink focus:border-ink focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Results Panel */}
      <div className="border-t border-line bg-canvas p-5 sm:p-6">
        <p className="font-mono text-[12px] text-muted">{calc.rateNote}</p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-[12px] border border-red-200 bg-red-50/50 p-4">
            <p className="text-[11.5px] font-medium text-red-900">
              Without Extension
            </p>
            <p className="mt-1 font-mono text-[24px] font-semibold tracking-[-0.02em] text-red-900">
              ${calc.totalWithoutExt.toLocaleString("en-US")}
            </p>
            <p className="mt-1 text-[11.5px] text-red-800/80">
              {isPassThrough
                ? "Assessed even if $0 tax is owed"
                : `FTF: $${calc.ftfWithoutExt.toLocaleString("en-US")} + FTP: $${calc.ftpWithoutExt.toLocaleString("en-US")}`}
            </p>
          </div>

          <div className="rounded-[12px] border border-line bg-surface p-4">
            <p className="text-[11.5px] font-medium text-muted">
              With Valid {extensionFormLabel}
            </p>
            <p className="mt-1 font-mono text-[24px] font-semibold tracking-[-0.02em] text-ink">
              ${calc.totalWithExt.toLocaleString("en-US")}
            </p>
            <p className="mt-1 text-[11.5px] text-muted">
              {isPassThrough
                ? monthsLate <= 6
                  ? "$0 IRS penalty within 6-mo window"
                  : "Months past 6-mo extension accrue"
                : "FTF eliminated; 0.5%/mo FTP on unpaid tax"}
            </p>
          </div>

          <div className="rounded-[12px] border border-accent/30 bg-accent/5 p-4">
            <p className="text-[11.5px] font-medium text-accent">
              Penalty Avoided
            </p>
            <p className="mt-1 font-mono text-[24px] font-semibold tracking-[-0.02em] text-accent">
              ${calc.savings.toLocaleString("en-US")}
            </p>
            <p className="mt-1 text-[11.5px] text-muted">
              vs. ${extensionFee} flat TaxHoss filing fee
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-[12.5px] text-muted">
            Statutory estimate only (excludes daily compounding IRS underpayment
            interest under IRC &sect;6621).
          </p>
          <Link
            href={extensionHref}
            className="inline-flex items-center gap-2 rounded-[10px] bg-ink px-4 py-2.5 text-[13.5px] font-medium text-canvas transition hover:bg-ink/90"
          >
            <span>
              Start {extensionFormLabel} (
              {isForm4868 ? FORM_4868_PRICE_DISPLAY : SITE_CONFIG.priceDisplay}{" "}
              at launch)
            </span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
