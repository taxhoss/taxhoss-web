import type { Metadata } from "next";
import Link from "next/link";
import { ReferenceLayout } from "@/components/ReferenceLayout";
import type { FaqItem } from "@/components/FaqSection";
import { ExtensionStatsDownloadBox } from "@/components/ExtensionStatsDownloadBox";
import { SITE_CONFIG } from "@/lib/config";
import {
  IRS_EXTENSION_FORECAST,
  formatInteger,
  formatMillions,
} from "@/lib/irs-extension-forecast";

export const metadata: Metadata = {
  title: "2026–2027 U.S. Tax Extension Forecast & IRS Filing Statistics",
  description:
    "CPA-reviewed 2026–2027 U.S. tax extension forecast & IRS filing statistics: 32.29M projected extensions (11.04M Form 7004 + 21.25M Form 4868), IRS Pub. 6186/6187 data, and Census BFS formations.",
  alternates: {
    canonical: "/irs-extension-statistics",
  },
  openGraph: {
    title: "2026–2027 U.S. Tax Extension Forecast & IRS Filing Statistics | TaxHoss",
    description:
      "Primary-source IRS Publication 6186 & 6187-A return projections, multi-year e-file actuals, U.S. Census Bureau BFS business formations, and downloadable CSV/JSON dataset.",
    url: `${SITE_CONFIG.url}/irs-extension-statistics`,
  },
};

const FAQS: FaqItem[] = [
  {
    question: "How many federal tax extensions are filed with the IRS each year?",
    answer:
      "According to IRS Statistics of Income (SOI) Publication 6186 (Rev. 12-2025), U.S. taxpayers filed 30,360,983 combined federal income tax extensions in Calendar Year 2024 (10,265,626 Form 7004 business/fiduciary extensions and 20,095,357 Form 4868 individual extensions). The IRS projects combined volume to reach 31,402,700 in CY 2026 and 32,285,100 in CY 2027—excluding an additional ~1.30 million Form 8868 exempt-organization extensions.",
  },
  {
    question: "What is the share of Form 7004 business extensions vs. Form 4868 individual extensions?",
    answer:
      "In IRS Publication 6186 CY 2027 projections, Form 7004 accounts for 34.2% of combined income tax extensions (11,036,000 filings) and Form 4868 accounts for 65.8% (21,249,100 filings). However, relative to total primary returns filed, businesses extend at roughly five times the rate of individuals: ~66.0% across Form 7004-eligible entities vs. ~12.9% (about 1 in 8) for individual Form 1040 filers.",
  },
  {
    question: "What percentage of IRS tax extensions are filed electronically (e-filed)?",
    answer:
      "In CY 2024 actuals (IRS Pub. 6186), 88.5% of Form 7004 extensions (9,087,637 of 10,265,626) and 89.0% of Form 4868 extensions (17,885,324 of 20,095,357) were submitted electronically. By CY 2027, the IRS projects e-file adoption to reach 91.5% for Form 7004 (10,098,500 e-filed) and 92.8% for Form 4868 (19,729,200 e-filed).",
  },
  {
    question: "How does TaxHoss separate official IRS actuals from modeled Form 7004 sub-breakdowns?",
    answer:
      "IRS Publication 6186 reports official actuals and projections for total primary returns (Forms 1065, 1120-S, 1120, 1041, 1040) and aggregate Form 7004 / Form 4868 totals, but does not publish a public line-item Form 7004 breakdown by Return Code (09, 25, 12, 05). TaxHoss anchors Base totals directly to official IRS Pub. 6186 projections, models entity-level Form 7004 extension rates calibrated to tie exactly to the 11,036,000 IRS aggregate, and publishes Low/Base/High bands incorporating U.S. Census Bureau BFS formation momentum.",
  },
];

