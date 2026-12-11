import {
  Form7004Code,
  Form7004ValidationInput,
  explainRejectCode,
  validateForm7004,
} from "@/lib/form7004";

export const IRS_MEF_NAMESPACE = "http://www.irs.gov/efile";
export const DEFAULT_MEF_SCHEMA_VERSION = "2026v1.0";
export const SANDBOX_PLACEHOLDER_EFIN = "000000";
export const SANDBOX_PLACEHOLDER_SOFTWARE_ID = "00000000";

export interface MefSanitizationNote {
  field: string;
  original: string;
  sanitized: string;
  reason: string;
}

export interface MefXsdIssue {
  file: "manifest.xml" | "submission.xml" | "cross_file";
  xpath: string;
  rule: string;
  severity: "error" | "warning";
  message: string;
}

export interface MefXsdValidationResult {
  valid: boolean;
  schema_version: string;
  checks_passed: number;
  errors: MefXsdIssue[];
  warnings: MefXsdIssue[];
}

export interface GenerateMefXmlOptions {
  efin?: string;
  softwareId?: string;
  softwareVersion?: string;
  schemaVersion?: string;
  submissionId?: string;
  timestampIso?: string;
  sequenceHint?: string;
}

export interface GeneratedMef7004Package {
  ok: true;
  mode: "ats_sandbox_xml";
  irs_mef_transmission_active: false;
  submission_id: string;
  schema_version: string;
  efin: string;
  software_id: string;
  form_code: Form7004Code;
  tax_year: number;
  derived_name_control: string;
  manifest_xml: string;
  submission_xml: string;
  sanitizations: MefSanitizationNote[];
  xsd_validation: MefXsdValidationResult;
}

export interface GeneratedMef7004Error {
  ok: false;
  errors: Array<{ field: string; code: string; message: string }>;
}

// Official IRS MeF efileTypes.xsd SimpleType regular expressions
const MEF_REGEX = {
  submissionId: /^\d{13}[a-z0-9]{7}$/,
  efin: /^\d{6}$/,
  softwareId: /^\d{8}$/,
  ein: /^\d{9}$/,
  taxYr: /^\d{4}$/,
  isoDate: /^\d{4}-\d{2}-\d{2}$/,
  isoTimestamp: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/,
  businessNameLine1: /^(([A-Za-z0-9#\-()]|&|') ?)*([A-Za-z0-9#\-()]|&|')$/,
  businessNameControl: /^[A-Z0-9&-]{1,4}$/,
  streetAddress: /^[A-Za-z0-9]( ?[A-Za-z0-9\-/])*$/,
  city: /^([A-Za-z] ?)*[A-Za-z]$/,
  state: /^[A-Z]{2}$/,
  zipCode: /^\d{5}(\d{4})?$/,
  returnCd: /^(09|25|12)$/,
  wholeDollar: /^\d{1,15}$/,
};

const VALID_MEF_STATES = new Set([
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL",
  "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME",
  "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH",
  "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI",
  "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI",
  "WY", "PR", "VI", "GU", "AS", "MP", "AA", "AE", "AP",
]);

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function unescapeXml(value: string): string {
  return value
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, ">")
    .replace(/&lt;/g, "<")
    .replace(/&amp;/g, "&");
}

function getJulianDayUtc(date: Date): string {
  const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 1);
  const currentDay = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate()
  );
  const dayNum = Math.floor((currentDay - startOfYear) / 86_400_000) + 1;
  return String(dayNum).padStart(3, "0");
}

/**
 * Generates an IRS Pub. 4164 compliant 20-character Submission ID:
 * [6-digit EFIN][4-digit YYYY][3-digit Julian day DDD][7-char lowercase alphanumeric]
 */
export function generateMefSubmissionId(
  efin: string = SANDBOX_PLACEHOLDER_EFIN,
  now: Date = new Date(),
  sequenceHint?: string
): string {
  const cleanEfin = /^\d{6}$/.test(efin) ? efin : SANDBOX_PLACEHOLDER_EFIN;
  const year = String(now.getUTCFullYear());
  const julian = getJulianDayUtc(now);

  let seq = (sequenceHint ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 7);

  if (seq.length < 7) {
    const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
    let seed =
      (now.getTime() ^ (now.getUTCMilliseconds() * 2654435761)) >>> 0;
    while (seq.length < 7) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      seq += alphabet[seed % alphabet.length];
    }
  }

  return `${cleanEfin}${year}${julian}${seq}`;
}

/**
 * Sanitizes a legal business name to satisfy IRS MeF BusinessNameLine1Type:
 * Allowed chars: A-Z, a-z, 0-9, #, -, (, ), &, ', single spaces; max 75 chars.
 * Periods and commas (e.g., "Inc.", "LLC,") are stripped per IRS Pub. 4164.
 */
