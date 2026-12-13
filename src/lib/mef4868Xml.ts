import {
  Form4868ValidationInput,
  validateForm4868,
  validateHostedSsnOrItin,
} from "@/lib/form4868";
import {
  DEFAULT_MEF_SCHEMA_VERSION,
  IRS_MEF_NAMESPACE,
  MefSanitizationNote,
  MefXsdIssue,
  MefXsdValidationResult,
  SANDBOX_PLACEHOLDER_EFIN,
  SANDBOX_PLACEHOLDER_SOFTWARE_ID,
  escapeXml,
  generateMefSubmissionId,
  sanitizeCityForMef,
  sanitizeStreetForMef,
  sanitizeZipForMef,
  unescapeXml,
} from "@/lib/mef7004Xml";

export interface GenerateMef4868XmlOptions {
  /** 9-digit Primary SSN/ITIN (collected strictly on hosted TLS page or synthetic ATS test SSN). */
  primarySsn: string;
  /** 9-digit Spouse SSN/ITIN when filing_status === "married_filing_jointly". */
  spouseSsn?: string;
  efin?: string;
  softwareId?: string;
  softwareVersion?: string;
  schemaVersion?: string;
  submissionId?: string;
  timestampIso?: string;
  sequenceHint?: string;
}

export interface GeneratedMef4868Package {
  ok: true;
  mode: "ats_sandbox_xml";
  irs_mef_transmission_active: false;
  submission_id: string;
  schema_version: string;
  efin: string;
  software_id: string;
  tax_year: number;
  derived_name_control: string;
  spouse_name_control: string | null;
  manifest_xml: string;
  submission_xml: string;
  sanitizations: MefSanitizationNote[];
  xsd_validation: MefXsdValidationResult;
}

export interface GeneratedMef4868Error {
  ok: false;
  errors: Array<{ field: string; code: string; message: string }>;
}