export default function IrsExtensionStatisticsPage() {
  const data = IRS_EXTENSION_FORECAST;
  const kpi = data.headlineMetrics;

  const datasetJsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: data.title,
    description:
      "Machine-readable dataset of official IRS Publication 6186 & 6187-A tax return and extension filing statistics (CY 2022–2027), U.S. Census Bureau Business Formation Statistics (2020–2026), and TaxHoss CPA-modeled Low/Base/High Form 7004 and Form 4868 extension forecasts.",
    url: data.canonicalUrl,
    identifier: data.datasetUrl,
    version: data.schemaVersion,
    license: "https://creativecommons.org/licenses/by/4.0/",
    datePublished: "2026-12-11",
    dateModified: data.lastUpdated,
    isAccessibleForFree: true,
    creator: {
      "@type": "Organization",
      name: "TaxHoss",
      url: SITE_CONFIG.url,
    },
    publisher: {
      "@type": "Organization",
      name: "TaxHoss",
      url: SITE_CONFIG.url,
    },
    citation: [
      "Internal Revenue Service, Statistics of Income Division, Publication 6186 (Rev. 12-2025)",
      "Internal Revenue Service, Statistics of Income Division, Publication 6187-A (Rev. 12-2025)",
      "U.S. Census Bureau, Business Formation Statistics (BFS), November 2026 release",
    ],
    temporalCoverage: "2020/2027",
    spatialCoverage: "United States",
    distribution: [
      {
        "@type": "DataDownload",
        encodingFormat: "application/json",
        contentUrl: data.datasetUrl,
      },
    ],
  };

  return (
    <ReferenceLayout
      currentPath="/irs-extension-statistics"
      eyebrow="Original Research & Federal Data"
      title="2026–2027 U.S. Tax Extension Forecast & IRS Filing Statistics"
      summary="Primary-source IRS Publication 6186 & 6187-A return projections, multi-year e-file actuals, and U.S. Census Bureau Business Formation Statistics—paired with TaxHoss's CPA-modeled Form 7004 and Form 4868 forecast."
      lastUpdated={data.lastUpdated}
      datePublished="2026-12-11"
      parentBreadcrumb={{
        label: "Information Hub",
        href: "/information-hub",
      }}
      takeaway="IRS SOI Publication 6186 projects 32.29 million federal income tax extensions in CY 2027 (11.04M Form 7004 + 21.25M Form 4868), with 91.5% of business extensions e-filed and record U.S. business formations adding upside demand."
      wide
      faqs={FAQS}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetJsonLd) }}
      />

      {/* Cadence & Pre-Launch Transparency Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-line bg-surface px-4 py-3 text-[12.5px] text-muted">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            <strong className="font-medium text-ink">Last Updated:</strong>{" "}
            {data.lastUpdated}
          </span>
          <span aria-hidden="true" className="hidden text-line sm:inline">
            |
          </span>
          <span>
            <strong className="font-medium text-ink">Update Cadence:</strong>{" "}
            {data.updateCadence}
          </span>
        </div>
        <a
          href="/data/irs-extension-forecast.json"
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-[12px] text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
        >
          /data/irs-extension-forecast.json
        </a>
      </div>

      {/* 4 Headline KPI Stat Cards */}
      <section aria-label="Headline forecast metrics">
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-[12px] border border-line bg-card p-4">
            <p className="text-[12px] font-medium text-muted">
              Projected Total Federal Extensions (CY 2027 Base)
            </p>
            <p className="mt-2 font-mono text-[26px] font-semibold tracking-[-0.02em] text-ink">
              {formatMillions(kpi.cy2027TotalExtensionsBase)}
            </p>
            <p className="mt-1.5 text-[12px] text-muted">
              {formatInteger(kpi.cy2027TotalExtensionsBase)} filings (
              {formatMillions(kpi.cy2026TotalExtensionsBase)} in CY 2026) · IRS
              Pub. 6186
            </p>
          </div>

          <div className="rounded-[12px] border border-line bg-card p-4">
            <p className="text-[12px] font-medium text-muted">
              Business Form 7004 Extensions (Low–High)
            </p>
            <p className="mt-2 font-mono text-[26px] font-semibold tracking-[-0.02em] text-accent">
              {formatMillions(kpi.cy2027Form7004Low)}–
              {formatMillions(kpi.cy2027Form7004High)}
            </p>
            <p className="mt-1.5 text-[12px] text-muted">
              Base: {formatMillions(kpi.cy2027Form7004Base)} (
              {kpi.cy2027Form7004EfileSharePct}% e-file) · IRS Pub. 6186
            </p>
          </div>

          <div className="rounded-[12px] border border-line bg-card p-4">
            <p className="text-[12px] font-medium text-muted">
              Individual Form 4868 Extensions (CY 2027 Base)
            </p>
            <p className="mt-2 font-mono text-[26px] font-semibold tracking-[-0.02em] text-ink">
              {formatMillions(kpi.cy2027Form4868Base)}
            </p>
            <p className="mt-1.5 text-[12px] text-muted">
              {kpi.cy2027Form4868EfileSharePct}% e-file (~1 in 8 returns) · IRS
              Pub. 6186
            </p>
          </div>

          <div className="rounded-[12px] border border-line bg-card p-4">
            <p className="text-[12px] font-medium text-muted">
              New U.S. Business Applications (Census BFS)
            </p>
            <p className="mt-2 font-mono text-[26px] font-semibold tracking-[-0.02em] text-ink">
              {formatMillions(kpi.censusBfs2026YtdApplications)}
            </p>
            <p className="mt-1.5 text-[12px] text-muted">
              {kpi.censusBfs2026YtdPeriod} · tops 2025 record (
              {formatMillions(kpi.censusBfs2025AnnualApplications)})
            </p>
          </div>
        </div>
      </section>

      {/* Table 1 — 2026–2027 Federal Tax Extension Forecast by Form Type */}
      <section id="forecast-by-form" className="scroll-mt-10">
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          1. 2026–2027 Federal Tax Extension Forecast by Form Type
        </h2>
        <p className="mt-2.5 text-muted">
          Total primary return counts and aggregate Form 7004 / Form 4868 Base
          totals come directly from{" "}
          <a
            href="https://www.irs.gov/pub/irs-pdf/p6186.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            IRS Publication 6186 (Rev. 12-2025)
          </a>{" "}
          and{" "}
          <a
            href="https://www.irs.gov/pub/irs-pdf/p6187a.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            IRS Publication 6187-A
          </a>{" "}
          for the CY 2027 filing season (Tax Year 2026 returns). Because the IRS
          does not publish a public Form 7004 sub-breakdown by entity code,
          individual Form 1065, 1120-S, and 1120 rows reflect{" "}
          <strong className="font-medium text-ink">
            TaxHoss CPA-modeled estimates
          </strong>{" "}
          calibrated to tie to the official IRS aggregate.
        </p>

        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full min-w-[820px] border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">Form &amp; Entity</th>
                <th className="px-4 py-3 text-right">
                  Projected Returns
                  <span className="block text-[11px] font-normal">
                    CY 2027 (IRS Pub. 6186)
                  </span>
                </th>
                <th className="px-4 py-3 text-right">
                  Modeled Ext. Rate
                  <span className="block text-[11px] font-normal">
                    Base (Low–High)
                  </span>
                </th>
                <th className="px-4 py-3 text-right">Low Forecast</th>
                <th className="px-4 py-3 text-right">Base Forecast</th>
                <th className="px-4 py-3 text-right">High Forecast</th>
                <th className="px-4 py-3">Primary Deadline (TY 2026)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.forecastByFormCy2027.map((row) => {
                const isEmphasized = row.isSubtotal || row.isTotal;
                return (
                  <tr
                    key={row.id}
                    className={
                      row.isTotal
                        ? "bg-surface font-medium"
                        : row.isSubtotal
                          ? "bg-surface/65 font-medium"
                          : undefined
                    }
                  >
                    <td className="px-4 py-3.5">
                      <span
                        className={`block ${
                          row.isSubtotal
                            ? "font-semibold text-accent"
                            : isEmphasized
                              ? "font-semibold text-ink"
                              : "font-medium text-ink"
                        }`}
                      >
                        {row.form}
                      </span>
                      <span className="mt-0.5 block text-[12px] text-muted">
                        {row.entity}
                      </span>
                      <span className="mt-0.5 block font-mono text-[11px] text-muted/85">
                        {row.forecastSourceType}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[13px] text-ink">
                      {formatInteger(row.projectedReturnsCy2027)}
                      <span className="mt-0.5 block text-[11px] text-muted">
                        CY26: {formatMillions(row.projectedReturnsCy2026)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[13px] text-ink">
                      {row.modeledExtensionRatePct.toFixed(1)}%
                      <span className="mt-0.5 block text-[11px] text-muted">
                        {row.extensionRateRange}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[13px] text-muted">
                      {formatInteger(row.lowForecast)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[13px] font-semibold text-ink">
                      {formatInteger(row.baseForecast)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[13px] text-muted">
                      {formatInteger(row.highForecast)}
                    </td>
                    <td className="px-4 py-3.5 text-[13px] text-muted">
                      {row.primaryDeadlineTy2026}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-[12.5px] leading-[1.6] text-muted">
          <strong className="font-medium text-ink">Table 1 Footnote:</strong>{" "}
          Projected primary return volumes for Forms 1065, 1120-S, 1120, 1041,
          and 1040 series—plus aggregate Base totals for Form 7004 (11,036,000)
          and Form 4868 (21,249,100)—are{" "}
          <strong className="font-medium text-ink">
            Official IRS Projections
          </strong>{" "}
          from IRS Publication 6186 (Rev. 12-2025), Table 2. Individual Form
          7004 entity-level splits and Low/High sensitivity bands are{" "}
          <strong className="font-medium text-ink">
            TaxHoss CPA-Modeled Estimates
          </strong>
          . Excludes Form 8868 exempt-organization extensions (1,258,300
          projected in CY 2026; 1,301,400 in CY 2027).
        </p>
      </section>

      {/* Table 2 — Historical IRS Return & Extension Filing Trends */}
      <section id="historical-irs-trends" className="scroll-mt-10">
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          2. Historical IRS Return &amp; Extension Filing Trends (CY 2022–2027)
        </h2>
        <p className="mt-2.5 text-muted">
          Multi-year official actuals (CY 2022–2024) and official IRS
          projections (CY 2025–2027) compiled from{" "}
          <a
            href="https://www.irs.gov/statistics/soi-tax-stats-calendar-year-projections-publication-6186"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            IRS SOI Publication 6186
          </a>{" "}
          and the{" "}
          <a
            href="https://www.irs.gov/statistics/soi-tax-stats-irs-data-book"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            IRS Data Book
          </a>
          . Both Form 7004 and Form 4868 show steady electronic filing adoption,
          climbing past 91% by CY 2027 as paper mail-in extensions decline.
        </p>

        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full min-w-[820px] border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">Calendar Year</th>
                <th className="px-4 py-3">Data Status</th>
                <th className="px-4 py-3 text-right">Form 1065 Returns</th>
                <th className="px-4 py-3 text-right">Corp. 1120 Series</th>
                <th className="px-4 py-3 text-right">Form 7004 Total</th>
                <th className="px-4 py-3 text-right">7004 E-File</th>
                <th className="px-4 py-3 text-right">Form 4868 Total</th>
                <th className="px-4 py-3 text-right">4868 E-File</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.historicalTrends.map((row) => {
                const isActual = row.status === "Official Actual";
                return (
                  <tr
                    key={row.calendarYear}
                    className={isActual ? undefined : "bg-surface/40"}
                  >
                    <td className="px-4 py-3.5 font-mono font-medium text-ink">
                      CY {row.calendarYear}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium ${
                          isActual
                            ? "border-line bg-card text-ink"
                            : "border-accent/30 bg-accent/10 text-accent"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[13px] text-muted">
                      {formatInteger(row.partnershipReturns)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[13px] text-muted">
                      {formatInteger(row.corporationReturns)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[13px] font-medium text-ink">
                      {formatInteger(row.form7004Total)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[13px] text-accent">
                      {row.form7004EfilePct.toFixed(1)}%
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[13px] font-medium text-ink">
                      {formatInteger(row.form4868Total)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[13px] text-muted">
                      {row.form4868EfilePct.toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-[12.5px] leading-[1.6] text-muted">
          <strong className="font-medium text-ink">Table 2 Footnote:</strong>{" "}
          CY 2022–2024 figures are official IRS Master File actuals reported in
          IRS SOI Publication 6186 (Table 1 &amp; Table 2; CY 2023 Form 4868
          reflects the SOI provisional rounded figure). CY 2025–2027 figures are
          official IRS SOI Publication 6186 (Rev. 12-2025) calendar-year
          projections rounded to the nearest hundred. Corporation 1120 series
          includes Forms 1120, 1120-S, 1120-F, 1120-H, 1120-RIC, and related
          corporate returns.
        </p>
      </section>

      {/* Table 3 — U.S. Census Business Formation Statistics */}
      <section id="census-bfs" className="scroll-mt-10">
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          3. U.S. Census Business Formation Statistics (Leading Indicator)
        </h2>
        <p className="mt-2.5 text-muted">
          Every new partnership, multi-member LLC, S-Corp, or C-Corp starts with
          an IRS Form SS-4 Employer Identification Number (EIN) application. The{" "}
          <a
            href="https://www.census.gov/econ/bfs"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            U.S. Census Bureau Business Formation Statistics (BFS)
          </a>{" "}
          tracks these EIN applications monthly—making BFS the strongest leading
          indicator for net new Form 7004 demand 12–18 months ahead of filing
          season. Through November 2026 alone (11 months), U.S. entrepreneurs
          filed{" "}
          <strong className="font-medium text-ink">
            {formatInteger(kpi.censusBfs2026YtdApplications)}
          </strong>{" "}
          business applications—already surpassing 2025&rsquo;s full-year record
          of {formatInteger(kpi.censusBfs2025AnnualApplications)}.
        </p>

        <div className="mt-5 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full min-w-[700px] border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">Year</th>
                <th className="px-4 py-3">Coverage</th>
                <th className="px-4 py-3 text-right">
                  Total Business Applications (BA)
                </th>
                <th className="px-4 py-3 text-right">
                  High-Propensity (HBA)
                </th>
                <th className="px-4 py-3 text-right">
                  Corporate Applications (CBA)
                </th>
                <th className="px-4 py-3 text-right">Planned Wages (WBA)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.censusBfsAnnual.map((row) => {
                const isYtd = row.year.includes("YTD");
                return (
                  <tr
                    key={row.year}
                    className={isYtd ? "bg-surface/65 font-medium" : undefined}
                  >
                    <td className="px-4 py-3.5 font-mono font-medium text-ink">
                      {row.year}
                    </td>
                    <td className="px-4 py-3.5 text-[13px] text-muted">
                      {row.period}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[13px] font-semibold text-ink">
                      {formatInteger(row.businessApplications)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[13px] text-muted">
                      {formatInteger(row.highPropensityApplications)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[13px] text-muted">
                      {formatInteger(row.corporateApplications)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[13px] text-muted">
                      {formatInteger(row.plannedWagesApplications)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Latest Monthly SA Strip */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {data.censusBfsLatestMonthlySa.map((m) => (
            <div
              key={m.month}
              className="rounded-[10px] border border-line bg-surface/60 px-4 py-3"
            >
              <p className="text-[12px] font-medium text-muted">{m.month}</p>
              <p className="mt-1 font-mono text-[17px] font-semibold text-ink">
                {formatInteger(m.businessApplications)}{" "}
                <span className="text-[12px] font-normal text-muted">BA</span>
              </p>
              <p className="mt-0.5 font-mono text-[11.5px] text-muted">
                HBA: {formatInteger(m.highPropensityApplications)} · CBA:{" "}
                {formatInteger(m.corporateApplications)}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-3 text-[12.5px] leading-[1.6] text-muted">
          <strong className="font-medium text-ink">Table 3 Source:</strong>{" "}
          Official U.S. Census Bureau{" "}
          <a
            href="https://www.census.gov/econ/bfs/csv/bfs_monthly.csv"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            BFS Monthly Dataset (bfs_monthly.csv)
          </a>
          . Annual totals reflect non-seasonally adjusted (NSA) U.S. sums across
          all NAICS sectors; monthly callout cards show seasonally adjusted (SA)
          totals.
        </p>
      </section>

      {/* Section 4 — Transparent Methodology & Reproducible Formula */}
      <section id="methodology" className="scroll-mt-10">
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          4. Transparent Methodology &amp; Reproducible Formula
        </h2>
        <p className="mt-2.5 text-muted">
          Our 2026–2027 forecast combines three primary federal signals:{" "}
          <strong className="font-medium text-ink">
            IRS Master File Actuals
          </strong>{" "}
          (baseline volume),{" "}
          <strong className="font-medium text-ink">
            IRS Publication 6186 &amp; 6187-A Growth Curves
          </strong>{" "}
          (official SOI trended exponential smoothing and macroeconomic
          regressions), and{" "}
          <strong className="font-medium text-ink">
            U.S. Census BFS New Entity Formations
          </strong>{" "}
          (upside/downside sensitivity).
        </p>

        <div className="mt-4 rounded-[12px] border border-line bg-card p-5">
          <p className="text-[12px] font-medium uppercase tracking-[0.04em] text-muted">
            Reproducible Formula
          </p>
          <p className="mt-2 overflow-x-auto rounded-[8px] border border-line bg-surface px-3.5 py-2.5 font-mono text-[13px] text-ink">
            {data.modelParameters.formula}
          </p>

          <ul className="mt-4 space-y-2.5 text-[14px] text-muted">
            <li>
              <strong className="font-medium text-ink">Base Scenario:</strong>{" "}
              {data.modelParameters.sensitivityBands.base}{" "}
              {data.modelParameters.baseCalibrationNote}
            </li>
            <li>
              <strong className="font-medium text-ink">Low Scenario:</strong>{" "}
              {data.modelParameters.sensitivityBands.low}
            </li>
            <li>
              <strong className="font-medium text-ink">High Scenario:</strong>{" "}
              {data.modelParameters.sensitivityBands.high}
            </li>
            <li>
              <strong className="font-medium text-ink">
                IRS Historical Accuracy Benchmark:
              </strong>{" "}
              {data.modelParameters.irsAccuracyReference}
            </li>
          </ul>
        </div>

        {/* Data Transparency Note */}
        <div className="mt-4 rounded-[12px] border border-accent/30 bg-accent/5 p-5">
          <p className="text-[13.5px] font-semibold text-ink">
            Data Transparency Note — Official Actuals vs. Modeled Estimates
          </p>
          <p className="mt-1.5 text-[13.5px] leading-[1.6] text-muted">
            Every historical return volume (CY 2022–2024), aggregate IRS
            projection (CY 2025–2027), and Census BFS business application count
            on this page is verified directly against official{" "}
            <span className="font-mono text-[12.5px] text-ink">irs.gov</span>{" "}
            and{" "}
            <span className="font-mono text-[12.5px] text-ink">census.gov</span>{" "}
            releases. Entity-level Form 7004 sub-breakdowns (Forms 1065, 1120-S,
            1120, and Other 7004-eligible returns) and Low/High scenario bands
            are TaxHoss CPA-modeled estimates, explicitly labeled in both the
            tables and the machine-readable JSON/CSV exports.{" "}
            {data.complianceNotice}
          </p>
        </div>
      </section>

      {/* Section 5 — Filing Season Pulse & Download/Citation Box */}
      <section id="filing-season-pulse" className="scroll-mt-10">
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          5. Filing Season Pulse (Feb–Apr Weekly Tracker)
        </h2>
        <p className="mt-2.5 text-muted">
          During the active federal filing season (February through April), the
          IRS publishes weekly Friday{" "}
          <strong className="font-medium text-ink">
            Filing Season Statistics
          </strong>{" "}
          reports tracking cumulative returns received and e-file shares. We log
          each official Friday release below against our CY 2027 Base trajectory
          and update the JSON/CSV dataset the same day.
        </p>

        <div className="mt-4 overflow-x-auto rounded-[12px] border border-line bg-card">
          <table className="w-full min-w-[640px] border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-surface text-[12px] font-medium text-muted">
                <th className="px-4 py-3">Filing Season Window</th>
                <th className="px-4 py-3">IRS Release Date</th>
                <th className="px-4 py-3">Tracked Benchmark vs. Forecast</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.filingSeasonPulseSchedule.map((row) => (
                <tr key={row.window}>
                  <td className="px-4 py-3 font-medium text-ink">
                    {row.window}
                  </td>
                  <td className="px-4 py-3 font-mono text-[12.5px] text-muted">
                    {row.releaseDate}
                  </td>
                  <td className="px-4 py-3 text-muted">{row.focus}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11.5px] font-medium text-muted">
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ExtensionStatsDownloadBox />
      </section>

      {/* Primary Federal Sources */}
      <section id="primary-sources" className="scroll-mt-10">
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
          Primary Federal Sources
        </h2>
        <ul className="mt-4 divide-y divide-line rounded-[12px] border border-line bg-card px-5">
          {data.sources.map((src) => (
            <li key={src.id} className="py-4">
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
              >
                {src.title}
              </a>
              <p className="mt-1 text-[13px] text-muted">
                {src.agency} — {src.coverage}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Relevant CTAs & Cross-Links */}
      <section className="rounded-[12px] border border-line bg-surface/65 p-5 sm:p-6">
        <h2 className="text-[17px] font-semibold text-ink">
          Related TaxHoss Tools &amp; Extension Guides
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/form-7004-checker"
            className="rounded-[10px] border border-line bg-card p-3.5 transition hover:border-ink/35"
          >
            <span className="block text-[14px] font-medium text-ink">
              Form 7004 Pre-Flight Checker &rarr;
            </span>
            <span className="mt-1 block text-[12.5px] text-muted">
              Free client-side MeF schema &amp; Name Control validator
            </span>
          </Link>
          <Link
            href="/form-7004-deadlines"
            className="rounded-[10px] border border-line bg-card p-3.5 transition hover:border-ink/35"
          >
            <span className="block text-[14px] font-medium text-ink">
              2027 Form 7004 Deadlines &rarr;
            </span>
            <span className="mt-1 block text-[12.5px] text-muted">
              March 15 &amp; April 15 calendar + IRC §7503 rollovers
            </span>
          </Link>
          <Link
            href="/form-7004-vs-4868"
            className="rounded-[10px] border border-line bg-card p-3.5 transition hover:border-ink/35"
          >
            <span className="block text-[14px] font-medium text-ink">
              Form 7004 vs. Form 4868 &rarr;
            </span>
            <span className="mt-1 block text-[12.5px] text-muted">
              Entity routing rules for LLCs, S-Corps, and C-Corps
            </span>
          </Link>
          <Link
            href="/form-7004-cost-comparison"
            className="rounded-[10px] border border-line bg-card p-3.5 transition hover:border-ink/35"
          >
            <span className="block text-[14px] font-medium text-ink">
              2027 E-File Cost Comparison &rarr;
            </span>
            <span className="mt-1 block text-[12.5px] text-muted">
              Transparent fee benchmark across transmitters &amp; CPAs
            </span>
          </Link>
          <Link
            href="/information-hub/extensions"
            className="rounded-[10px] border border-line bg-card p-3.5 transition hover:border-ink/35"
          >
            <span className="block text-[14px] font-medium text-ink">
              Information Hub — Extensions &rarr;
            </span>
            <span className="mt-1 block text-[12.5px] text-muted">
              20 CPA-reviewed Form 7004 &amp; Form 4868 topics
            </span>
          </Link>
        </div>
      </section>
    </ReferenceLayout>
  );
}
