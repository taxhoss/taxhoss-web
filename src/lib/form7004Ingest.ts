import {
  PDFArray,
  PDFCheckBox,
  PDFDocument,
  PDFDropdown,
  PDFName,
  PDFRadioGroup,
  PDFRawStream,
  PDFTextField,
  StandardFonts,
  decodePDFRawStream,
  rgb,
} from "pdf-lib";
import { Form7004Code, Form7004ValidationInput } from "@/lib/form7004";

export type IngestionSource = "pdf_acroform" | "pdf_text" | "json" | "manual";

export interface ExtractedFieldRecord {
  field: string;
  label: string;
  value: string;
  origin: string;
}

export interface NormalizedForm7004Fields {
  entity_name: string;
  ein: string;
  name_control: string;
  form_code: Form7004Code;
  tax_year: number;
  is_fiscal_year: boolean;
  tax_year_start: string;
  tax_year_end: string;
  address: {
    street: string;
    street2: string;
    city: string;
    state: string;
    zip: string;
  };
  tentative_tax_usd: number;
  payments_and_credits_usd: number;
  receipt_email: string;
}

export interface Form7004IngestionResult {
  ok: boolean;
  source: IngestionSource;
  fileName?: string;
  fields: NormalizedForm7004Fields;
  extractedFields: ExtractedFieldRecord[];
  warnings: string[];
  unmappedFields: string[];
  detectedSingleMemberLlc: boolean;
  detectedForm4868: boolean;
  detectedSsnPattern: boolean;
  error?: string;
}

export const EMPTY_FORM_7004_FIELDS: NormalizedForm7004Fields = {
  entity_name: "",
  ein: "",
  name_control: "",
  form_code: "09",
  tax_year: 2026,
  is_fiscal_year: false,
  tax_year_start: "",
  tax_year_end: "",
  address: {
    street: "",
    street2: "",
    city: "",
    state: "",
    zip: "",
  },
  tentative_tax_usd: 0,
  payments_and_credits_usd: 0,
  receipt_email: "",
};

export const SAMPLE_FORM_7004_JSON: NormalizedForm7004Fields = {
  entity_name: "The Blue Oak LLC",
  ein: "84-2917345",
  name_control: "",
  form_code: "09",
  tax_year: 2026,
  is_fiscal_year: false,
  tax_year_start: "",
  tax_year_end: "",
  address: {
    street: "410 Congress Ave Ste 200",
    street2: "",
    city: "Austin",
    state: "TX",
    zip: "78701",
  },
  tentative_tax_usd: 0,
  payments_and_credits_usd: 0,
  receipt_email: "founder@blueoak.example",
};

export function toValidationInput(
  fields: NormalizedForm7004Fields
): Form7004ValidationInput {
  return {
    entity_name: fields.entity_name,
    ein: fields.ein,
    name_control: fields.name_control.trim() || undefined,
    form_code: fields.form_code,
    tax_year: fields.tax_year,
    is_fiscal_year: fields.is_fiscal_year,
    tax_year_start: fields.is_fiscal_year ? fields.tax_year_start : undefined,
    tax_year_end: fields.is_fiscal_year ? fields.tax_year_end : undefined,
    address: {
      street: fields.address.street,
      street2: fields.address.street2.trim() || undefined,
      city: fields.address.city,
      state: fields.address.state.trim().toUpperCase(),
      zip: fields.address.zip,
    },
    tentative_tax_usd: fields.tentative_tax_usd,
    payments_and_credits_usd: fields.payments_and_credits_usd,
  };
}

function cleanText(value: unknown): string {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim();
}

function parseCurrency(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.max(0, value);
  }
  if (typeof value !== "string") return null;
  const cleaned = value.replace(/[$,\s]/g, "").trim();
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

function normalizeEin(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 9) {
    return `${digits.slice(0, 2)}-${digits.slice(2)}`;
  }
  return raw.trim();
}

function looksLikeSsn(raw: string): boolean {
  return /^\s*\d{3}-\d{2}-\d{4}\s*$/.test(raw);
}

function normalizeFormCode(
  raw: unknown
): { code: Form7004Code | null; isSmllc: boolean; is4868: boolean } {
  const text = cleanText(raw).toUpperCase();
  if (!text) return { code: null, isSmllc: false, is4868: false };

  if (
    text.includes("4868") ||
    text.includes("1040") ||
    text.includes("INDIVIDUAL")
  ) {
    return { code: null, isSmllc: false, is4868: true };
  }

  if (
    text.includes("SINGLE-MEMBER") ||
    text.includes("SINGLE MEMBER") ||
    text.includes("SMLLC") ||
    text.includes("SCHEDULE C") ||
    text.includes("DISREGARDED")
  ) {
    return { code: null, isSmllc: true, is4868: true };
  }

  const digits = text.replace(/\D/g, "");
  if (digits === "09" || digits === "9" || text.includes("1065") || text.includes("PARTNERSHIP") || text.includes("MULTI-MEMBER")) {
    return { code: "09", isSmllc: false, is4868: false };
  }
  if (
    digits === "25" ||
    text.includes("1120-S") ||
    text.includes("1120S") ||
    text.includes("S-CORP") ||
    text.includes("S CORP")
  ) {
    return { code: "25", isSmllc: false, is4868: false };
  }
  if (
    digits === "12" ||
    text === "1120" ||
    text.includes("FORM 1120") ||
    text.includes("C-CORP") ||
    text.includes("C CORP")
  ) {
    return { code: "12", isSmllc: false, is4868: false };
  }

  return { code: null, isSmllc: false, is4868: false };
}