const MEF_4868_REGEX = {
  submissionId: /^\d{13}[a-z0-9]{7}$/,
  efin: /^\d{6}$/,
  softwareId: /^\d{8}$/,
  ssn: /^\d{9}$/,
  taxYr: /^\d{4}$/,
  isoDate: /^\d{4}-\d{2}-\d{2}$/,
  isoTimestamp: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/,
  personNameLine: /^([A-Za-z\-] ?)*[A-Za-z\-]$/,
  personNameControl: /^[A-Z-]{1,4}$/,
  streetAddress: /^[A-Za-z0-9]( ?[A-Za-z0-9\-/])*$/,
  city: /^([A-Za-z] ?)*[A-Za-z]$/,
  state: /^[A-Z]{2}$/,
  zipCode: /^\d{5}(\d{4})?$/,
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

/**
 * Sanitizes an individual taxpayer name line to satisfy IRS MeF PersonNameType / NameLine1Type:
 * Letters, hyphens, and single spaces only; max 35 chars.
 */
export function sanitizePersonNameForMef(
  raw: string,
  notes: MefSanitizationNote[]
): string {
  const trimmed = raw.trim();
  const sanitized = trimmed
    .replace(/[.,']/g, "")
    .replace(/[^A-Za-z\- ]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase()
    .slice(0, 35)
    .trim();

  if (sanitized !== trimmed.toUpperCase()) {
    notes.push({
      field: "ReturnHeader/Filer/NameLine1Txt",
      original: trimmed,
      sanitized,
      reason:
        "IRS MeF Individual NameLine1Txt permits uppercase letters, hyphens, and single spaces (max 35 chars).",
    });
  }
  return sanitized;
}

function extractTagValue(xml: string, tagName: string): string | null {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([^<]*)</${tagName}>`);
  const match = xml.match(re);
  return match ? unescapeXml(match[1].trim()) : null;
}

function extractSection(xml: string, tagName: string): string | null {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)</${tagName}>`);
  const match = xml.match(re);
  return match ? match[1] : null;
}

/**
 * Generates an IRS Pub. 4164 / MeF 1040 (`IRS4868`) compliant `manifest.xml` and `submission.xml`
 * pair and runs deterministic XSD + cross-file business rule validation.
 */
export function generateForm4868MefXml(
  input: Form4868ValidationInput,
  options: GenerateMef4868XmlOptions
): GeneratedMef4868Package | GeneratedMef4868Error {
  // Strip any accidental SSN keys before running stateless validator (SSNs come strictly via options)
  const cleanInput: Form4868ValidationInput = {
    ...input,
    ssn: undefined,
    spouse_ssn: undefined,
    itin: undefined,
  };
  const preflight = validateForm4868(cleanInput);
  const errors = [...preflight.errors];

  const primarySsnCheck = validateHostedSsnOrItin(options.primarySsn);
  if (!primarySsnCheck.valid) {
    errors.push({
      field: "primarySsn",
      code: "INVALID_PRIMARY_SSN",
      message: primarySsnCheck.message || "Primary SSN/ITIN must be 9 valid digits.",
    });
  }

  const isMfj = input.filing_status === "married_filing_jointly";
  let spouseSsnDigits: string | null = null;
  if (isMfj) {
    const spCheck = validateHostedSsnOrItin(options.spouseSsn ?? "");
    if (!spCheck.valid) {
      errors.push({
        field: "spouseSsn",
        code: "INVALID_SPOUSE_SSN",
        message:
          spCheck.message ||
          "Spouse SSN/ITIN is required for Married Filing Jointly Form 4868.",
      });
    } else {
      spouseSsnDigits = spCheck.formatted.replace(/\D/g, "");
    }
  }

  if (!preflight.valid || errors.length > 0) {
    return { ok: false, errors };
  }

  const efin =
    options.efin && /^\d{6}$/.test(options.efin)
      ? options.efin
      : SANDBOX_PLACEHOLDER_EFIN;
  const softwareId =
    options.softwareId && /^\d{8}$/.test(options.softwareId)
      ? options.softwareId
      : SANDBOX_PLACEHOLDER_SOFTWARE_ID;
  const softwareVersion = (options.softwareVersion ?? "TaxHoss-1.0").slice(0, 20);
  const taxYear = Number(input.tax_year);
  const schemaVersion = options.schemaVersion ?? `${taxYear}v1.0`;
  const now = options.timestampIso ? new Date(options.timestampIso) : new Date();
  const timestampIso = now.toISOString().replace(/\.\d{3}Z$/, "Z");

  const submissionId =
    options.submissionId && MEF_4868_REGEX.submissionId.test(options.submissionId)
      ? options.submissionId
      : generateMefSubmissionId(efin, now, options.sequenceHint);

  const sanitizations: MefSanitizationNote[] = [];
  const primaryFullName = [
    String(input.first_name ?? "").trim(),
    typeof input.middle_initial === "string" ? input.middle_initial.trim() : "",
    String(input.last_name ?? "").trim(),
  ]
    .filter(Boolean)
    .join(" ");
  const sanitizedPrimaryName = sanitizePersonNameForMef(
    primaryFullName,
    sanitizations
  );

  const addr = (input.address ?? {}) as Record<string, unknown>;
  const street1 = sanitizeStreetForMef(
    String(addr.street ?? ""),
    "ReturnHeader/Filer/USAddress/AddressLine1Txt",
    sanitizations
  );
  const street2Raw =
    typeof addr.street2 === "string" ? addr.street2.trim() : "";
  const street2 = street2Raw
    ? sanitizeStreetForMef(
        street2Raw,
        "ReturnHeader/Filer/USAddress/AddressLine2Txt",
        sanitizations
      )
    : "";
  const city = sanitizeCityForMef(String(addr.city ?? ""), sanitizations);
  const state = String(addr.state ?? "").trim().toUpperCase();
  const zip = sanitizeZipForMef(String(addr.zip ?? ""), sanitizations);

  const primaryTin = primarySsnCheck.formatted.replace(/\D/g, "");
  const taxPeriodBegin = `${taxYear}-01-01`;
  const taxPeriodEnd = `${taxYear}-12-31`;

  const estTax = Math.max(0, Math.round(preflight.estimated_total_tax_usd));
  const totalPayments = Math.max(0, Math.round(preflight.total_payments_usd));
  const balanceDue = Math.max(0, Math.round(preflight.balance_due_usd));
  const amountPaying = Math.max(0, Math.round(preflight.amount_paying_usd));

  const manifestXml = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<IRSSubmissionManifest xmlns="${IRS_MEF_NAMESPACE}">`,
    `  <SubmissionId>${escapeXml(submissionId)}</SubmissionId>`,
    `  <EFIN>${escapeXml(efin)}</EFIN>`,
    `  <TaxYr>${taxYear}</TaxYr>`,
    `  <GovernmentCd>IRS</GovernmentCd>`,
    `  <FederalSubmissionTypeCd>4868</FederalSubmissionTypeCd>`,
    `  <TaxPeriodBeginDt>${taxPeriodBegin}</TaxPeriodBeginDt>`,
    `  <TaxPeriodEndDt>${taxPeriodEnd}</TaxPeriodEndDt>`,
    `  <TIN>${primaryTin}</TIN>`,
    `</IRSSubmissionManifest>`,
  ].join("\n");

  const spouseLines: string[] = [];
  if (isMfj && spouseSsnDigits) {
    spouseLines.push(`      <SpouseSSN>${spouseSsnDigits}</SpouseSSN>`);
  }
  if (isMfj && preflight.spouse_name_control) {
    spouseLines.push(
      `      <SpouseNameControlTxt>${escapeXml(preflight.spouse_name_control)}</SpouseNameControlTxt>`
    );
  }

  const addressLines = [
    `        <AddressLine1Txt>${escapeXml(street1)}</AddressLine1Txt>`,
    ...(street2
      ? [`        <AddressLine2Txt>${escapeXml(street2)}</AddressLine2Txt>`]
      : []),
    `        <CityNm>${escapeXml(city)}</CityNm>`,
    `        <StateAbbreviationCd>${escapeXml(state)}</StateAbbreviationCd>`,
    `        <ZIPCd>${escapeXml(zip)}</ZIPCd>`,
  ];

  const irs4868Lines = [
    `      <TotalTaxLiabilityAmt>${estTax}</TotalTaxLiabilityAmt>`,
    `      <TotalPaymentsAmt>${totalPayments}</TotalPaymentsAmt>`,
    `      <BalanceDueAmt>${balanceDue}</BalanceDueAmt>`,
    `      <TaxpayerPaymentAmt>${amountPaying}</TaxpayerPaymentAmt>`,
    ...(input.is_out_of_country
      ? [`      <OutOfCountryInd>X</OutOfCountryInd>`]
      : []),
    ...(input.is_form_1040nr_no_wages
      ? [`      <Form1040NRNoWagesInd>X</Form1040NRNoWagesInd>`]
      : []),
  ];

  const submissionXml = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<Return xmlns="${IRS_MEF_NAMESPACE}" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" returnVersion="${escapeXml(schemaVersion)}">`,
    `  <ReturnHeader binaryAttachmentCnt="0">`,
    `    <ReturnTs>${escapeXml(timestampIso)}</ReturnTs>`,
    `    <TaxYr>${taxYear}</TaxYr>`,
    `    <TaxPeriodBeginDt>${taxPeriodBegin}</TaxPeriodBeginDt>`,
    `    <TaxPeriodEndDt>${taxPeriodEnd}</TaxPeriodEndDt>`,
    `    <SoftwareId>${escapeXml(softwareId)}</SoftwareId>`,
    `    <SoftwareVersionNum>${escapeXml(softwareVersion)}</SoftwareVersionNum>`,
    `    <OriginatorGrp>`,
    `      <EFIN>${escapeXml(efin)}</EFIN>`,
    `      <OriginatorTypeCd>OnlineFiler</OriginatorTypeCd>`,
    `    </OriginatorGrp>`,
    `    <ReturnTypeCd>4868</ReturnTypeCd>`,
    `    <Filer>`,
    `      <PrimarySSN>${primaryTin}</PrimarySSN>`,
    ...spouseLines.filter((l) => l.includes("SpouseSSN")),
    `      <NameLine1Txt>${escapeXml(sanitizedPrimaryName)}</NameLine1Txt>`,
    `      <PrimaryNameControlTxt>${escapeXml(preflight.derived_name_control)}</PrimaryNameControlTxt>`,
    ...spouseLines.filter((l) => l.includes("SpouseNameControlTxt")),
    `      <USAddress>`,
    ...addressLines,
    `      </USAddress>`,
    `    </Filer>`,
    `  </ReturnHeader>`,
    `  <ReturnData documentCnt="1">`,
    `    <IRS4868 documentId="IRS4868">`,
    ...irs4868Lines,
    `    </IRS4868>`,
    `  </ReturnData>`,
    `</Return>`,
  ].join("\n");

  const xsdValidation = validateForm4868MefXml(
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
    tax_year: taxYear,
    derived_name_control: preflight.derived_name_control,
    spouse_name_control: preflight.spouse_name_control,
    manifest_xml: manifestXml,
    submission_xml: submissionXml,
    sanitizations,
    xsd_validation: xsdValidation,
  };
}

/**
 * Rebuilds a matching `manifest.xml` for an already-generated encrypted Form 4868
 * `submission.xml` using the final transmission `SubmissionId` and `EFIN`.
 */
export function buildManifestForForm4868SubmissionXml(
  submissionXml: string,
  submissionId: string,
  efin: string
): string | null {
  const headerXml = extractSection(submissionXml, "ReturnHeader");
  if (!headerXml) return null;
  const taxYr = extractTagValue(headerXml, "TaxYr");
  const begin = extractTagValue(headerXml, "TaxPeriodBeginDt");
  const end = extractTagValue(headerXml, "TaxPeriodEndDt");
  const primarySsn = extractTagValue(headerXml, "PrimarySSN");
  if (!taxYr || !begin || !end || !primarySsn) return null;

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<IRSSubmissionManifest xmlns="${IRS_MEF_NAMESPACE}">`,
    `  <SubmissionId>${escapeXml(submissionId)}</SubmissionId>`,
    `  <EFIN>${escapeXml(efin)}</EFIN>`,
    `  <TaxYr>${escapeXml(taxYr)}</TaxYr>`,
    `  <GovernmentCd>IRS</GovernmentCd>`,
    `  <FederalSubmissionTypeCd>4868</FederalSubmissionTypeCd>`,
    `  <TaxPeriodBeginDt>${escapeXml(begin)}</TaxPeriodBeginDt>`,
    `  <TaxPeriodEndDt>${escapeXml(end)}</TaxPeriodEndDt>`,
    `  <TIN>${escapeXml(primarySsn)}</TIN>`,
    `</IRSSubmissionManifest>`,
  ].join("\n");
}

/**
 * Replaces raw PrimarySSN / SpouseSSN values with masked forms for safe client previews.
 */
export function maskSsnsInForm4868Xml(xml: string): string {
  return xml
    .replace(
      /<PrimarySSN>(\d{5})(\d{4})<\/PrimarySSN>/g,
      "<PrimarySSN>***-**-$2</PrimarySSN>"
    )
    .replace(
      /<SpouseSSN>(\d{5})(\d{4})<\/SpouseSSN>/g,
      "<SpouseSSN>***-**-$2</SpouseSSN>"
    )
    .replace(/<TIN>(\d{5})(\d{4})<\/TIN>/g, "<TIN>***-**-$2</TIN>");
}

/**
 * Validates IRS Form 4868 MeF `manifest.xml` and `submission.xml` against
 * IRS Pub. 4164 SimpleTypes and cross-file MeF Business Rules.
 */
export function validateForm4868MefXml(
  manifestXml: string,
  submissionXml: string,
  schemaVersion: string = DEFAULT_MEF_SCHEMA_VERSION
): MefXsdValidationResult {
  const errors: MefXsdIssue[] = [];
  const warnings: MefXsdIssue[] = [];
  let checksPassed = 0;

  function check(
    cond: boolean,
    issue: Omit<MefXsdIssue, "severity">
  ) {
    if (cond) {
      checksPassed++;
    } else {
      errors.push({ ...issue, severity: "error" });
    }
  }

  // 1. Namespaces
  check(manifestXml.includes(`xmlns="${IRS_MEF_NAMESPACE}"`), {
    file: "manifest.xml",
    xpath: "/IRSSubmissionManifest/@xmlns",
    rule: "XSD-NAMESPACE",
    message: `Manifest must declare xmlns="${IRS_MEF_NAMESPACE}".`,
  });
  check(submissionXml.includes(`xmlns="${IRS_MEF_NAMESPACE}"`), {
    file: "submission.xml",
    xpath: "/Return/@xmlns",
    rule: "XSD-NAMESPACE",
    message: `Return root must declare xmlns="${IRS_MEF_NAMESPACE}".`,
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

  check(MEF_4868_REGEX.submissionId.test(mSubId), {
    file: "manifest.xml",
    xpath: "/IRSSubmissionManifest/SubmissionId",
    rule: "XSD-SubmissionIdType",
    message: "SubmissionId must match 20-char IRS Pub. 4164 format.",
  });
  check(MEF_4868_REGEX.efin.test(mEfin), {
    file: "manifest.xml",
    xpath: "/IRSSubmissionManifest/EFIN",
    rule: "XSD-EFINType",
    message: "Manifest EFIN must be 6 digits.",
  });
  check(mSubId.startsWith(mEfin) && mEfin.length === 6, {
    file: "manifest.xml",
    xpath: "/IRSSubmissionManifest/SubmissionId",
    rule: "R0000-003",
    message: "First 6 digits of SubmissionId must match Manifest EFIN.",
  });
  check(MEF_4868_REGEX.taxYr.test(mTaxYr), {
    file: "manifest.xml",
    xpath: "/IRSSubmissionManifest/TaxYr",
    rule: "XSD-YearType",
    message: "Manifest TaxYr must be 4 digits.",
  });
  check(mGov === "IRS", {
    file: "manifest.xml",
    xpath: "/IRSSubmissionManifest/GovernmentCd",
    rule: "XSD-GovernmentCd",
    message: "GovernmentCd must be 'IRS'.",
  });
  check(mType === "4868", {
    file: "manifest.xml",
    xpath: "/IRSSubmissionManifest/FederalSubmissionTypeCd",
    rule: "XSD-FederalSubmissionTypeCd",
    message: "FederalSubmissionTypeCd must be '4868'.",
  });
  check(MEF_4868_REGEX.ssn.test(mTin), {
    file: "manifest.xml",
    xpath: "/IRSSubmissionManifest/TIN",
    rule: "XSD-SSNType",
    message: "Manifest TIN must be a 9-digit SSN/ITIN without hyphens.",
  });
  check(MEF_4868_REGEX.isoDate.test(mBegin) && MEF_4868_REGEX.isoDate.test(mEnd), {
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
        "Using sandbox placeholder EFIN '000000'. Replace with IRS-issued EFIN before ATS/Production.",
    });
  }

  // 3. ReturnHeader checks
  const headerXml = extractSection(submissionXml, "ReturnHeader") ?? "";
  const hTs = extractTagValue(headerXml, "ReturnTs") ?? "";
  const hTaxYr = extractTagValue(headerXml, "TaxYr") ?? "";
  const hBegin = extractTagValue(headerXml, "TaxPeriodBeginDt") ?? "";
  const hEnd = extractTagValue(headerXml, "TaxPeriodEndDt") ?? "";
  const hSoftId = extractTagValue(headerXml, "SoftwareId") ?? "";
  const hEfin = extractTagValue(headerXml, "EFIN") ?? "";
  const hRetType = extractTagValue(headerXml, "ReturnTypeCd") ?? "";
  const hPrimarySsn = extractTagValue(headerXml, "PrimarySSN") ?? "";
  const hSpouseSsn = extractTagValue(headerXml, "SpouseSSN");
  const hName = extractTagValue(headerXml, "NameLine1Txt") ?? "";
  const hCtrl = extractTagValue(headerXml, "PrimaryNameControlTxt") ?? "";
  const hSpouseCtrl = extractTagValue(headerXml, "SpouseNameControlTxt");
  const hStreet = extractTagValue(headerXml, "AddressLine1Txt") ?? "";
  const hCity = extractTagValue(headerXml, "CityNm") ?? "";
  const hState = extractTagValue(headerXml, "StateAbbreviationCd") ?? "";
  const hZip = extractTagValue(headerXml, "ZIPCd") ?? "";

  check(MEF_4868_REGEX.isoTimestamp.test(hTs), {
    file: "submission.xml",
    xpath: "/Return/ReturnHeader/ReturnTs",
    rule: "XSD-TimestampType",
    message: "ReturnTs must be ISO-8601 UTC timestamp.",
  });
  check(MEF_4868_REGEX.softwareId.test(hSoftId), {
    file: "submission.xml",
    xpath: "/Return/ReturnHeader/SoftwareId",
    rule: "XSD-SoftwareIdType",
    message: "SoftwareId must be 8 digits.",
  });
  check(hRetType === "4868", {
    file: "submission.xml",
    xpath: "/Return/ReturnHeader/ReturnTypeCd",
    rule: "XSD-ReturnTypeCd",
    message: "ReturnTypeCd must be '4868'.",
  });
  check(MEF_4868_REGEX.ssn.test(hPrimarySsn), {
    file: "submission.xml",
    xpath: "/Return/ReturnHeader/Filer/PrimarySSN",
    rule: "XSD-SSNType",
    message: "PrimarySSN must be 9 digits.",
  });
  if (hSpouseSsn !== null) {
    check(MEF_4868_REGEX.ssn.test(hSpouseSsn), {
      file: "submission.xml",
      xpath: "/Return/ReturnHeader/Filer/SpouseSSN",
      rule: "XSD-SSNType",
      message: "SpouseSSN must be 9 digits when present.",
    });
  }
  check(
    hName.length >= 2 &&
      hName.length <= 35 &&
      MEF_4868_REGEX.personNameLine.test(hName),
    {
      file: "submission.xml",
      xpath: "/Return/ReturnHeader/Filer/NameLine1Txt",
      rule: "XSD-NameLine1Type",
      message: "NameLine1Txt must be 2–35 letters/hyphens/single spaces.",
    }
  );
  check(MEF_4868_REGEX.personNameControl.test(hCtrl), {
    file: "submission.xml",
    xpath: "/Return/ReturnHeader/Filer/PrimaryNameControlTxt",
    rule: "XSD-PersonNameControlType",
    message: "PrimaryNameControlTxt must match ^[A-Z-]{1,4}$.",
  });
  if (hSpouseCtrl !== null) {
    check(MEF_4868_REGEX.personNameControl.test(hSpouseCtrl), {
      file: "submission.xml",
      xpath: "/Return/ReturnHeader/Filer/SpouseNameControlTxt",
      rule: "XSD-PersonNameControlType",
      message: "SpouseNameControlTxt must match ^[A-Z-]{1,4}$.",
    });
  }
  check(
    hStreet.length >= 2 &&
      hStreet.length <= 35 &&
      MEF_4868_REGEX.streetAddress.test(hStreet),
    {
      file: "submission.xml",
      xpath: "/Return/ReturnHeader/Filer/USAddress/AddressLine1Txt",
      rule: "XSD-StreetAddressType",
      message: "AddressLine1Txt violates IRS MeF StreetAddressType.",
    }
  );
  check(
    hCity.length >= 2 && hCity.length <= 22 && MEF_4868_REGEX.city.test(hCity),
    {
      file: "submission.xml",
      xpath: "/Return/ReturnHeader/Filer/USAddress/CityNm",
      rule: "XSD-CityType",
      message: "CityNm violates IRS MeF CityType.",
    }
  );
  check(VALID_MEF_STATES.has(hState), {
    file: "submission.xml",
    xpath: "/Return/ReturnHeader/Filer/USAddress/StateAbbreviationCd",
    rule: "XSD-StateType",
    message: "StateAbbreviationCd must be a valid 2-letter US state/territory.",
  });
  check(MEF_4868_REGEX.zipCode.test(hZip), {
    file: "submission.xml",
    xpath: "/Return/ReturnHeader/Filer/USAddress/ZIPCd",
    rule: "XSD-ZIPCodeType",
    message: "ZIPCd must be 5 or 9 digits without hyphens.",
  });

  // 4. IRS4868 body checks
  const bodyXml = extractSection(submissionXml, "IRS4868") ?? "";
  const totalTax = extractTagValue(bodyXml, "TotalTaxLiabilityAmt") ?? "";
  const totalPay = extractTagValue(bodyXml, "TotalPaymentsAmt") ?? "";
  const balDue = extractTagValue(bodyXml, "BalanceDueAmt") ?? "";
  const payAmt = extractTagValue(bodyXml, "TaxpayerPaymentAmt") ?? "";

  check(
    MEF_4868_REGEX.wholeDollar.test(totalTax) &&
      MEF_4868_REGEX.wholeDollar.test(totalPay) &&
      MEF_4868_REGEX.wholeDollar.test(balDue) &&
      MEF_4868_REGEX.wholeDollar.test(payAmt),
    {
      file: "submission.xml",
      xpath: "/Return/ReturnData/IRS4868",
      rule: "XSD-USAmountNNType",
      message: "IRS4868 dollar amounts must be non-negative whole integers.",
    }
  );

  if (
    MEF_4868_REGEX.wholeDollar.test(totalTax) &&
    MEF_4868_REGEX.wholeDollar.test(totalPay) &&
    MEF_4868_REGEX.wholeDollar.test(balDue)
  ) {
    const expectedBal = Math.max(0, Number(totalTax) - Number(totalPay));
    check(Number(balDue) === expectedBal, {
      file: "submission.xml",
      xpath: "/Return/ReturnData/IRS4868/BalanceDueAmt",
      rule: "F4868-001",
      message: `BalanceDueAmt (${balDue}) must equal max(0, TotalTaxLiabilityAmt - TotalPaymentsAmt) = ${expectedBal}.`,
    });
  }

  // 5. Cross-file parity checks
  check(mTin === hPrimarySsn && mTin.length === 9, {
    file: "cross_file",
    xpath: "/IRSSubmissionManifest/TIN == /Return/ReturnHeader/Filer/PrimarySSN",
    rule: "R0000-019",
    message: "Manifest TIN must exactly match ReturnHeader PrimarySSN.",
  });
  check(mTaxYr === hTaxYr && mTaxYr.length === 4, {
    file: "cross_file",
    xpath: "/IRSSubmissionManifest/TaxYr == /Return/ReturnHeader/TaxYr",
    rule: "R0000-020",
    message: "Manifest TaxYr must exactly match ReturnHeader TaxYr.",
  });
  check(mEfin === hEfin && mEfin.length === 6, {
    file: "cross_file",
    xpath: "/IRSSubmissionManifest/EFIN == /Return/ReturnHeader/OriginatorGrp/EFIN",
    rule: "R0000-021",
    message: "Manifest EFIN must match ReturnHeader OriginatorGrp EFIN.",
  });
  check(mBegin === hBegin && mEnd === hEnd, {
    file: "cross_file",
    xpath: "/IRSSubmissionManifest/TaxPeriod == /Return/ReturnHeader/TaxPeriod",
    rule: "R0000-022",
    message: "Manifest tax period dates must match ReturnHeader exactly.",
  });

  return {
    valid: errors.length === 0,
    schema_version: schemaVersion,
    checks_passed: checksPassed,
    errors,
    warnings,
  };
}

/**
 * Standard synthetic IRS Form 4868 ATS test scenarios (synthetic IRS ATS 400-00-XXXX SSNs).
 */
export const MEF_4868_ATS_SCENARIOS: Array<{
  id: string;
  title: string;
  description: string;
  syntheticPrimarySsn: string;
  syntheticSpouseSsn?: string;
  input: Form4868ValidationInput;
}> = [
  {
    id: "ATS-4868-01",
    title: "Single-Member LLC / Schedule C Extension (Single, $0 Balance Due)",
    description:
      "Default domestic Single-Member LLC reporting on Form 1040 Schedule C with apostrophe Name Control ('OCON').",
    syntheticPrimarySsn: "400-01-1001",
    input: {
      filing_status: "single_or_hoh",
      first_name: "Maya",
      middle_initial: "R",
      last_name: "O'Connor",
      is_single_member_llc: true,
      tax_year: 2026,
      address: {
        street: "742 Evergreen Ter",
        city: "Portland",
        state: "OR",
        zip: "97205",
      },
      estimated_total_tax_usd: 14200,
      total_payments_usd: 14200,
      amount_paying_usd: 0,
      is_out_of_country: false,
      is_form_1040nr_no_wages: false,
    },
  },
  {
    id: "ATS-4868-02",
    title: "Married Filing Jointly (Dual SSN & Dual Name Controls)",
    description:
      "Verifies SpouseSSN + SpouseNameControlTxt emission and positive Line 6 BalanceDueAmt arithmetic.",
    syntheticPrimarySsn: "400-02-2001",
    syntheticSpouseSsn: "400-02-2002",
    input: {
      filing_status: "married_filing_jointly",
      first_name: "Daniel",
      last_name: "De La Cruz",
      spouse_first_name: "Elena",
      spouse_last_name: "Rivera-Cruz",
      is_single_member_llc: false,
      tax_year: 2026,
      address: {
        street: "1500 N. Congress Ave., #300",
        city: "Austin",
        state: "TX",
        zip: "78701-1234",
      },
      estimated_total_tax_usd: 28500,
      total_payments_usd: 25000,
      amount_paying_usd: 0,
      is_out_of_country: false,
      is_form_1040nr_no_wages: false,
    },
  },
  {
    id: "ATS-4868-03",
    title: "Out-of-Country US Taxpayer (Line 8 Indicator)",
    description:
      "Verifies OutOfCountryInd emission and IRS MeF punctuation sanitization.",
    syntheticPrimarySsn: "400-03-3001",
    input: {
      filing_status: "single_or_hoh",
      first_name: "Priya",
      last_name: "Subramanian",
      is_single_member_llc: false,
      tax_year: 2026,
      address: {
        street: "221 Baker St. Apt #4B",
        city: "New York",
        state: "NY",
        zip: "10001",
      },
      estimated_total_tax_usd: 9000,
      total_payments_usd: 9000,
      amount_paying_usd: 0,
      is_out_of_country: true,
      is_form_1040nr_no_wages: false,
    },
  },
];