export function sanitizeBusinessNameForMef(
  raw: string,
  notes: MefSanitizationNote[]
): string {
  const trimmed = raw.trim();
  const sanitized = trimmed
    .replace(/[.,]/g, "")
    .replace(/[^A-Za-z0-9#\-()&' ]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 75)
    .trim();

  if (sanitized !== trimmed) {
    notes.push({
      field: "ReturnHeader/Filer/BusinessName/BusinessNameLine1Txt",
      original: trimmed,
      sanitized,
      reason:
        "IRS MeF BusinessNameLine1Type disallows periods, commas, and consecutive spaces.",
    });
  }
  return sanitized;
}

/**
 * Sanitizes US street address to satisfy IRS MeF StreetAddressType:
 * Allowed chars: A-Z, a-z, 0-9, -, /, single spaces; must start with alphanumeric; max 35 chars.
 */
export function sanitizeStreetForMef(
  raw: string,
  xpath: string,
  notes: MefSanitizationNote[]
): string {
  const trimmed = raw.trim();
  const sanitized = trimmed
    .replace(/#/g, " ")
    .replace(/[.,]/g, "")
    .replace(/[^A-Za-z0-9\-/ ]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[^A-Za-z0-9]+/, "")
    .trim()
    .slice(0, 35)
    .trim();

  if (sanitized !== trimmed) {
    notes.push({
      field: xpath,
      original: trimmed,
      sanitized,
      reason:
        "IRS MeF StreetAddressType permits only alphanumeric characters, hyphens, slashes, and single spaces (max 35 chars).",
    });
  }
  return sanitized;
}

/**
 * Sanitizes US city to satisfy IRS MeF CityType:
 * Letters and single spaces only; max 22 chars.
 */
export function sanitizeCityForMef(
  raw: string,
  notes: MefSanitizationNote[]
): string {
  const trimmed = raw.trim();
  const sanitized = trimmed
    .replace(/[.,'-]/g, " ")
    .replace(/[^A-Za-z ]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 22)
    .trim();

  if (sanitized !== trimmed) {
    notes.push({
      field: "ReturnHeader/Filer/USAddress/CityNm",
      original: trimmed,
      sanitized,
      reason:
        "IRS MeF CityType permits only letters and single spaces (max 22 chars).",
    });
  }
  return sanitized;
}

/**
 * Normalizes ZIP code to IRS MeF ZIPCodeType (5 or 9 digits, no hyphen).
 */
export function sanitizeZipForMef(
  raw: string,
  notes: MefSanitizationNote[]
): string {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (digits !== trimmed) {
    notes.push({
      field: "ReturnHeader/Filer/USAddress/ZIPCd",
      original: trimmed,
      sanitized: digits,
      reason:
        "IRS MeF ZIPCodeType requires 5 or 9 digits with no hyphen.",
    });
  }
  return digits;
}

/**
 * Generates an IRS MeF Submission Manifest (manifest.xml) + Form 7004 Return XML
 * (submission.xml) and runs deterministic XSD & cross-file consistency validation.
 */
export function generateForm7004MefXml(
  input: Form7004ValidationInput,
  options: GenerateMefXmlOptions = {}
): GeneratedMef7004Package | GeneratedMef7004Error {
  const preflight = validateForm7004(input);
  if (!preflight.valid) {
    return {
      ok: false,
      errors: preflight.errors,
    };
  }

  const sanitizations: MefSanitizationNote[] = [];
  const efin =
    options.efin && MEF_REGEX.efin.test(options.efin)
      ? options.efin
      : SANDBOX_PLACEHOLDER_EFIN;
  const softwareId =
    options.softwareId && MEF_REGEX.softwareId.test(options.softwareId)
      ? options.softwareId
      : SANDBOX_PLACEHOLDER_SOFTWARE_ID;
  const softwareVersion = (options.softwareVersion ?? "TaxHoss-1.0").slice(0, 20);
  const schemaVersion = options.schemaVersion ?? DEFAULT_MEF_SCHEMA_VERSION;

  const now = options.timestampIso ? new Date(options.timestampIso) : new Date();
  const returnTs = now.toISOString().replace(/\.\d{3}Z$/, "Z");
  const submissionId =
    options.submissionId ??
    generateMefSubmissionId(efin, now, options.sequenceHint);

  const formCode = String(input.form_code).trim() as Form7004Code;
  const taxYear = Number(input.tax_year);
  const isFiscalYear = Boolean(input.is_fiscal_year);
  const periodBegin =
    isFiscalYear && typeof input.tax_year_start === "string"
      ? input.tax_year_start.trim()
      : `${taxYear}-01-01`;
  const periodEnd =
    isFiscalYear && typeof input.tax_year_end === "string"
      ? input.tax_year_end.trim()
      : `${taxYear}-12-31`;

  const einDigits = String(input.ein ?? "").replace(/\D/g, "");
  const nameControl = preflight.derived_name_control;

  const businessName = sanitizeBusinessNameForMef(
    String(input.entity_name ?? ""),
    sanitizations
  );
  const addr = (input.address ?? {}) as Record<string, unknown>;
  const street1 = sanitizeStreetForMef(
    String(addr.street ?? ""),
    "ReturnHeader/Filer/USAddress/AddressLine1Txt",
    sanitizations
  );
  const rawStreet2 = typeof addr.street2 === "string" ? addr.street2.trim() : "";
  const street2 = rawStreet2
    ? sanitizeStreetForMef(
        rawStreet2,
        "ReturnHeader/Filer/USAddress/AddressLine2Txt",
        sanitizations
      )
    : "";
  const city = sanitizeCityForMef(String(addr.city ?? ""), sanitizations);
  const state = String(addr.state ?? "").trim().toUpperCase();
  const zip = sanitizeZipForMef(String(addr.zip ?? ""), sanitizations);

  const tentativeTax = Math.round(
    input.tentative_tax_usd === undefined ? 0 : Number(input.tentative_tax_usd)
  );
  const paymentsAndCredits = Math.round(
    input.payments_and_credits_usd === undefined
      ? 0
      : Number(input.payments_and_credits_usd)
  );
  const balanceDue = Math.max(0, tentativeTax - paymentsAndCredits);

  const manifestXml = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<IRSSubmissionManifest xmlns="${IRS_MEF_NAMESPACE}">`,
    `  <SubmissionId>${escapeXml(submissionId)}</SubmissionId>`,
    `  <EFIN>${escapeXml(efin)}</EFIN>`,
    `  <TaxYr>${taxYear}</TaxYr>`,
    `  <GovernmentCd>IRS</GovernmentCd>`,
    `  <FederalSubmissionTypeCd>7004</FederalSubmissionTypeCd>`,
    `  <TIN>${escapeXml(einDigits)}</TIN>`,
    `  <TaxPeriodBeginDt>${escapeXml(periodBegin)}</TaxPeriodBeginDt>`,
    `  <TaxPeriodEndDt>${escapeXml(periodEnd)}</TaxPeriodEndDt>`,
    `</IRSSubmissionManifest>`,
  ].join("\n");

  const addressLines = [
    `        <AddressLine1Txt>${escapeXml(street1)}</AddressLine1Txt>`,
    ...(street2
      ? [`        <AddressLine2Txt>${escapeXml(street2)}</AddressLine2Txt>`]
      : []),
    `        <CityNm>${escapeXml(city)}</CityNm>`,
    `        <StateAbbreviationCd>${escapeXml(state)}</StateAbbreviationCd>`,
    `        <ZIPCd>${escapeXml(zip)}</ZIPCd>`,
  ];

  // IRS Form 7004 XSD uses <xsd:choice> between CalendarYr OR TaxPeriodBeginDt + TaxPeriodEndDt
  const form7004PeriodLines = isFiscalYear
    ? [
        `      <TaxPeriodBeginDt>${escapeXml(periodBegin)}</TaxPeriodBeginDt>`,
        `      <TaxPeriodEndDt>${escapeXml(periodEnd)}</TaxPeriodEndDt>`,
      ]
    : [`      <CalendarYr>${taxYear}</CalendarYr>`];

  const submissionXml = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<Return xmlns="${IRS_MEF_NAMESPACE}" returnVersion="${escapeXml(schemaVersion)}">`,
    `  <ReturnHeader binaryAttachmentCnt="0">`,
    `    <ReturnTs>${escapeXml(returnTs)}</ReturnTs>`,
    `    <TaxPeriodBeginDt>${escapeXml(periodBegin)}</TaxPeriodBeginDt>`,
    `    <TaxPeriodEndDt>${escapeXml(periodEnd)}</TaxPeriodEndDt>`,
    `    <SoftwareId>${escapeXml(softwareId)}</SoftwareId>`,
    `    <SoftwareVersionNum>${escapeXml(softwareVersion)}</SoftwareVersionNum>`,
    `    <OriginatorGrp>`,
    `      <EFIN>${escapeXml(efin)}</EFIN>`,
    `      <OriginatorTypeCd>OnlineFiler</OriginatorTypeCd>`,
    `    </OriginatorGrp>`,
    `    <ReturnTypeCd>7004</ReturnTypeCd>`,
    `    <TaxYr>${taxYear}</TaxYr>`,
    `    <Filer>`,
    `      <EIN>${escapeXml(einDigits)}</EIN>`,
    `      <BusinessName>`,
    `        <BusinessNameLine1Txt>${escapeXml(businessName)}</BusinessNameLine1Txt>`,
    `      </BusinessName>`,
    `      <BusinessNameControlTxt>${escapeXml(nameControl)}</BusinessNameControlTxt>`,
    `      <USAddress>`,
    ...addressLines,
    `      </USAddress>`,
    `    </Filer>`,
    `  </ReturnHeader>`,
    `  <ReturnData documentCnt="1">`,
    `    <IRS7004 documentId="IRS7004">`,
    `      <ReturnCd>${escapeXml(formCode)}</ReturnCd>`,
    ...form7004PeriodLines,
    `      <TentativeTaxAmt>${tentativeTax}</TentativeTaxAmt>`,
    `      <TotalPaymentsAndCreditsAmt>${paymentsAndCredits}</TotalPaymentsAndCreditsAmt>`,
    `      <BalanceDueAmt>${balanceDue}</BalanceDueAmt>`,
    `    </IRS7004>`,
    `  </ReturnData>`,
    `</Return>`,
  ].join("\n");

  const xsdValidation = validateForm7004MefXml(
    manifestXml,
    submissionXml,
    schemaVersion
  );

  return {
    ok: true,
    mode: "ats_sandbox_xml",
    irs_mef_transmission_active: false,
    submission_id: submissionId,
    schema_version: schemaVersion,
    efin,
    software_id: softwareId,
    form_code: formCode,
    tax_year: taxYear,
    derived_name_control: nameControl,
    manifest_xml: manifestXml,
    submission_xml: submissionXml,
    sanitizations,
    xsd_validation: xsdValidation,
  };
}

function extractTagValue(xml: string, tagName: string): string | null {
  const regex = new RegExp(`<${tagName}(?:\\s[^>]*)?>([^<]*)</${tagName}>`);
  const match = xml.match(regex);
  return match ? unescapeXml(match[1]) : null;
}

function extractSection(xml: string, tagName: string): string | null {
  const regex = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)</${tagName}>`);
  const match = xml.match(regex);
  return match ? match[1] : null;
}

/**
 * Lightweight XML tag-balance & illegal-character checker (no native libxml2 required).
 */
function checkXmlWellFormed(xml: string): string | null {
  if (/[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(xml)) {
    return "XML contains illegal ASCII control characters.";
  }
  const stripped = xml
    .replace(/<\?xml[\s\S]*?\?>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  const tagRegex = /<\/?([A-Za-z_][A-Za-z0-9_.:-]*)[^>]*?(\/?)>/g;
  const stack: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = tagRegex.exec(stripped)) !== null) {
    const full = match[0];
    const name = match[1];
    const selfClosing = match[2] === "/";
    if (selfClosing) continue;
    if (full.startsWith("</")) {
      const top = stack.pop();
      if (top !== name) {
        return `Mismatched closing tag </${name}> (expected </${top ?? "EOF"}>).`;
      }
    } else {
      stack.push(name);
    }
  }
  if (stack.length > 0) {
    return `Unclosed XML element <${stack[stack.length - 1]}>.`;
  }
  // Check for unescaped ampersands outside valid entities
  if (/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9A-Fa-f]+;)/.test(stripped)) {
    return "Unescaped '&' character found in XML text.";
  }
  return null;
}

/**
 * Deterministic IRS MeF Form 7004 XSD + Pub. 4164 cross-file validator.
 * Validates both manifest.xml and submission.xml against official IRS SimpleTypes
 * and Form 7004 structural/business rules.
 */
export function validateForm7004MefXml(
  manifestXml: string,
  submissionXml: string,
  schemaVersion: string = DEFAULT_MEF_SCHEMA_VERSION
): MefXsdValidationResult {
  const errors: MefXsdIssue[] = [];
  const warnings: MefXsdIssue[] = [];
  let checksPassed = 0;

  function check(
    ok: boolean,
    issue: Omit<MefXsdIssue, "severity"> & { severity?: "error" | "warning" }
  ) {
    if (ok) {
      checksPassed++;
    } else if (issue.severity === "warning") {
      warnings.push({ ...issue, severity: "warning" });
    } else {
      errors.push({ ...issue, severity: "error" });
    }
  }

  // 1. Well-formedness & IRS efile namespace
  const mMalformed = checkXmlWellFormed(manifestXml);
  check(mMalformed === null, {
    file: "manifest.xml",
    xpath: "/IRSSubmissionManifest",
    rule: "XML-WELLFORMED",
    message: mMalformed ?? "",
  });
  const sMalformed = checkXmlWellFormed(submissionXml);
  check(sMalformed === null, {
    file: "submission.xml",
    xpath: "/Return",
    rule: "XML-WELLFORMED",
    message: sMalformed ?? "",
  });

  check(manifestXml.includes(`xmlns="${IRS_MEF_NAMESPACE}"`), {
    file: "manifest.xml",
    xpath: "/IRSSubmissionManifest/@xmlns",
    rule: "XSD-NAMESPACE",
    message: `Manifest root element must declare xmlns="${IRS_MEF_NAMESPACE}".`,
  });
  check(submissionXml.includes(`xmlns="${IRS_MEF_NAMESPACE}"`), {
    file: "submission.xml",
    xpath: "/Return/@xmlns",
    rule: "XSD-NAMESPACE",
    message: `Return root element must declare xmlns="${IRS_MEF_NAMESPACE}".`,
  });

  // 2. Manifest fields
  const mSubId = extractTagValue(manifestXml, "SubmissionId") ?? "";
  const mEfin = extractTagValue(manifestXml, "EFIN") ?? "";
  const mTaxYr = extractTagValue(manifestXml, "TaxYr") ?? "";
  const mGov = extractTagValue(manifestXml, "GovernmentCd") ?? "";
  const mType = extractTagValue(manifestXml, "FederalSubmissionTypeCd") ?? "";
  const mTin = extractTagValue(manifestXml, "TIN") ?? "";
  const mBegin = extractTagValue(manifestXml, "TaxPeriodBeginDt") ?? "";
  const mEnd = extractTagValue(manifestXml, "TaxPeriodEndDt") ?? "";

  check(MEF_REGEX.submissionId.test(mSubId), {
    file: "manifest.xml",
    xpath: "/IRSSubmissionManifest/SubmissionId",
    rule: "XSD-SubmissionIdType",
    message:
      "SubmissionId must match 20-character IRS Pub. 4164 format (6-digit EFIN + YYYY + DDD + 7 lowercase alphanumeric).",
  });
  check(MEF_REGEX.efin.test(mEfin), {
    file: "manifest.xml",
    xpath: "/IRSSubmissionManifest/EFIN",
    rule: "XSD-EFINType",
    message: "Manifest EFIN must be exactly 6 digits.",
  });
  check(mSubId.startsWith(mEfin) && mEfin.length === 6, {
    file: "manifest.xml",
    xpath: "/IRSSubmissionManifest/SubmissionId",
    rule: "R0000-003",
    message: "First 6 digits of SubmissionId must match Manifest EFIN.",
  });
  check(MEF_REGEX.taxYr.test(mTaxYr), {
    file: "manifest.xml",
    xpath: "/IRSSubmissionManifest/TaxYr",
    rule: "XSD-YearType",
    message: "Manifest TaxYr must be a 4-digit year.",
  });
  check(mGov === "IRS", {
    file: "manifest.xml",
    xpath: "/IRSSubmissionManifest/GovernmentCd",
    rule: "XSD-GovernmentCd",
    message: "GovernmentCd must be 'IRS'.",
  });
  check(mType === "7004", {
    file: "manifest.xml",
    xpath: "/IRSSubmissionManifest/FederalSubmissionTypeCd",
    rule: "XSD-FederalSubmissionTypeCd",
    message: "FederalSubmissionTypeCd must be '7004'.",
  });
  check(MEF_REGEX.ein.test(mTin), {
    file: "manifest.xml",
    xpath: "/IRSSubmissionManifest/TIN",
    rule: "XSD-EINType",
    message: "Manifest TIN must be a 9-digit EIN with no hyphen.",
  });
  check(MEF_REGEX.isoDate.test(mBegin) && MEF_REGEX.isoDate.test(mEnd), {
    file: "manifest.xml",
    xpath: "/IRSSubmissionManifest/TaxPeriodBeginDt",
    rule: "XSD-DateType",
    message: "Manifest tax period dates must use YYYY-MM-DD format.",
  });

  if (mEfin === SANDBOX_PLACEHOLDER_EFIN) {
    warnings.push({
      file: "manifest.xml",
      xpath: "/IRSSubmissionManifest/EFIN",
      rule: "PRE-CERT-EFIN",
      severity: "warning",
      message:
        "Using sandbox placeholder EFIN '000000'. Replace with your IRS-issued 6-digit EFIN before ATS / Production transmission.",
    });
  }

  // 3. ReturnHeader checks
  const headerXml = extractSection(submissionXml, "ReturnHeader") ?? "";
  const dataXml = extractSection(submissionXml, "ReturnData") ?? "";
  const irs7004Xml = extractSection(dataXml, "IRS7004") ?? "";

  check(headerXml.length > 0, {
    file: "submission.xml",
    xpath: "/Return/ReturnHeader",
    rule: "XSD-ReturnHeader",
    message: "Missing required ReturnHeader element.",
  });
  check(irs7004Xml.length > 0, {
    file: "submission.xml",
    xpath: "/Return/ReturnData/IRS7004",
    rule: "XSD-IRS7004",
    message: "Missing required ReturnData/IRS7004 element.",
  });

  const hTs = extractTagValue(headerXml, "ReturnTs") ?? "";
  const hBegin = extractTagValue(headerXml, "TaxPeriodBeginDt") ?? "";
  const hEnd = extractTagValue(headerXml, "TaxPeriodEndDt") ?? "";
  const hSoftId = extractTagValue(headerXml, "SoftwareId") ?? "";
  const hEfin = extractTagValue(headerXml, "EFIN") ?? "";
  const hRetType = extractTagValue(headerXml, "ReturnTypeCd") ?? "";
  const hTaxYr = extractTagValue(headerXml, "TaxYr") ?? "";
  const hEin = extractTagValue(headerXml, "EIN") ?? "";
  const hBizName = extractTagValue(headerXml, "BusinessNameLine1Txt") ?? "";
  const hNameCtrl = extractTagValue(headerXml, "BusinessNameControlTxt") ?? "";
  const hStreet1 = extractTagValue(headerXml, "AddressLine1Txt") ?? "";
  const hStreet2 = extractTagValue(headerXml, "AddressLine2Txt");
  const hCity = extractTagValue(headerXml, "CityNm") ?? "";
  const hState = extractTagValue(headerXml, "StateAbbreviationCd") ?? "";
  const hZip = extractTagValue(headerXml, "ZIPCd") ?? "";

  check(MEF_REGEX.isoTimestamp.test(hTs), {
    file: "submission.xml",
    xpath: "/Return/ReturnHeader/ReturnTs",
    rule: "XSD-TimestampType",
    message: "ReturnTs must be an ISO-8601 UTC timestamp (YYYY-MM-DDTHH:MM:SSZ).",
  });
  check(MEF_REGEX.softwareId.test(hSoftId), {
    file: "submission.xml",
    xpath: "/Return/ReturnHeader/SoftwareId",
    rule: "XSD-SoftwareIdType",
    message: "SoftwareId must be an 8-digit IRS-assigned identifier.",
  });
  if (hSoftId === SANDBOX_PLACEHOLDER_SOFTWARE_ID) {
    warnings.push({
      file: "submission.xml",
      xpath: "/Return/ReturnHeader/SoftwareId",
      rule: "PRE-CERT-SOFTWARE-ID",
      severity: "warning",
      message:
        "Using sandbox placeholder SoftwareId '00000000'. Replace with your IRS-assigned 8-digit Software ID for ATS certification.",
    });
  }
  check(hRetType === "7004", {
    file: "submission.xml",
    xpath: "/Return/ReturnHeader/ReturnTypeCd",
    rule: "XSD-ReturnTypeCd",
    message: "ReturnHeader/ReturnTypeCd must be '7004'.",
  });
  check(MEF_REGEX.ein.test(hEin), {
    file: "submission.xml",
    xpath: "/Return/ReturnHeader/Filer/EIN",
    rule: "XSD-EINType",
    message: "Filer/EIN must be exactly 9 digits with no hyphen.",
  });
  check(
    hBizName.length >= 1 &&
      hBizName.length <= 75 &&
      MEF_REGEX.businessNameLine1.test(hBizName),
    {
      file: "submission.xml",
      xpath: "/Return/ReturnHeader/Filer/BusinessName/BusinessNameLine1Txt",
      rule: "XSD-BusinessNameLine1Type",
      message:
        "BusinessNameLine1Txt violates IRS MeF pattern or 75-char limit (no periods, commas, or double spaces).",
    }
  );
  check(MEF_REGEX.businessNameControl.test(hNameCtrl), {
    file: "submission.xml",
    xpath: "/Return/ReturnHeader/Filer/BusinessNameControlTxt",
    rule: "XSD-BusinessNameControlType",
    message:
      "BusinessNameControlTxt must be 1–4 uppercase characters matching ^[A-Z0-9&-]{1,4}$.",
  });
  check(
    hStreet1.length >= 1 &&
      hStreet1.length <= 35 &&
      MEF_REGEX.streetAddress.test(hStreet1),
    {
      file: "submission.xml",
      xpath: "/Return/ReturnHeader/Filer/USAddress/AddressLine1Txt",
      rule: "XSD-StreetAddressType",
      message:
        "AddressLine1Txt violates IRS MeF StreetAddressType (1–35 chars, alphanumeric/hyphen/slash/single space).",
    }
  );
  if (hStreet2 !== null) {
    check(
      hStreet2.length >= 1 &&
        hStreet2.length <= 35 &&
        MEF_REGEX.streetAddress.test(hStreet2),
      {
        file: "submission.xml",
        xpath: "/Return/ReturnHeader/Filer/USAddress/AddressLine2Txt",
        rule: "XSD-StreetAddressType",
        message: "AddressLine2Txt violates IRS MeF StreetAddressType (1–35 chars).",
      }
    );
  }
  check(hCity.length >= 1 && hCity.length <= 22 && MEF_REGEX.city.test(hCity), {
    file: "submission.xml",
    xpath: "/Return/ReturnHeader/Filer/USAddress/CityNm",
    rule: "XSD-CityType",
    message: "CityNm violates IRS MeF CityType (1–22 letters and single spaces).",
  });
  check(MEF_REGEX.state.test(hState) && VALID_MEF_STATES.has(hState), {
    file: "submission.xml",
    xpath: "/Return/ReturnHeader/Filer/USAddress/StateAbbreviationCd",
    rule: "XSD-StateType",
    message: `StateAbbreviationCd '${hState}' is not a valid 2-letter IRS US state/territory code.`,
  });
  check(MEF_REGEX.zipCode.test(hZip), {
    file: "submission.xml",
    xpath: "/Return/ReturnHeader/Filer/USAddress/ZIPCd",
    rule: "XSD-ZIPCodeType",
    message: "ZIPCd must be 5 or 9 digits with no hyphen.",
  });

  // 4. IRS7004 body checks
  const fReturnCd = extractTagValue(irs7004Xml, "ReturnCd") ?? "";
  const fCalYr = extractTagValue(irs7004Xml, "CalendarYr");
  const fBegin = extractTagValue(irs7004Xml, "TaxPeriodBeginDt");
  const fEnd = extractTagValue(irs7004Xml, "TaxPeriodEndDt");
  const fTent = extractTagValue(irs7004Xml, "TentativeTaxAmt") ?? "";
  const fPay = extractTagValue(irs7004Xml, "TotalPaymentsAndCreditsAmt") ?? "";
  const fBal = extractTagValue(irs7004Xml, "BalanceDueAmt") ?? "";

  check(MEF_REGEX.returnCd.test(fReturnCd), {
    file: "submission.xml",
    xpath: "/Return/ReturnData/IRS7004/ReturnCd",
    rule: "F7004-001",
    message: "IRS7004/ReturnCd must be '09' (1065), '25' (1120-S), or '12' (1120).",
  });

  const hasCalendar = fCalYr !== null;
  const hasFiscal = fBegin !== null || fEnd !== null;
  check(
    (hasCalendar && !hasFiscal && MEF_REGEX.taxYr.test(fCalYr!)) ||
      (!hasCalendar &&
        fBegin !== null &&
        fEnd !== null &&
        MEF_REGEX.isoDate.test(fBegin) &&
        MEF_REGEX.isoDate.test(fEnd) &&
        fBegin < fEnd),
    {
      file: "submission.xml",
      xpath: "/Return/ReturnData/IRS7004",
      rule: "F7004-904",
      message:
        "IRS7004 must specify EITHER CalendarYr OR both TaxPeriodBeginDt & TaxPeriodEndDt (mutually exclusive XSD choice).",
    }
  );

  check(
    MEF_REGEX.wholeDollar.test(fTent) &&
      MEF_REGEX.wholeDollar.test(fPay) &&
      MEF_REGEX.wholeDollar.test(fBal),
    {
      file: "submission.xml",
      xpath: "/Return/ReturnData/IRS7004/BalanceDueAmt",
      rule: "XSD-USAmountNNType",
      message: "IRS7004 tax amounts must be non-negative whole-dollar integers.",
    }
  );

  if (
    MEF_REGEX.wholeDollar.test(fTent) &&
    MEF_REGEX.wholeDollar.test(fPay) &&
    MEF_REGEX.wholeDollar.test(fBal)
  ) {
    const expectedBal = Math.max(0, Number(fTent) - Number(fPay));
    check(Number(fBal) === expectedBal, {
      file: "submission.xml",
      xpath: "/Return/ReturnData/IRS7004/BalanceDueAmt",
      rule: "F7004-LINE8-MATH",
      message: `BalanceDueAmt (${fBal}) must equal max(0, TentativeTaxAmt - TotalPaymentsAndCreditsAmt) = ${expectedBal}.`,
    });
  }

  // 5. Cross-file consistency checks (Pub. 4164 manifest <-> ReturnHeader)
  check(mTin === hEin, {
    file: "cross_file",
    xpath: "manifest/TIN == ReturnHeader/Filer/EIN",
    rule: "R0000-019",
    message: `Manifest TIN (${mTin}) does not match ReturnHeader EIN (${hEin}).`,
  });
  check(mEfin === hEfin, {
    file: "cross_file",
    xpath: "manifest/EFIN == ReturnHeader/OriginatorGrp/EFIN",
    rule: "R0000-004-01",
    message: `Manifest EFIN (${mEfin}) does not match OriginatorGrp EFIN (${hEfin}).`,
  });
  check(mTaxYr === hTaxYr, {
    file: "cross_file",
    xpath: "manifest/TaxYr == ReturnHeader/TaxYr",
    rule: "R0000-020",
    message: `Manifest TaxYr (${mTaxYr}) does not match ReturnHeader TaxYr (${hTaxYr}).`,
  });
  check(mBegin === hBegin && mEnd === hEnd, {
    file: "cross_file",
    xpath: "manifest/TaxPeriod == ReturnHeader/TaxPeriod",
    rule: "R0000-021",
    message:
      "Manifest TaxPeriodBeginDt / TaxPeriodEndDt must match ReturnHeader exactly.",
  });

  return {
    valid: errors.length === 0,
    schema_version: schemaVersion,
    checks_passed: checksPassed,
    errors,
    warnings,
  };
}

export interface ParsedMefAck {
  submission_id: string | null;
  status: "irs_accepted" | "irs_rejected" | "unknown";
  acceptance_status_txt: string | null;
  timestamp: string | null;
  efin: string | null;
  errors: Array<{
    rule_number: string;
    severity: string;
    message: string;
    remediation: string;
  }>;
}

/**
 * Parses an IRS MeF Acknowledgement XML (<Acknowledgement>) returned by GetAck
 * into TaxHoss's structured status + plain-English remediation hints.
 */
export function parseMefAcknowledgementXml(ackXml: string): ParsedMefAck {
  const subId = extractTagValue(ackXml, "SubmissionId");
  const statusTxt = extractTagValue(ackXml, "AcceptanceStatusTxt");
  const ts =
    extractTagValue(ackXml, "StatusDt") ??
    extractTagValue(ackXml, "Timestamp");
  const efin = extractTagValue(ackXml, "EFIN");

  const errors: ParsedMefAck["errors"] = [];
  const errRegex = /<ValidationErrorGrp>([\s\S]*?)<\/ValidationErrorGrp>/g;
  let match: RegExpExecArray | null;
  while ((match = errRegex.exec(ackXml)) !== null) {
    const block = match[1];
    const rule = extractTagValue(block, "RuleNum") ?? "UNKNOWN";
    const severity = extractTagValue(block, "SeverityCd") ?? "Reject";
    const msg =
      extractTagValue(block, "ErrorMessageTxt") ??
      "IRS MeF validation rule rejected this submission.";
    const known = explainRejectCode(rule);
    errors.push({
      rule_number: rule,
      severity,
      message: msg,
      remediation:
        known?.remediation ??
        "Review the IRS MeF Business Rule number in IRS Pub. 4163, correct the affected Form 7004 field, re-validate, and retransmit.",
    });
  }

  const normalizedStatus = (statusTxt ?? "").trim().toLowerCase();
  const status: ParsedMefAck["status"] =
    normalizedStatus === "accepted" || normalizedStatus === "a"
      ? "irs_accepted"
      : normalizedStatus === "rejected" || normalizedStatus === "r"
        ? "irs_rejected"
        : "unknown";

  return {
    submission_id: subId,
    status,
    acceptance_status_txt: statusTxt,
    timestamp: ts,
    efin,
    errors,
  };
}

/**
 * Standard IRS Form 7004 Assurance Testing System (ATS) test scenarios covering
 * all V1 entity codes (09, 25, 12) plus fiscal-year & special-character sanitization.
 */
export const MEF_7004_ATS_SCENARIOS: Array<{
  id: string;
  title: string;
  description: string;
  input: Form7004ValidationInput;
}> = [
  {
    id: "ATS-7004-01",
    title: "Calendar-Year Partnership / Multi-Member LLC (Form 1065, Code 09)",
    description:
      "Standard calendar-year Form 1065 extension with leading 'The' Name Control derivation ('BLUE').",
    input: {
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
      tentative_tax_usd: 0,
      payments_and_credits_usd: 0,
    },
  },
  {
    id: "ATS-7004-02",
    title: "Calendar-Year S-Corporation (Form 1120-S, Code 25) + Punctuation Sanitization",
    description:
      "Verifies stripping of periods in 'Inc.' and ZIP+4 hyphen removal per IRS MeF XSD SimpleTypes.",
    input: {
      entity_name: "Northfield Studio Inc.",
      ein: "92-4410286",
      form_code: "25",
      tax_year: 2026,
      address: {
        street: "1200 Market St. Suite #400",
        city: "Philadelphia",
        state: "PA",
        zip: "19107-3312",
      },
      tentative_tax_usd: 0,
      payments_and_credits_usd: 0,
    },
  },
  {
    id: "ATS-7004-03",
    title: "Calendar-Year C-Corporation (Form 1120, Code 12) + Ampersand Escaping",
    description:
      "Verifies XML entity escaping (& -> &amp;) in BusinessNameLine1Txt and Name Control ('A&BR').",
    input: {
      entity_name: "A & B Robotics Corp",
      ein: "88-1035572",
      form_code: "12",
      tax_year: 2026,
      address: {
        street: "251 Little Falls Dr",
        city: "Wilmington",
        state: "DE",
        zip: "19808",
      },
      tentative_tax_usd: 0,
      payments_and_credits_usd: 0,
    },
  },
  {
    id: "ATS-7004-04",
    title: "Fiscal-Year Partnership (Form 1065, Code 09)",
    description:
      "Verifies IRS7004 XSD choice emitting TaxPeriodBeginDt + TaxPeriodEndDt instead of CalendarYr.",
    input: {
      entity_name: "Harborview Ventures LP",
      ein: "47-8192043",
      form_code: "09",
      tax_year: 2026,
      is_fiscal_year: true,
      tax_year_start: "2025-07-01",
      tax_year_end: "2026-06-30",
      address: {
        street: "100 Federal St",
        street2: "Floor 18",
        city: "Boston",
        state: "MA",
        zip: "02110",
      },
      tentative_tax_usd: 0,
      payments_and_credits_usd: 0,
    },
  },
];