function parseCityStateZip(combined: string): {
  city?: string;
  state?: string;
  zip?: string;
} {
  const cleaned = combined.replace(/\s+/g, " ").trim();
  if (!cleaned) return {};

  // Match "Austin, TX 78701" or "Austin TX 78701-1234"
  const match = cleaned.match(
    /^([A-Za-z0-9 .'-]+?)[,\s]+([A-Za-z]{2})\s+(\d{5}(?:-\d{4})?)$/
  );
  if (match) {
    return {
      city: match[1].replace(/,\s*$/, "").trim(),
      state: match[2].toUpperCase(),
      zip: match[3],
    };
  }

  // Fallback: pull trailing ZIP and 2-letter state if present
  const zipMatch = cleaned.match(/\b(\d{5}(?:-\d{4})?)\b/);
  const stateMatch = cleaned.match(/(?:,|\s)([A-Za-z]{2})(?:\s+\d{5}|\s*$)/);
  return {
    city: cleaned
      .replace(/\b\d{5}(?:-\d{4})?\b/, "")
      .replace(/(?:,|\s)[A-Za-z]{2}\s*$/, "")
      .replace(/,\s*$/, "")
      .trim() || undefined,
    state: stateMatch ? stateMatch[1].toUpperCase() : undefined,
    zip: zipMatch ? zipMatch[1] : undefined,
  };
}

function normalizeYear(raw: unknown): number | null {
  const text = cleanText(raw);
  if (!text) return null;
  const full = text.match(/\b(202[4-9])\b/);
  if (full) return Number(full[1]);
  // IRS Form 7004 Line 5a often uses a 2-digit year box ("26" for 2026)
  if (/^\d{2}$/.test(text)) {
    const yy = Number(text);
    if (yy >= 24 && yy <= 29) return 2000 + yy;
  }
  return null;
}

function stripMarkdownFences(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json|JSON)?\s*([\s\S]*?)\s*```$/);
  return fenced ? fenced[1].trim() : trimmed;
}

function pickFirst(
  obj: Record<string, unknown>,
  keys: string[]
): { key: string; value: unknown } | null {
  const lowerMap = new Map<string, string>();
  for (const k of Object.keys(obj)) {
    lowerMap.set(k.toLowerCase(), k);
  }
  for (const candidate of keys) {
    const actual = lowerMap.get(candidate.toLowerCase());
    if (actual !== undefined && obj[actual] !== undefined && obj[actual] !== null && obj[actual] !== "") {
      return { key: actual, value: obj[actual] };
    }
  }
  return null;
}

/**
 * Parses canonical TaxHoss Form 7004 JSON OR common AI-generated JSON structures
 * (including ChatGPT/Claude/Gemini markdown-fenced snippets and aliased keys).
 */
export function parseForm7004Json(
  rawText: string,
  fileName?: string
): Form7004IngestionResult {
  const fields: NormalizedForm7004Fields = {
    ...EMPTY_FORM_7004_FIELDS,
    address: { ...EMPTY_FORM_7004_FIELDS.address },
  };
  const extractedFields: ExtractedFieldRecord[] = [];
  const warnings: string[] = [];
  const unmappedFields: string[] = [];
  let detectedSingleMemberLlc = false;
  let detectedForm4868 = false;
  let detectedSsnPattern = false;

  const cleanedRaw = stripMarkdownFences(rawText);
  if (!cleanedRaw) {
    return {
      ok: false,
      source: "json",
      fileName,
      fields,
      extractedFields,
      warnings,
      unmappedFields,
      detectedSingleMemberLlc,
      detectedForm4868,
      detectedSsnPattern,
      error: "JSON input is empty. Paste or upload a Form 7004 JSON payload.",
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleanedRaw);
  } catch {
    return {
      ok: false,
      source: "json",
      fileName,
      fields,
      extractedFields,
      warnings,
      unmappedFields,
      detectedSingleMemberLlc,
      detectedForm4868,
      detectedSsnPattern,
      error:
        "Could not parse JSON. Check for trailing commas or incomplete brackets (markdown ```json fences are stripped automatically).",
    };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {
      ok: false,
      source: "json",
      fileName,
      fields,
      extractedFields,
      warnings,
      unmappedFields,
      detectedSingleMemberLlc,
      detectedForm4868,
      detectedSsnPattern,
      error: "Form 7004 JSON must be a top-level JSON object.",
    };
  }

  // Unwrap optional wrapper keys like { "form_7004": { ... } } or { "filing": { ... } }
  let root = parsed as Record<string, unknown>;
  const wrapper = pickFirst(root, ["form_7004", "form7004", "filing", "data"]);
  if (
    wrapper &&
    wrapper.value &&
    typeof wrapper.value === "object" &&
    !Array.isArray(wrapper.value)
  ) {
    warnings.push(`Unwrapped nested '${wrapper.key}' object.`);
    root = wrapper.value as Record<string, unknown>;
  }

  const usedKeys = new Set<string>();

  // Entity name
  const nameMatch = pickFirst(root, [
    "entity_name",
    "business_name",
    "legal_name",
    "legal_business_name",
    "taxpayer_name",
    "company_name",
    "name",
  ]);
  if (nameMatch) {
    usedKeys.add(nameMatch.key);
    const val = cleanText(nameMatch.value);
    if (val) {
      fields.entity_name = val;
      extractedFields.push({
        field: "entity_name",
        label: "Legal Business Name",
        value: val,
        origin: `JSON .${nameMatch.key}`,
      });
      if (nameMatch.key !== "entity_name") {
        warnings.push(`Mapped JSON key '${nameMatch.key}' → 'entity_name'.`);
      }
    }
  }

  // Check for SSN trap
  const ssnMatch = pickFirst(root, ["ssn", "social_security_number"]);
  if (ssnMatch) {
    usedKeys.add(ssnMatch.key);
    detectedSsnPattern = true;
    warnings.push(
      "Detected a personal SSN field in JSON. Never submit an SSN on Form 7004—remove it and use your 9-digit business EIN (or Form 4868 for an individual / Single-Member LLC)."
    );
  }

  // EIN
  const einMatch = pickFirst(root, [
    "ein",
    "fein",
    "employer_identification_number",
    "identifying_number",
    "tax_id",
    "tin",
  ]);
  if (einMatch) {
    usedKeys.add(einMatch.key);
    const rawEin = cleanText(einMatch.value);
    if (looksLikeSsn(rawEin)) {
      detectedSsnPattern = true;
      warnings.push(
        "The identifying number uses SSN formatting (XXX-XX-XXXX). Form 7004 requires a 9-digit business EIN (XX-XXXXXXX)."
      );
    }
    if (rawEin) {
      fields.ein = normalizeEin(rawEin);
      extractedFields.push({
        field: "ein",
        label: "Employer Identification Number (EIN)",
        value: fields.ein,
        origin: `JSON .${einMatch.key}`,
      });
    }
  }

  // Optional Name Control override
  const ncMatch = pickFirst(root, [
    "name_control",
    "business_name_control",
    "irs_name_control",
  ]);
  if (ncMatch) {
    usedKeys.add(ncMatch.key);
    const val = cleanText(ncMatch.value).toUpperCase();
    if (val) {
      fields.name_control = val;
      extractedFields.push({
        field: "name_control",
        label: "IRS Name Control Override",
        value: val,
        origin: `JSON .${ncMatch.key}`,
      });
    }
  }

  // Form Code / Entity Type
  const codeMatch = pickFirst(root, [
    "form_code",
    "return_code",
    "irs_form_code",
    "part_1_code",
    "line_1_code",
    "form_type",
    "return_type",
    "entity_type",
    "form",
  ]);
  if (codeMatch) {
    usedKeys.add(codeMatch.key);
    const norm = normalizeFormCode(codeMatch.value);
    if (norm.isSmllc) detectedSingleMemberLlc = true;
    if (norm.is4868) detectedForm4868 = true;
    if (norm.code) {
      fields.form_code = norm.code;
      extractedFields.push({
        field: "form_code",
        label: "Form 7004 Part I Return Code",
        value: norm.code,
        origin: `JSON .${codeMatch.key}`,
      });
      if (codeMatch.key !== "form_code") {
        warnings.push(
          `Mapped '${codeMatch.key}: ${cleanText(codeMatch.value)}' → form_code '${norm.code}'.`
        );
      }
    } else if (!norm.isSmllc && !norm.is4868) {
      warnings.push(
        `Unrecognized form/return code '${cleanText(codeMatch.value)}'. Please select Code 09 (1065), 25 (1120-S), or 12 (1120).`
      );
    }
  }

  // Also inspect separate entity_type key for Single-Member LLC traps even when form_code was supplied
  const entityTypeCheck = pickFirst(root, ["entity_type", "tax_classification"]);
  if (entityTypeCheck && !usedKeys.has(entityTypeCheck.key)) {
    usedKeys.add(entityTypeCheck.key);
    const norm = normalizeFormCode(entityTypeCheck.value);
    if (norm.isSmllc) detectedSingleMemberLlc = true;
    if (norm.is4868) detectedForm4868 = true;
  }

  // Tax year & fiscal year
  const yearMatch = pickFirst(root, ["tax_year", "calendar_year", "year"]);
  if (yearMatch) {
    usedKeys.add(yearMatch.key);
    const parsedYear = normalizeYear(yearMatch.value);
    if (parsedYear) {
      fields.tax_year = parsedYear;
      extractedFields.push({
        field: "tax_year",
        label: "Tax Year",
        value: String(parsedYear),
        origin: `JSON .${yearMatch.key}`,
      });
    }
  }

  const fiscalMatch = pickFirst(root, ["is_fiscal_year", "fiscal_year"]);
  if (fiscalMatch) {
    usedKeys.add(fiscalMatch.key);
    fields.is_fiscal_year = Boolean(fiscalMatch.value);
  }

  const startMatch = pickFirst(root, ["tax_year_start", "fiscal_year_start", "tax_period_start"]);
  if (startMatch) {
    usedKeys.add(startMatch.key);
    fields.tax_year_start = cleanText(startMatch.value);
    if (fields.tax_year_start) fields.is_fiscal_year = true;
  }

  const endMatch = pickFirst(root, ["tax_year_end", "fiscal_year_end", "tax_period_end"]);
  if (endMatch) {
    usedKeys.add(endMatch.key);
    fields.tax_year_end = cleanText(endMatch.value);
    if (fields.tax_year_end) fields.is_fiscal_year = true;
  }

  // Address (nested object or flat top-level keys)
  const addrMatch = pickFirst(root, ["address", "mailing_address", "us_address"]);
  const addrObj =
    addrMatch &&
    addrMatch.value &&
    typeof addrMatch.value === "object" &&
    !Array.isArray(addrMatch.value)
      ? (addrMatch.value as Record<string, unknown>)
      : null;

  if (addrMatch && addrObj) {
    usedKeys.add(addrMatch.key);
  }

  const addrSource = addrObj ?? root;
  const addrPrefix = addrObj ? `${addrMatch!.key}.` : "";

  const streetMatch = pickFirst(addrSource, [
    "street",
    "street1",
    "address_line_1",
    "address1",
    "line1",
    "street_address",
  ]);
  if (streetMatch) {
    if (!addrObj) usedKeys.add(streetMatch.key);
    fields.address.street = cleanText(streetMatch.value);
    if (fields.address.street) {
      extractedFields.push({
        field: "address.street",
        label: "Street Address",
        value: fields.address.street,
        origin: `JSON .${addrPrefix}${streetMatch.key}`,
      });
    }
  }

  const street2Match = pickFirst(addrSource, [
    "street2",
    "address_line_2",
    "address2",
    "line2",
    "suite",
    "unit",
  ]);
  if (street2Match) {
    if (!addrObj) usedKeys.add(street2Match.key);
    fields.address.street2 = cleanText(street2Match.value);
  }

  const cityMatch = pickFirst(addrSource, ["city", "town"]);
  if (cityMatch) {
    if (!addrObj) usedKeys.add(cityMatch.key);
    fields.address.city = cleanText(cityMatch.value);
    if (fields.address.city) {
      extractedFields.push({
        field: "address.city",
        label: "City",
        value: fields.address.city,
        origin: `JSON .${addrPrefix}${cityMatch.key}`,
      });
    }
  }

  const stateMatch = pickFirst(addrSource, ["state", "state_code", "state_abbreviation"]);
  if (stateMatch) {
    if (!addrObj) usedKeys.add(stateMatch.key);
    fields.address.state = cleanText(stateMatch.value).toUpperCase().slice(0, 2);
    if (fields.address.state) {
      extractedFields.push({
        field: "address.state",
        label: "State",
        value: fields.address.state,
        origin: `JSON .${addrPrefix}${stateMatch.key}`,
      });
    }
  }

  const zipMatch = pickFirst(addrSource, ["zip", "zip_code", "postal_code", "zipcode"]);
  if (zipMatch) {
    if (!addrObj) usedKeys.add(zipMatch.key);
    fields.address.zip = cleanText(zipMatch.value);
    if (fields.address.zip) {
      extractedFields.push({
        field: "address.zip",
        label: "ZIP Code",
        value: fields.address.zip,
        origin: `JSON .${addrPrefix}${zipMatch.key}`,
      });
    }
  }

  // Combined city_state_zip fallback
  const cszMatch = pickFirst(addrSource, ["city_state_zip", "city_state_postal"]);
  if (cszMatch) {
    if (!addrObj) usedKeys.add(cszMatch.key);
    const split = parseCityStateZip(cleanText(cszMatch.value));
    if (!fields.address.city && split.city) fields.address.city = split.city;
    if (!fields.address.state && split.state) fields.address.state = split.state;
    if (!fields.address.zip && split.zip) fields.address.zip = split.zip;
  }

  // Lines 6 & 7 amounts
  const tentMatch = pickFirst(root, [
    "tentative_tax_usd",
    "tentative_tax",
    "tentative_total_tax",
    "line_6",
    "line6",
  ]);
  if (tentMatch) {
    usedKeys.add(tentMatch.key);
    const amt = parseCurrency(tentMatch.value);
    if (amt !== null) {
      fields.tentative_tax_usd = amt;
      extractedFields.push({
        field: "tentative_tax_usd",
        label: "Line 6 Tentative Tax",
        value: `$${amt.toLocaleString("en-US")}`,
        origin: `JSON .${tentMatch.key}`,
      });
    }
  }

  const payMatch = pickFirst(root, [
    "payments_and_credits_usd",
    "payments_and_credits",
    "total_payments",
    "line_7",
    "line7",
  ]);
  if (payMatch) {
    usedKeys.add(payMatch.key);
    const amt = parseCurrency(payMatch.value);
    if (amt !== null) {
      fields.payments_and_credits_usd = amt;
      extractedFields.push({
        field: "payments_and_credits_usd",
        label: "Line 7 Payments & Credits",
        value: `$${amt.toLocaleString("en-US")}`,
        origin: `JSON .${payMatch.key}`,
      });
    }
  }

  // Receipt email
  const emailMatch = pickFirst(root, [
    "receipt_email",
    "confirmation_email",
    "email",
    "contact_email",
  ]);
  if (emailMatch) {
    usedKeys.add(emailMatch.key);
    fields.receipt_email = cleanText(emailMatch.value).toLowerCase();
    if (fields.receipt_email) {
      extractedFields.push({
        field: "receipt_email",
        label: "Confirmation Receipt Email",
        value: fields.receipt_email,
        origin: `JSON .${emailMatch.key}`,
      });
    }
  }

  // Record unmapped top-level keys for transparency
  for (const key of Object.keys(root)) {
    if (!usedKeys.has(key) && key !== "sandbox_scenario") {
      unmappedFields.push(key);
    }
  }

  if (extractedFields.length === 0) {
    warnings.push(
      "JSON parsed cleanly, but no recognizable Form 7004 fields were found. Review or fill in the fields below."
    );
  }

  return {
    ok: true,
    source: "json",
    fileName,
    fields,
    extractedFields,
    warnings,
    unmappedFields,
    detectedSingleMemberLlc,
    detectedForm4868,
    detectedSsnPattern,
  };
}

