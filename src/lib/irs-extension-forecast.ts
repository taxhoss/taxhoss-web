import rawDataset from "../../public/data/irs-extension-forecast.json";

export interface ForecastFormRow {
  id: string;
  form: string;
  entity: string;
  projectedReturnsCy2026: number;
  projectedReturnsCy2027: number;
  returnsSourceType: string;
  modeledExtensionRatePct: number;
  extensionRateRange: string;
  lowForecast: number;
  baseForecast: number;
  highForecast: number;
  forecastSourceType: string;
  primaryDeadlineTy2026: string;
  isSubtotal?: boolean;
  isTotal?: boolean;
}

export interface HistoricalTrendRow {
  calendarYear: number;
  status: string;
  individualReturns: number;
  partnershipReturns: number;
  corporationReturns: number;
  form7004Total: number;
  form7004EfilePct: number;
  form4868Total: number;
  form4868EfilePct: number;
  combinedExtensions: number;
  note?: string;
}

export interface CensusBfsAnnualRow {
  year: string;
  period: string;
  businessApplications: number;
  highPropensityApplications: number;
  corporateApplications: number;
  plannedWagesApplications: number;
}

export interface CensusBfsMonthlyRow {
  month: string;
  businessApplications: number;
  highPropensityApplications: number;
  corporateApplications: number;
}

export interface FilingSeasonPulseRow {
  window: string;
  releaseDate: string;
  focus: string;
  status: string;
}

export interface PrimarySourceRef {
  id: string;
  title: string;
  agency: string;
  url: string;
  landingPageUrl?: string;
  dataUrl?: string;
  coverage: string;
}

export interface IrsExtensionForecastDataset {
  schemaVersion: string;
  title: string;
  publisher: string;
  canonicalUrl: string;
  datasetUrl: string;
  reviewedBy: {
    name: string;
    credential: string;
    license: string;
  };
  lastUpdated: string;
  nextScheduledUpdate: string;
  updateCadence: string;
  complianceNotice: string;
  headlineMetrics: {
    cy2027TotalExtensionsBase: number;
    cy2026TotalExtensionsBase: number;
    cy2027Form7004Low: number;
    cy2027Form7004Base: number;
    cy2027Form7004High: number;
    cy2027Form7004EfileSharePct: number;
    cy2027Form4868Base: number;
    cy2027Form4868EfileSharePct: number;
    censusBfs2026YtdApplications: number;
    censusBfs2026YtdPeriod: string;
    censusBfs2025AnnualApplications: number;
  };
  forecastByFormCy2027: ForecastFormRow[];
  historicalTrends: HistoricalTrendRow[];
  censusBfsAnnual: CensusBfsAnnualRow[];
  censusBfsLatestMonthlySa: CensusBfsMonthlyRow[];
  modelParameters: {
    formula: string;
    baseCalibrationNote: string;
    sensitivityBands: {
      low: string;
      base: string;
      high: string;
    };
    irsAccuracyReference: string;
  };
  filingSeasonPulseSchedule: FilingSeasonPulseRow[];
  sources: PrimarySourceRef[];
}

export const IRS_EXTENSION_FORECAST =
  rawDataset as IrsExtensionForecastDataset;

export function formatInteger(value: number): string {
  return value.toLocaleString("en-US");
}

export function formatMillions(value: number, decimals = 2): string {
  return `${(value / 1_000_000).toFixed(decimals)}M`;
}

export function buildForecastCsv(dataset: IrsExtensionForecastDataset): string {
  const escape = (val: string | number) => {
    const str = String(val);
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines: string[] = [
    `# ${dataset.title}`,
    `# Source: ${dataset.canonicalUrl} | Last Updated: ${dataset.lastUpdated} | Reviewed by ${dataset.reviewedBy.name}, ${dataset.reviewedBy.credential} (${dataset.reviewedBy.license})`,
    "",
    "SECTION,FORM_OR_YEAR,ENTITY_OR_STATUS,PROJECTED_RETURNS_CY2026,PROJECTED_RETURNS_CY2027,MODELED_EXT_RATE_PCT,LOW_FORECAST,BASE_FORECAST,HIGH_FORECAST,DATA_TYPE,PRIMARY_DEADLINE",
  ];

  for (const row of dataset.forecastByFormCy2027) {
    lines.push(
      [
        "CY2027_FORECAST",
        row.form,
        row.entity,
        row.projectedReturnsCy2026,
        row.projectedReturnsCy2027,
        `${row.modeledExtensionRatePct.toFixed(1)}%`,
        row.lowForecast,
        row.baseForecast,
        row.highForecast,
        row.forecastSourceType,
        row.primaryDeadlineTy2026,
      ]
        .map(escape)
        .join(",")
    );
  }

  lines.push("");
  lines.push(
    "SECTION,CALENDAR_YEAR,STATUS,INDIVIDUAL_1040_RETURNS,PARTNERSHIP_1065_RETURNS,CORPORATION_1120_SERIES_RETURNS,FORM_7004_TOTAL,FORM_7004_EFILE_PCT,FORM_4868_TOTAL,FORM_4868_EFILE_PCT,COMBINED_EXTENSIONS"
  );

  for (const row of dataset.historicalTrends) {
    lines.push(
      [
        "HISTORICAL_IRS_PUB6186",
        row.calendarYear,
        row.status,
        row.individualReturns,
        row.partnershipReturns,
        row.corporationReturns,
        row.form7004Total,
        `${row.form7004EfilePct.toFixed(1)}%`,
        row.form4868Total,
        `${row.form4868EfilePct.toFixed(1)}%`,
        row.combinedExtensions,
      ]
        .map(escape)
        .join(",")
    );
  }

  lines.push("");
  lines.push(
    "SECTION,YEAR,PERIOD,BUSINESS_APPLICATIONS_BA,HIGH_PROPENSITY_HBA,CORPORATE_APPLICATIONS_CBA,PLANNED_WAGES_WBA"
  );

  for (const row of dataset.censusBfsAnnual) {
    lines.push(
      [
        "CENSUS_BFS",
        row.year,
        row.period,
        row.businessApplications,
        row.highPropensityApplications,
        row.corporateApplications,
        row.plannedWagesApplications,
      ]
        .map(escape)
        .join(",")
    );
  }

  return lines.join("\n");
}