/**
 * Decodes literal PDF strings from Tj / TJ operators in page content streams.
 * Used as a fallback when an AI assistant outputs a flattened (non-AcroForm) PDF.
 */
function extractTextFromPdfStream(streamBytes: Uint8Array): string {
  const raw = new TextDecoder("latin1").decode(streamBytes);
  const chunks: string[] = [];

  // Match PDF parenthesized string literals, honoring escaped parens
  const literalRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)/g;
  let match: RegExpExecArray | null;
  while ((match = literalRegex.exec(raw)) !== null) {
    const unescaped = match[1]
      .replace(/\\n/g, "\n")
      .replace(/\\r/g, " ")
      .replace(/\\t/g, " ")
      .replace(/\\\(/g, "(")
      .replace(/\\\)/g, ")")
      .replace(/\\\\/g, "\\")
      .replace(/\\([0-7]{1,3})/g, (_, oct) =>
        String.fromCharCode(parseInt(oct, 8))
      );
    const trimmed = unescaped.trim();
    if (trimmed) chunks.push(trimmed);
  }

  return chunks.join("\n");
}

function extractFlattenedPdfText(pdfDoc: PDFDocument): string {
  const texts: string[] = [];
  for (const page of pdfDoc.getPages()) {
    const contents = page.node.get(PDFName.of("Contents"));
    if (!contents) continue;
    const lookedUp = pdfDoc.context.lookup(contents);
    const streamObjects: unknown[] = [];

    if (lookedUp instanceof PDFRawStream) {
      streamObjects.push(lookedUp);
    } else if (lookedUp instanceof PDFArray) {
      for (let i = 0; i < lookedUp.size(); i++) {
        const item = pdfDoc.context.lookup(lookedUp.get(i));
        if (item instanceof PDFRawStream) streamObjects.push(item);
      }
    }

    for (const obj of streamObjects) {
      try {
        const decoded = decodePDFRawStream(obj as PDFRawStream).decode();
        const extracted = extractTextFromPdfStream(decoded);
        if (extracted) texts.push(extracted);
      } catch {
        // Ignore non-text / encrypted streams cleanly
      }
    }
  }
  return texts.join("\n");
}

/**
 * Parses a completed IRS Form 7004 PDF (either interactive AcroForm fields from
 * IRS f7004.pdf / AI form-fillers OR flattened PDF text streams).
 */
export async function parseForm7004Pdf(
  bytes: Uint8Array,
  fileName?: string
): Promise<Form7004IngestionResult> {
  const fields: NormalizedForm7004Fields = {
    ...EMPTY_FORM_7004_FIELDS,
    address: { ...EMPTY_FORM_7004_FIELDS.address },
  };
  const extractedFields: ExtractedFieldRecord[] = [];
  const warnings: string[] = [];
  const unmappedFields: string[] = [];
  let detectedSingleMemberLlc = false;
  let detectedForm4868 = false;
  let detectedSsnPattern = false;

  if (bytes.byteLength < 5) {
    return {
      ok: false,
      source: "pdf_acroform",
      fileName,
      fields,
      extractedFields,
      warnings,
      unmappedFields,
      detectedSingleMemberLlc,
      detectedForm4868,
      detectedSsnPattern,
      error: "File is too small to be a valid PDF.",
    };
  }

  let pdfDoc: PDFDocument;
  try {
    pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  } catch {
    return {
      ok: false,
      source: "pdf_acroform",
      fileName,
      fields,
      extractedFields,
      warnings,
      unmappedFields,
      detectedSingleMemberLlc,
      detectedForm4868,
      detectedSsnPattern,
      error:
        "Could not open this PDF. Ensure it is an uncorrupted, non-password-protected Form 7004 PDF.",
    };
  }

  // Pass 1: Read interactive AcroForm fields
  let acroFieldCount = 0;
  try {
    const form = pdfDoc.getForm();
    const pdfFields = form.getFields();

    for (const f of pdfFields) {
      const rawName = f.getName();
      const nameLower = rawName.toLowerCase();
      let val = "";

      if (f instanceof PDFTextField) {
        val = cleanText(f.getText() ?? "");
      } else if (f instanceof PDFDropdown) {
        val = cleanText((f.getSelected() ?? []).join(" "));
      } else if (f instanceof PDFRadioGroup) {
        val = cleanText(f.getSelected() ?? "");
      } else if (f instanceof PDFCheckBox) {
        val = f.isChecked() ? "true" : "";
      }

      if (!val) continue;
      acroFieldCount++;

      // Map official IRS f7004.pdf AcroForm names & semantic AI PDF field names
      const isIrsF1_1 = /(?:^|[.\[])f1_0?1(?:\[|$)/.test(nameLower);
      const isIrsF1_2 = /(?:^|[.\[])f1_0?2(?:\[|$)/.test(nameLower);
      const isIrsF1_3 = /(?:^|[.\[])f1_0?3(?:\[|$)/.test(nameLower);
      const isIrsF1_4 = /(?:^|[.\[])f1_0?4(?:\[|$)/.test(nameLower);
      const isIrsF1_5 = /(?:^|[.\[])f1_0?5(?:\[|$)/.test(nameLower);
      const isIrsF1_9 = /(?:^|[.\[])f1_0?9(?:\[|$)/.test(nameLower);
      const isIrsF1_22 = /(?:^|[.\[])f1_22(?:\[|$)/.test(nameLower);
      const isIrsF1_23 = /(?:^|[.\[])f1_23(?:\[|$)/.test(nameLower);

      if (
        !fields.entity_name &&
        (isIrsF1_1 ||
          nameLower.includes("entity_name") ||
          nameLower.includes("business_name") ||
          nameLower.includes("taxpayer_name") ||
          nameLower === "name")
      ) {
        fields.entity_name = val;
        extractedFields.push({
          field: "entity_name",
          label: "Legal Business Name",
          value: val,
          origin: `PDF field '${rawName}'`,
        });
      } else if (
        !fields.ein &&
        (isIrsF1_2 ||
          nameLower.includes("ein") ||
          nameLower.includes("identifying") ||
          nameLower.includes("tax_id"))
      ) {
        if (looksLikeSsn(val)) detectedSsnPattern = true;
        fields.ein = normalizeEin(val);
        extractedFields.push({
          field: "ein",
          label: "Employer Identification Number (EIN)",
          value: fields.ein,
          origin: `PDF field '${rawName}'`,
        });
      } else if (
        !fields.name_control &&
        nameLower.includes("name_control")
      ) {
        fields.name_control = val.toUpperCase();
        extractedFields.push({
          field: "name_control",
          label: "IRS Name Control Override",
          value: fields.name_control,
          origin: `PDF field '${rawName}'`,
        });
      } else if (
        isIrsF1_5 ||
        nameLower.includes("form_code") ||
        nameLower.includes("return_code") ||
        nameLower.includes("part1") ||
        nameLower.includes("line1")
      ) {
        const norm = normalizeFormCode(val);
        if (norm.isSmllc) detectedSingleMemberLlc = true;
        if (norm.is4868) detectedForm4868 = true;
        if (norm.code) {
          fields.form_code = norm.code;
          extractedFields.push({
            field: "form_code",
            label: "Form 7004 Part I Return Code",
            value: norm.code,
            origin: `PDF field '${rawName}'`,
          });
        }
      } else if (
        !fields.address.street &&
        (isIrsF1_3 ||
          nameLower.includes("street") ||
          nameLower.includes("address_line_1") ||
          nameLower === "address")
      ) {
        if (nameLower.includes("street2") || nameLower.includes("line_2")) {
          fields.address.street2 = val;
        } else {
          fields.address.street = val;
          extractedFields.push({
            field: "address.street",
            label: "Street Address",
            value: val,
            origin: `PDF field '${rawName}'`,
          });
        }
      } else if (
        nameLower.includes("street2") ||
        nameLower.includes("address_line_2") ||
        nameLower.includes("suite")
      ) {
        fields.address.street2 = val;
      } else if (
        isIrsF1_4 ||
        nameLower.includes("city_state_zip") ||
        nameLower.includes("citystatezip")
      ) {
        const split = parseCityStateZip(val);
        if (split.city) {
          fields.address.city = split.city;
          extractedFields.push({
            field: "address.city",
            label: "City",
            value: split.city,
            origin: `PDF field '${rawName}'`,
          });
        }
        if (split.state) {
          fields.address.state = split.state;
          extractedFields.push({
            field: "address.state",
            label: "State",
            value: split.state,
            origin: `PDF field '${rawName}'`,
          });
        }
        if (split.zip) {
          fields.address.zip = split.zip;
          extractedFields.push({
            field: "address.zip",
            label: "ZIP Code",
            value: split.zip,
            origin: `PDF field '${rawName}'`,
          });
        }
      } else if (!fields.address.city && nameLower.includes("city")) {
        fields.address.city = val;
        extractedFields.push({
          field: "address.city",
          label: "City",
          value: val,
          origin: `PDF field '${rawName}'`,
        });
      } else if (!fields.address.state && nameLower.includes("state")) {
        fields.address.state = val.toUpperCase().slice(0, 2);
        extractedFields.push({
          field: "address.state",
          label: "State",
          value: fields.address.state,
          origin: `PDF field '${rawName}'`,
        });
      } else if (
        !fields.address.zip &&
        (nameLower.includes("zip") || nameLower.includes("postal"))
      ) {
        fields.address.zip = val;
        extractedFields.push({
          field: "address.zip",
          label: "ZIP Code",
          value: val,
          origin: `PDF field '${rawName}'`,
        });
      } else if (
        isIrsF1_9 ||
        nameLower.includes("tax_year") ||
        nameLower.includes("calendar_year")
      ) {
        const yr = normalizeYear(val);
        if (yr) {
          fields.tax_year = yr;
          extractedFields.push({
            field: "tax_year",
            label: "Tax Year",
            value: String(yr),
            origin: `PDF field '${rawName}'`,
          });
        }
      } else if (
        isIrsF1_22 ||
        nameLower.includes("tentative_tax") ||
        nameLower.includes("line6") ||
        nameLower.includes("line_6")
      ) {
        const amt = parseCurrency(val);
        if (amt !== null) {
          fields.tentative_tax_usd = amt;
          extractedFields.push({
            field: "tentative_tax_usd",
            label: "Line 6 Tentative Tax",
            value: `$${amt.toLocaleString("en-US")}`,
            origin: `PDF field '${rawName}'`,
          });
        }
      } else if (
        isIrsF1_23 ||
        nameLower.includes("payments") ||
        nameLower.includes("line7") ||
        nameLower.includes("line_7")
      ) {
        const amt = parseCurrency(val);
        if (amt !== null) {
          fields.payments_and_credits_usd = amt;
          extractedFields.push({
            field: "payments_and_credits_usd",
            label: "Line 7 Payments & Credits",
            value: `$${amt.toLocaleString("en-US")}`,
            origin: `PDF field '${rawName}'`,
          });
        }
      } else if (nameLower.includes("email")) {
        fields.receipt_email = val.toLowerCase();
        extractedFields.push({
          field: "receipt_email",
          label: "Confirmation Receipt Email",
          value: fields.receipt_email,
          origin: `PDF field '${rawName}'`,
        });
      } else {
        unmappedFields.push(`${rawName}=${val}`);
      }
    }
  } catch {
    // PDF has no AcroForm dictionary; fall through to text stream extraction
  }

  // Pass 2: Fallback text-stream extraction if AcroForm yielded fewer than 2 mapped fields
  let source: IngestionSource = "pdf_acroform";
  const rawText = extractFlattenedPdfText(pdfDoc);
  const upperText = rawText.toUpperCase();

  if (
    upperText.includes("FORM 4868") ||
    upperText.includes("INDIVIDUAL INCOME TAX RETURN")
  ) {
    detectedForm4868 = true;
  }
  if (
    upperText.includes("SINGLE-MEMBER LLC") ||
    upperText.includes("SCHEDULE C")
  ) {
    detectedSingleMemberLlc = true;
  }

  if (extractedFields.length < 2 && rawText.trim().length > 0) {
    source = "pdf_text";
    if (acroFieldCount === 0) {
      warnings.push(
        "This PDF has no interactive AcroForm fields (flattened PDF). TaxHoss extracted fields from the PDF text stream—please double-check every field below."
      );
    }

    // EIN pattern (XX-XXXXXXX)
    if (!fields.ein) {
      const einHit = rawText.match(/\b(\d{2}-\d{7})\b/);
      if (einHit) {
        fields.ein = einHit[1];
        extractedFields.push({
          field: "ein",
          label: "Employer Identification Number (EIN)",
          value: fields.ein,
          origin: "PDF text pattern",
        });
      } else {
        const ssnHit = rawText.match(/\b\d{3}-\d{2}-\d{4}\b/);
        if (ssnHit) detectedSsnPattern = true;
      }
    }

    // Return code via explicit label
    const codeHit =
      rawText.match(/(?:Form\s*Code|Return\s*Code|Code)\s*[:#]?\s*(09|25|12)\b/i) ??
      rawText.match(/\bForm\s*(1065|1120-S|1120S|1120)\b/i);
    if (codeHit) {
      const norm = normalizeFormCode(codeHit[1]);
      if (norm.code) {
        fields.form_code = norm.code;
        extractedFields.push({
          field: "form_code",
          label: "Form 7004 Part I Return Code",
          value: norm.code,
          origin: "PDF text pattern",
        });
      }
    }

    // Legal business name via label
    if (!fields.entity_name) {
      const nameHit = rawText.match(
        /(?:Legal\s+Business\s+Name|Business\s+Name|Entity\s+Name|Name\s+of\s+Entity|Taxpayer\s+Name)\s*[:]\s*([^\n]{2,75})/i
      );
      if (nameHit) {
        fields.entity_name = cleanText(nameHit[1]);
        extractedFields.push({
          field: "entity_name",
          label: "Legal Business Name",
          value: fields.entity_name,
          origin: "PDF text label",
        });
      }
    }

    // Street via label
    if (!fields.address.street) {
      const streetHit = rawText.match(
        /(?:Street\s+Address|Number,\s*street|Mailing\s+Address|Address)\s*[:]\s*([^\n]{4,60})/i
      );
      if (streetHit) {
        fields.address.street = cleanText(streetHit[1]);
        extractedFields.push({
          field: "address.street",
          label: "Street Address",
          value: fields.address.street,
          origin: "PDF text label",
        });
      }
    }

    // City, State ZIP line
    if (!fields.address.city || !fields.address.state || !fields.address.zip) {
      const cszHit = rawText.match(
        /\b([A-Za-z][A-Za-z .'-]{1,22}),\s*([A-Z]{2})\s+(\d{5}(?:-\d{4})?)\b/
      );
      if (cszHit) {
        if (!fields.address.city) {
          fields.address.city = cszHit[1].trim();
          extractedFields.push({
            field: "address.city",
            label: "City",
            value: fields.address.city,
            origin: "PDF text pattern",
          });
        }
        if (!fields.address.state) {
          fields.address.state = cszHit[2].toUpperCase();
          extractedFields.push({
            field: "address.state",
            label: "State",
            value: fields.address.state,
            origin: "PDF text pattern",
          });
        }
        if (!fields.address.zip) {
          fields.address.zip = cszHit[3];
          extractedFields.push({
            field: "address.zip",
            label: "ZIP Code",
            value: fields.address.zip,
            origin: "PDF text pattern",
          });
        }
      }
    }

    // Tax year
    const yrHit = rawText.match(/(?:Calendar\s+Year|Tax\s+Year)\s*[:#]?\s*(202[5-7])\b/i);
    if (yrHit) {
      fields.tax_year = Number(yrHit[1]);
      extractedFields.push({
        field: "tax_year",
        label: "Tax Year",
        value: yrHit[1],
        origin: "PDF text pattern",
      });
    }

    // Email
    if (!fields.receipt_email) {
      const emailHit = rawText.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/);
      if (emailHit) {
        fields.receipt_email = emailHit[0].toLowerCase();
        extractedFields.push({
          field: "receipt_email",
          label: "Confirmation Receipt Email",
          value: fields.receipt_email,
          origin: "PDF text pattern",
        });
      }
    }
  }

  if (extractedFields.length === 0) {
    warnings.push(
      "No fillable Form 7004 fields or selectable text were found (this may be a scanned image PDF). Fill in the fields below or paste standardized JSON from your AI assistant."
    );
  }

  return {
    ok: true,
    source,
    fileName,
    fields,
    extractedFields,
    warnings,
    unmappedFields,
    detectedSingleMemberLlc,
    detectedForm4868,
    detectedSsnPattern,
  };
}

/**
 * Generates a realistic fillable sample Form 7004 PDF using IRS-style AcroForm
 * field names so users and AI builders can test PDF upload & extraction live.
 */
export async function generateSampleForm7004Pdf(
  sample: Partial<NormalizedForm7004Fields> = {}
): Promise<Uint8Array> {
  const data: NormalizedForm7004Fields = {
    ...SAMPLE_FORM_7004_JSON,
    ...sample,
    address: {
      ...SAMPLE_FORM_7004_JSON.address,
      ...(sample.address ?? {}),
    },
  };

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontMono = await pdfDoc.embedFont(StandardFonts.Courier);

  const ink = rgb(0.07, 0.07, 0.07);
  const muted = rgb(0.4, 0.4, 0.4);
  const accent = rgb(0.12, 0.42, 0.31);
  const line = rgb(0.85, 0.85, 0.85);

  // Header
  page.drawText("Form 7004 (Sample Fillable PDF for TaxHoss Ingestion Testing)", {
    x: 48,
    y: 744,
    size: 13,
    font: fontBold,
    color: ink,
  });
  page.drawText(
    "Application for Automatic Extension of Time To File Certain Business Income Tax Returns",
    { x: 48, y: 726, size: 9.5, font: fontRegular, color: muted }
  );
  page.drawLine({
    start: { x: 48, y: 716 },
    end: { x: 564, y: 716 },
    thickness: 1,
    color: line,
  });

  const form = pdfDoc.getForm();

  function addField(
    name: string,
    label: string,
    value: string,
    x: number,
    y: number,
    width: number
  ) {
    page.drawText(label, { x, y: y + 26, size: 8.5, font: fontBold, color: muted });
    const field = form.createTextField(name);
    field.setText(value);
    field.addToPage(page, {
      x,
      y,
      width,
      height: 20,
      borderColor: line,
      borderWidth: 1,
    });
  }

  // Uses official IRS f7004.pdf AcroForm names so the exact same parser handles IRS PDFs
  addField("topmostSubform[0].Page1[0].f1_1[0]", "Name of Business (Legal Name on CP 575)", data.entity_name, 48, 668, 340);
  addField("topmostSubform[0].Page1[0].f1_2[0]", "Identifying Number (EIN)", data.ein, 404, 668, 160);
  addField("topmostSubform[0].Page1[0].f1_3[0]", "Number, street, and room or suite no.", data.address.street, 48, 616, 516);
  addField(
    "topmostSubform[0].Page1[0].f1_4[0]",
    "City or town, state, and ZIP code",
    `${data.address.city}, ${data.address.state} ${data.address.zip}`,
    48,
    564,
    516
  );

  page.drawText("Part I — Automatic Extension for Certain Business Income Tax Returns", {
    x: 48,
    y: 526,
    size: 10.5,
    font: fontBold,
    color: accent,
  });
  addField(
    "topmostSubform[0].Page1[0].f1_5[0]",
    "Line 1 — Enter the form code for the return listed below (09=1065, 25=1120-S, 12=1120)",
    data.form_code,
    48,
    476,
    120
  );

  page.drawText("Part II — All Filers Must Complete This Part", {
    x: 48,
    y: 438,
    size: 10.5,
    font: fontBold,
    color: accent,
  });
  addField("topmostSubform[0].Page1[0].f1_9[0]", "Line 5a — Calendar Tax Year", String(data.tax_year), 48, 388, 140);
  addField("topmostSubform[0].Page1[0].f1_22[0]", "Line 6 — Tentative Total Tax (USD)", String(data.tentative_tax_usd), 208, 388, 165);
  addField("topmostSubform[0].Page1[0].f1_23[0]", "Line 7 — Total Payments & Credits (USD)", String(data.payments_and_credits_usd), 392, 388, 172);
  addField("receipt_email", "Confirmation Email (Optional TaxHoss Field)", data.receipt_email, 48, 332, 325);

  page.drawText("SAMPLE TEST DOCUMENT — Generated by TaxHoss.com for PDF Ingestion Testing.", {
    x: 48,
    y: 80,
    size: 8.5,
    font: fontMono,
    color: muted,
  });

  return pdfDoc.save();
}

export interface SandboxReceiptPdfInput {
  filingId: string;
  authorizationId: string;
  consentedAt: string;
  signerName: string;
  entityName: string;
  einMasked: string;
  derivedNameControl: string;
  formCode: Form7004Code;
  formLabel: string;
  taxYear: number;
  originalDueDate: string | null;
  extendedDueDate: string | null;
  addressLine: string;
  receiptEmail: string;
  irsSubmissionId: string | null;
  status: string;
}

/**
 * Generates a clean TaxHoss Sandbox Form 7004 Filing Summary & Authorization Receipt PDF.
 */
export async function generateSandboxReceiptPdf(
  input: SandboxReceiptPdfInput
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontMono = await pdfDoc.embedFont(StandardFonts.Courier);

  const ink = rgb(0.07, 0.07, 0.07);
  const muted = rgb(0.38, 0.38, 0.38);
  const accent = rgb(0.12, 0.42, 0.31);
  const amber = rgb(0.65, 0.38, 0.04);
  const line = rgb(0.86, 0.86, 0.86);

  // Header
  page.drawText("TaxHoss.com — Form 7004 Authorization & Sandbox Receipt", {
    x: 48,
    y: 744,
    size: 14,
    font: fontBold,
    color: ink,
  });
  page.drawText(
    "SANDBOX PREVIEW — NOT TRANSMITTED TO IRS (PENDING IRS MEF CERTIFICATION)",
    { x: 48, y: 724, size: 9, font: fontBold, color: amber }
  );
  page.drawLine({
    start: { x: 48, y: 712 },
    end: { x: 564, y: 712 },
    thickness: 1,
    color: line,
  });

  const rows: Array<[string, string]> = [
    ["Filing ID", input.filingId],
    ["Authorization ID", input.authorizationId],
    ["Simulated Status", input.status],
    ["Simulated IRS Submission ID", input.irsSubmissionId ?? "N/A"],
    ["Legal Business Name", input.entityName],
    ["EIN (Masked)", input.einMasked],
    ["4-Char IRS Name Control", input.derivedNameControl],
    ["Form 7004 Part I Code", `${input.formCode} — ${input.formLabel}`],
    ["Tax Year", String(input.taxYear)],
    ["Original Due Date", input.originalDueDate ?? "N/A"],
    ["Extended Due Date", input.extendedDueDate ?? "N/A"],
    ["Mailing Address", input.addressLine],
    ["Line 8 Balance Due", "$0.00 (Federal $0 Balance-Due Extension)"],
    ["Confirmation Email", input.receiptEmail],
    ["Authorized By", input.signerName],
    ["IRC §7216 Consent Timestamp", input.consentedAt],
  ];

  let y = 682;
  for (const [label, value] of rows) {
    page.drawText(label, { x: 48, y, size: 9.5, font: fontBold, color: muted });
    page.drawText(value.slice(0, 62), {
      x: 230,
      y,
      size: 9.5,
      font: fontMono,
      color: ink,
    });
    y -= 24;
    page.drawLine({
      start: { x: 48, y: y + 14 },
      end: { x: 564, y: y + 14 },
      thickness: 0.5,
      color: line,
    });
  }

  page.drawText("Statutory Disclosures & Consent Summary", {
    x: 48,
    y: y - 16,
    size: 10.5,
    font: fontBold,
    color: accent,
  });
  const disclosureLines = [
    "1. IRC §7701(a)(36): TaxHoss.com operates strictly as a self-file mechanical validation and",
    "   electronic transmission utility and does not provide individualized tax or legal advice.",
    "2. IRC §7216 Consent: Taxpayer explicitly reviewed and authorized electronic formatting and",
    "   transmission of Form 7004 on TaxHoss.com. Data is never used to train third-party AI models.",
    "3. IRS Pub. 3112 Notice: This receipt was generated in Sandbox Mode. Zero fees were charged",
    "   and no live filing was transmitted to the IRS.",
  ];
  let dy = y - 36;
  for (const dl of disclosureLines) {
    page.drawText(dl, { x: 48, y: dy, size: 8.5, font: fontRegular, color: muted });
    dy -= 14;
  }

  return pdfDoc.save();
}
