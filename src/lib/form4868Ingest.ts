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
import {
  FORM_4868_PRICE_USD,
  Form4868FilingStatus,
  Form4868ValidationInput,
} from "@/lib/form4868";

export type Form4868IngestionSource =
  | "pdf_acroform"
  | "pdf_text"
  | "json"
  | "manual";

export interface Extracted4868Field {
  field: string;
  label: string;
  value: string;
  origin: string;
}

export interface NormalizedForm4868Fields {
  filing_status: Form4868FilingStatus;
  first_name: string;
  middle_initial: string;
  last_name: string;
  spouse_first_name: string;
  spouse_middle_initial: string;
  spouse_last_name: string;
  is_single_member_llc: boolean;
  tax_year: number;
  address: {
    street: string;
    street2: string;
    city: string;
    state: string;
    zip: string;
  };
  estimated_total_tax_usd: number;
  total_payments_usd: number;
  amount_paying_usd: number;
  is_out_of_country: boolean;
  is_form_1040nr_no_wages: boolean;
  receipt_email: string;
}

export interface Form4868IngestionResult {
  ok: boolean;
  source: Form4868IngestionSource;
  fileName?: string;
  fields: NormalizedForm4868Fields;
  extractedFields: Extracted4868Field[];
  warnings: string[];
  ssnStrippedCount: number;
  detectedForm7004: boolean;
  error?: string;
}

export const EMPTY_FORM_4868_FIELDS: NormalizedForm4868Fields = {
  filing_status: "single_or_hoh",
  first_name: "",
  middle_initial: "",
  last_name: "",
  spouse_first_name: "",
  spouse_middle_initial: "",
  spouse_last_name: "",
  is_single_member_llc: false,
  tax_year: 2026,
  address: {
    street: "",
    street2: "",
    city: "",
    state: "",
    zip: "",
  },
  estimated_total_tax_usd: 0,
  total_payments_usd: 0,
  amount_paying_usd: 0,
  is_out_of_country: false,
  is_form_1040nr_no_wages: false,
  receipt_email: "",
};

export const SAMPLE_FORM_4868_JSON: NormalizedForm4868Fields = {
  filing_status: "single_or_hoh",
  first_name: "Maya",
  middle_initial: "R",
  last_name: "O'Connor",
  spouse_first_name: "",
  spouse_middle_initial: "",
  spouse_last_name: "",
  is_single_member_llc: true,
  tax_year: 2026,
  address: {
    street: "742 Evergreen Ter",
    street2: "",
    city: "Portland",
    state: "OR",
    zip: "97205",
  },
  estimated_total_tax_usd: 14200,
  total_payments_usd: 14200,
  amount_paying_usd: 0,
  is_out_of_country: false,
  is_form_1040nr_no_wages: false,
  receipt_email: "maya@oconnorstudio.example",
};

export function toForm4868ValidationInput(
  fields: NormalizedForm4868Fields
): Form4868ValidationInput {
  return {
    filing_status: fields.filing_status,
    first_name: fields.first_name,
    middle_initial: fields.middle_initial || undefined,
    last_name: fields.last_name,
    spouse_first_name:
      fields.filing_status === "married_filing_jointly"
        ? fields.spouse_first_name
        : undefined,
    spouse_middle_initial:
      fields.filing_status === "married_filing_jointly" &&
      fields.spouse_middle_initial
        ? fields.spouse_middle_initial
        : undefined,
    spouse_last_name:
      fields.filing_status === "married_filing_jointly"
        ? fields.spouse_last_name
        : undefined,
    is_single_member_llc: fields.is_single_member_llc,
    tax_year: fields.tax_year,
    address: {
      street: fields.address.street,
      street2: fields.address.street2 || undefined,
      city: fields.address.city,
      state: fields.address.state.trim().toUpperCase(),
      zip: fields.address.zip,
    },
    estimated_total_tax_usd: fields.estimated_total_tax_usd,
    total_payments_usd: fields.total_payments_usd,
    amount_paying_usd: fields.amount_paying_usd,
    is_out_of_country: fields.is_out_of_country,
    is_form_1040nr_no_wages: fields.is_form_1040nr_no_wages,
  };
}

function clean(v: unknown): string {
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  if (typeof v !== "string") return "";
  return v.replace(/\s+/g, " ").trim();
}

function parseMoney(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return Math.max(0, Math.round(v));
  if (typeof v !== "string") return null;
  const s = v.replace(/[$,\s]/g, "").trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
}

function splitFullName(full: string): {
  first: string;
  middle: string;
  last: string;
} {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { first: "", middle: "", last: "" };
  if (parts.length === 1) return { first: parts[0], middle: "", last: "" };
  if (parts.length === 2) return { first: parts[0], middle: "", last: parts[1] };
  const middleCandidate = parts[1].replace(/\./g, "");
  if (middleCandidate.length === 1) {
    return {
      first: parts[0],
      middle: middleCandidate.toUpperCase(),
      last: parts.slice(2).join(" "),
    };
  }
  return {
    first: parts[0],
    middle: "",
    last: parts.slice(1).join(" "),
  };
}

function parseCityStateZip(combined: string): {
  city?: string;
  state?: string;
  zip?: string;
} {
  const s = combined.replace(/\s+/g, " ").trim();
  const match = s.match(
    /^([A-Za-z0-9 .'-]+?)[,\s]+([A-Za-z]{2})\s+(\d{5}(?:-\d{4})?)$/
  );
  if (match) {
    return {
      city: match[1].replace(/,\s*$/, "").trim(),
      state: match[2].toUpperCase(),
      zip: match[3],
    };
  }
  return {};
}

function stripFences(raw: string): string {
  const t = raw.trim();
  const m = t.match(/^```(?:json|JSON)?\s*([\s\S]*?)\s*```$/);
  return m ? m[1].trim() : t;
}

function pick(
  obj: Record<string, unknown>,
  keys: string[]
): { key: string; value: unknown } | null {
  const map = new Map<string, string>();
  for (const k of Object.keys(obj)) map.set(k.toLowerCase(), k);
  for (const candidate of keys) {
    const actual = map.get(candidate.toLowerCase());
    if (
      actual !== undefined &&
      obj[actual] !== undefined &&
      obj[actual] !== null &&
      obj[actual] !== ""
    ) {
      return { key: actual, value: obj[actual] };
    }
  }
  return null;
}

/**
 * Parses standardized or AI-generated Form 4868 JSON.
 * Automatically strips any SSN/ITIN fields so raw SSNs never flow into draft APIs.
 */
export function parseForm4868Json(
  rawText: string,
  fileName?: string
): Form4868IngestionResult {
  const fields: NormalizedForm4868Fields = {
    ...EMPTY_FORM_4868_FIELDS,
    address: { ...EMPTY_FORM_4868_FIELDS.address },
  };
  const extractedFields: Extracted4868Field[] = [];
  const warnings: string[] = [];
  let ssnStrippedCount = 0;
  let detectedForm7004 = false;

  const cleanedRaw = stripFences(rawText);
  if (!cleanedRaw) {
    return {
      ok: false,
      source: "json",
      fileName,
      fields,
      extractedFields,
      warnings,
      ssnStrippedCount,
      detectedForm7004,
      error: "JSON input is empty. Paste or upload a Form 4868 JSON payload.",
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
      ssnStrippedCount,
      detectedForm7004,
      error:
        "Could not parse JSON. Check syntax (markdown ```json fences are stripped automatically).",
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
      ssnStrippedCount,
      detectedForm7004,
      error: "Form 4868 JSON must be a top-level object.",
    };
  }

  let root = parsed as Record<string, unknown>;
  const wrapper = pick(root, ["form_4868", "form4868", "filing", "data"]);
  if (
    wrapper &&
    wrapper.value &&
    typeof wrapper.value === "object" &&
    !Array.isArray(wrapper.value)
  ) {
    root = wrapper.value as Record<string, unknown>;
  }

  // Detect Form 7004 business extension trap
  if (pick(root, ["ein", "form_code", "entity_name"])) {
    detectedForm7004 = true;
    warnings.push(
      "Detected business Form 7004 fields (EIN / form_code / entity_name). Multi-Member LLCs, Partnerships, S-Corps, and C-Corps use Form 7004 (/7004), not Form 4868."
    );
  }

  // Strip any SSN/ITIN fields cleanly
  for (const ssnKey of ["ssn", "spouse_ssn", "itin", "social_security_number"]) {
    if (pick(root, [ssnKey])) {
      ssnStrippedCount++;
    }
  }
  if (ssnStrippedCount > 0) {
    warnings.push(
      "Stripped SSN/ITIN from imported JSON for privacy. You will enter and confirm your SSN directly on the encrypted hosted /4868/<token> authorization page."
    );
  }

  // Name
  const firstMatch = pick(root, ["first_name", "taxpayer_first_name", "firstName"]);
  const lastMatch = pick(root, ["last_name", "taxpayer_last_name", "lastName"]);
  const miMatch = pick(root, ["middle_initial", "middleInitial"]);
  const fullMatch = pick(root, ["full_name", "taxpayer_name", "name"]);

  if (firstMatch) {
    fields.first_name = clean(firstMatch.value);
    extractedFields.push({
      field: "first_name",
      label: "First Name",
      value: fields.first_name,
      origin: `JSON .${firstMatch.key}`,
    });
  }
  if (miMatch) {
    fields.middle_initial = clean(miMatch.value).toUpperCase().slice(0, 1);
  }
  if (lastMatch) {
    fields.last_name = clean(lastMatch.value);
    extractedFields.push({
      field: "last_name",
      label: "Last Name",
      value: fields.last_name,
      origin: `JSON .${lastMatch.key}`,
    });
  } else if (fullMatch && !firstMatch) {
    const split = splitFullName(clean(fullMatch.value));
    fields.first_name = split.first;
    fields.middle_initial = split.middle;
    fields.last_name = split.last;
    if (split.first) {
      extractedFields.push({
        field: "first_name",
        label: "First Name",
        value: split.first,
        origin: `JSON .${fullMatch.key}`,
      });
    }
    if (split.last) {
      extractedFields.push({
        field: "last_name",
        label: "Last Name",
        value: split.last,
        origin: `JSON .${fullMatch.key}`,
      });
    }
  }

  // Filing status & spouse
  const fsMatch = pick(root, ["filing_status", "status"]);
  const spFirst = pick(root, ["spouse_first_name", "spouseFirstName"]);
  const spLast = pick(root, ["spouse_last_name", "spouseLastName"]);
  const spFull = pick(root, ["spouse_name", "spouse_full_name"]);

  if (
    (fsMatch &&
      clean(fsMatch.value).toLowerCase().includes("joint")) ||
    spFirst ||
    spLast ||
    spFull
  ) {
    fields.filing_status = "married_filing_jointly";
  }
  if (spFirst) fields.spouse_first_name = clean(spFirst.value);
  if (spLast) fields.spouse_last_name = clean(spLast.value);
  if (spFull && !spFirst) {
    const split = splitFullName(clean(spFull.value));
    fields.spouse_first_name = split.first;
    fields.spouse_middle_initial = split.middle;
    fields.spouse_last_name = split.last;
  }

  const smllcMatch = pick(root, ["is_single_member_llc", "single_member_llc", "schedule_c"]);
  if (smllcMatch) fields.is_single_member_llc = Boolean(smllcMatch.value);

  // Tax year
  const yrMatch = pick(root, ["tax_year", "calendar_year", "year"]);
  if (yrMatch) {
    const y = Number(clean(yrMatch.value));
    if (y >= 2025 && y <= 2027) {
      fields.tax_year = y;
      extractedFields.push({
        field: "tax_year",
        label: "Tax Year",
        value: String(y),
        origin: `JSON .${yrMatch.key}`,
      });
    }
  }

  // Address
  const addrWrap = pick(root, ["address", "mailing_address", "home_address"]);
  const addrObj =
    addrWrap &&
    addrWrap.value &&
    typeof addrWrap.value === "object" &&
    !Array.isArray(addrWrap.value)
      ? (addrWrap.value as Record<string, unknown>)
      : root;

  const streetM = pick(addrObj, ["street", "street1", "address_line_1", "street_address"]);
  if (streetM) {
    fields.address.street = clean(streetM.value);
    extractedFields.push({
      field: "address.street",
      label: "Street Address",
      value: fields.address.street,
      origin: `JSON .${streetM.key}`,
    });
  }
  const street2M = pick(addrObj, ["street2", "address_line_2", "apt", "unit"]);
  if (street2M) fields.address.street2 = clean(street2M.value);

  const cityM = pick(addrObj, ["city", "town"]);
  if (cityM) {
    fields.address.city = clean(cityM.value);
    extractedFields.push({
      field: "address.city",
      label: "City",
      value: fields.address.city,
      origin: `JSON .${cityM.key}`,
    });
  }
  const stateM = pick(addrObj, ["state", "state_code"]);
  if (stateM) {
    fields.address.state = clean(stateM.value).toUpperCase().slice(0, 2);
    extractedFields.push({
      field: "address.state",
      label: "State",
      value: fields.address.state,
      origin: `JSON .${stateM.key}`,
    });
  }
  const zipM = pick(addrObj, ["zip", "zip_code", "postal_code"]);
  if (zipM) {
    fields.address.zip = clean(zipM.value);
    extractedFields.push({
      field: "address.zip",
      label: "ZIP Code",
      value: fields.address.zip,
      origin: `JSON .${zipM.key}`,
    });
  }

  // Part II amounts
  const l4 = pick(root, ["estimated_total_tax_usd", "estimated_tax", "line_4", "line4"]);
  if (l4) {
    const n = parseMoney(l4.value);
    if (n !== null) {
      fields.estimated_total_tax_usd = n;
      extractedFields.push({
        field: "estimated_total_tax_usd",
        label: "Line 4 Estimated Tax",
        value: `$${n.toLocaleString("en-US")}`,
        origin: `JSON .${l4.key}`,
      });
    }
  }
  const l5 = pick(root, ["total_payments_usd", "total_payments", "payments", "line_5", "line5"]);
  if (l5) {
    const n = parseMoney(l5.value);
    if (n !== null) {
      fields.total_payments_usd = n;
      extractedFields.push({
        field: "total_payments_usd",
        label: "Line 5 Total Payments",
        value: `$${n.toLocaleString("en-US")}`,
        origin: `JSON .${l5.key}`,
      });
    }
  }

  const outM = pick(root, ["is_out_of_country", "out_of_country", "line_8"]);
  if (outM) fields.is_out_of_country = Boolean(outM.value);

  const nrM = pick(root, ["is_form_1040nr_no_wages", "form_1040nr", "line_9"]);
  if (nrM) fields.is_form_1040nr_no_wages = Boolean(nrM.value);

  const emailM = pick(root, ["receipt_email", "confirmation_email", "email"]);
  if (emailM) {
    fields.receipt_email = clean(emailM.value).toLowerCase();
    extractedFields.push({
      field: "receipt_email",
      label: "Confirmation Email",
      value: fields.receipt_email,
      origin: `JSON .${emailM.key}`,
    });
  }

  return {
    ok: true,
    source: "json",
    fileName,
    fields,
    extractedFields,
    warnings,
    ssnStrippedCount,
    detectedForm7004,
  };
}

function extractStreamLiterals(streamBytes: Uint8Array): string {
  const raw = new TextDecoder("latin1").decode(streamBytes);
  const chunks: string[] = [];
  const regex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(raw)) !== null) {
    const txt = m[1]
      .replace(/\\n/g, "\n")
      .replace(/\\\(/g, "(")
      .replace(/\\\)/g, ")")
      .replace(/\\\\/g, "\\")
      .trim();
    if (txt) chunks.push(txt);
  }
  return chunks.join("\n");
}

function extractFlattenedText(pdfDoc: PDFDocument): string {
  const out: string[] = [];
  for (const page of pdfDoc.getPages()) {
    const contents = page.node.get(PDFName.of("Contents"));
    if (!contents) continue;
    const lookedUp = pdfDoc.context.lookup(contents);
    const streams: PDFRawStream[] = [];
    if (lookedUp instanceof PDFRawStream) {
      streams.push(lookedUp);
    } else if (lookedUp instanceof PDFArray) {
      for (let i = 0; i < lookedUp.size(); i++) {
        const item = pdfDoc.context.lookup(lookedUp.get(i));
        if (item instanceof PDFRawStream) streams.push(item);
      }
    }
    for (const s of streams) {
      try {
        const decoded = decodePDFRawStream(s).decode();
        const text = extractStreamLiterals(decoded);
        if (text) out.push(text);
      } catch {
        // Ignore undecodable streams
      }
    }
  }
  return out.join("\n");
}

/**
 * Parses a completed IRS Form 4868 PDF (AcroForm fields or flattened text).
 * Automatically strips SSNs so personal SSNs are never persisted in draft links.
 */
export async function parseForm4868Pdf(
  bytes: Uint8Array,
  fileName?: string
): Promise<Form4868IngestionResult> {
  const fields: NormalizedForm4868Fields = {
    ...EMPTY_FORM_4868_FIELDS,
    address: { ...EMPTY_FORM_4868_FIELDS.address },
  };
  const extractedFields: Extracted4868Field[] = [];
  const warnings: string[] = [];
  let ssnStrippedCount = 0;
  let detectedForm7004 = false;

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
      ssnStrippedCount,
      detectedForm7004,
      error: "Could not open this PDF. Verify it is an uncorrupted Form 4868 PDF.",
    };
  }

  // Pass 1: AcroForm fields (IRS f4868.pdf + semantic AI field names)
  try {
    const form = pdfDoc.getForm();
    for (const f of form.getFields()) {
      const rawName = f.getName();
      const lower = rawName.toLowerCase();
      let val = "";
      if (f instanceof PDFTextField) val = clean(f.getText() ?? "");
      else if (f instanceof PDFDropdown) val = clean((f.getSelected() ?? []).join(" "));
      else if (f instanceof PDFRadioGroup) val = clean(f.getSelected() ?? "");
      else if (f instanceof PDFCheckBox) val = f.isChecked() ? "true" : "";
      if (!val) continue;

      // Strip SSN fields immediately
      if (
        lower.includes("ssn") ||
        lower.includes("social") ||
        /(?:^|[.\[])f1_0?[45](?:\[|$)/.test(lower) && /\d{3}-?\d{2}-?\d{4}/.test(val)
      ) {
        ssnStrippedCount++;
        continue;
      }

      if (lower.includes("first_name") || /(?:^|[.\[])f1_0?1(?:\[|$)/.test(lower)) {
        const split = val.includes(" ") ? splitFullName(val) : { first: val, middle: "", last: "" };
        fields.first_name = split.first;
        if (split.middle) fields.middle_initial = split.middle;
        if (split.last && !fields.last_name) fields.last_name = split.last;
        extractedFields.push({
          field: "first_name",
          label: "First Name",
          value: fields.first_name,
          origin: `PDF field '${rawName}'`,
        });
      } else if (lower.includes("last_name")) {
        fields.last_name = val;
        extractedFields.push({
          field: "last_name",
          label: "Last Name",
          value: val,
          origin: `PDF field '${rawName}'`,
        });
      } else if (lower.includes("spouse_first")) {
        fields.filing_status = "married_filing_jointly";
        fields.spouse_first_name = val;
      } else if (lower.includes("spouse_last")) {
        fields.filing_status = "married_filing_jointly";
        fields.spouse_last_name = val;
      } else if (lower.includes("street") || /(?:^|[.\[])f1_0?2(?:\[|$)/.test(lower)) {
        fields.address.street = val;
        extractedFields.push({
          field: "address.street",
          label: "Street Address",
          value: val,
          origin: `PDF field '${rawName}'`,
        });
      } else if (lower.includes("city_state_zip") || /(?:^|[.\[])f1_0?3(?:\[|$)/.test(lower)) {
        const parsedCsz = parseCityStateZip(val);
        if (parsedCsz.city) fields.address.city = parsedCsz.city;
        if (parsedCsz.state) fields.address.state = parsedCsz.state;
        if (parsedCsz.zip) fields.address.zip = parsedCsz.zip;
        extractedFields.push({
          field: "address.city",
          label: "City / State / ZIP",
          value: val,
          origin: `PDF field '${rawName}'`,
        });
      } else if (lower.includes("city")) {
        fields.address.city = val;
      } else if (lower.includes("state")) {
        fields.address.state = val.toUpperCase().slice(0, 2);
      } else if (lower.includes("zip")) {
        fields.address.zip = val;
      } else if (lower.includes("estimated_tax") || lower.includes("line4") || lower.includes("line_4") || /(?:^|[.\[])f1_0?6(?:\[|$)/.test(lower)) {
        const n = parseMoney(val);
        if (n !== null) {
          fields.estimated_total_tax_usd = n;
          extractedFields.push({
            field: "estimated_total_tax_usd",
            label: "Line 4 Estimated Tax",
            value: `$${n.toLocaleString("en-US")}`,
            origin: `PDF field '${rawName}'`,
          });
        }
      } else if (lower.includes("payments") || lower.includes("line5") || lower.includes("line_5") || /(?:^|[.\[])f1_0?7(?:\[|$)/.test(lower)) {
        const n = parseMoney(val);
        if (n !== null) {
          fields.total_payments_usd = n;
          extractedFields.push({
            field: "total_payments_usd",
            label: "Line 5 Total Payments",
            value: `$${n.toLocaleString("en-US")}`,
            origin: `PDF field '${rawName}'`,
          });
        }
      } else if (lower.includes("tax_year")) {
        const yr = Number(val);
        if (yr >= 2025 && yr <= 2027) fields.tax_year = yr;
      } else if (lower.includes("email")) {
        fields.receipt_email = val.toLowerCase();
        extractedFields.push({
          field: "receipt_email",
          label: "Confirmation Email",
          value: fields.receipt_email,
          origin: `PDF field '${rawName}'`,
        });
      }
    }
  } catch {
    // No AcroForm
  }

  const rawText = extractFlattenedText(pdfDoc);
  const upper = rawText.toUpperCase();
  if (upper.includes("FORM 7004") || upper.includes("CERTAIN BUSINESS INCOME TAX")) {
    detectedForm7004 = true;
  }

  if (ssnStrippedCount > 0) {
    warnings.push(
      "Stripped SSN from uploaded PDF during local parsing. Enter and confirm your SSN directly on the encrypted hosted /4868/<token> authorization page."
    );
  }

  const source: Form4868IngestionSource =
    extractedFields.length >= 2 ? "pdf_acroform" : "pdf_text";

  if (extractedFields.length === 0) {
    warnings.push(
      "No fillable Form 4868 fields were detected. Fill in the fields below or paste standardized JSON from your AI assistant."
    );
  }

  return {
    ok: true,
    source,
    fileName,
    fields,
    extractedFields,
    warnings,
    ssnStrippedCount,
    detectedForm7004,
  };
}

/**
 * Generates a realistic fillable sample Form 4868 PDF (containing zero real SSN)
 * for 1-click PDF upload & parsing tests.
 */
export async function generateSampleForm4868Pdf(
  sample: Partial<NormalizedForm4868Fields> = {}
): Promise<Uint8Array> {
  const d: NormalizedForm4868Fields = {
    ...SAMPLE_FORM_4868_JSON,
    ...sample,
    address: { ...SAMPLE_FORM_4868_JSON.address, ...(sample.address ?? {}) },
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

  page.drawText("Form 4868 (Sample Fillable PDF for TaxHoss Ingestion Testing)", {
    x: 48,
    y: 744,
    size: 13,
    font: fontBold,
    color: ink,
  });
  page.drawText(
    "Application for Automatic Extension of Time To File U.S. Individual Income Tax Return",
    { x: 48, y: 726, size: 9.5, font: fontRegular, color: muted }
  );
  page.drawLine({
    start: { x: 48, y: 716 },
    end: { x: 564, y: 716 },
    thickness: 1,
    color: line,
  });

  const form = pdfDoc.getForm();
  function addField(name: string, label: string, value: string, x: number, y: number, w: number) {
    page.drawText(label, { x, y: y + 25, size: 8.5, font: fontBold, color: muted });
    const tf = form.createTextField(name);
    tf.setText(value);
    tf.addToPage(page, { x, y, width: w, height: 20, borderColor: line, borderWidth: 1 });
  }

  addField("first_name", "Part I Line 1 — First Name", d.first_name, 48, 668, 240);
  addField("last_name", "Last Name (Social Security Card)", d.last_name, 304, 668, 260);
  addField("topmostSubform[0].Page1[0].f1_2[0]", "Home Address (number and street)", d.address.street, 48, 616, 516);
  addField(
    "topmostSubform[0].Page1[0].f1_3[0]",
    "City, town, or post office, state, and ZIP code",
    `${d.address.city}, ${d.address.state} ${d.address.zip}`,
    48,
    564,
    516
  );

  page.drawText("Part II — Individual Income Tax", {
    x: 48,
    y: 526,
    size: 10.5,
    font: fontBold,
    color: accent,
  });
  addField("tax_year", "Calendar Tax Year", String(d.tax_year), 48, 476, 120);
  addField("topmostSubform[0].Page1[0].f1_6[0]", "Line 4 — Estimate of total tax liability (USD)", String(d.estimated_total_tax_usd), 186, 476, 180);
  addField("topmostSubform[0].Page1[0].f1_7[0]", "Line 5 — Total payments (USD)", String(d.total_payments_usd), 384, 476, 180);
  addField("receipt_email", "Confirmation Email (Optional TaxHoss Field)", d.receipt_email, 48, 420, 320);

  page.drawText(
    "PRIVACY NOTE: SSN intentionally omitted from sample PDF. Enter SSN strictly on TaxHoss hosted TLS review.",
    { x: 48, y: 90, size: 8.5, font: fontMono, color: muted }
  );

  return pdfDoc.save();
}

export interface Form4868ReceiptPdfInput {
  filingId: string;
  authorizationId: string;
  consentedAt: string;
  taxpayerFullName: string;
  ssnMasked: string;
  derivedNameControl: string;
  taxYear: number;
  originalDueDate: string | null;
  extendedDueDate: string | null;
  addressLine: string;
  estimatedTotalTaxUsd: number;
  totalPaymentsUsd: number;
  balanceDueUsd: number;
  receiptEmail: string;
  irsSubmissionId: string | null;
  status: string;
}

export async function generateForm4868ReceiptPdf(
  input: Form4868ReceiptPdfInput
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

  page.drawText("TaxHoss.com — Form 4868 Authorization & Sandbox Receipt", {
    x: 48,
    y: 744,
    size: 14,
    font: fontBold,
    color: ink,
  });
  page.drawText(
    `SANDBOX PREVIEW ($${FORM_4868_PRICE_USD} FLAT AT LAUNCH) — NOT TRANSMITTED TO IRS`,
    { x: 48, y: 724, size: 9, font: fontBold, color: amber }
  );
  page.drawLine({ start: { x: 48, y: 712 }, end: { x: 564, y: 712 }, thickness: 1, color: line });

  const rows: Array<[string, string]> = [
    ["Filing ID", input.filingId],
    ["Authorization ID", input.authorizationId],
    ["Simulated Status", input.status],
    ["Simulated IRS Submission ID", input.irsSubmissionId ?? "N/A"],
    ["Taxpayer Legal Name", input.taxpayerFullName],
    ["SSN / ITIN (Masked)", input.ssnMasked],
    ["4-Char IRS Name Control", input.derivedNameControl],
    ["Tax Year", String(input.taxYear)],
    ["Original Due Date", input.originalDueDate ?? "N/A"],
    ["6-Month Extended Due Date", input.extendedDueDate ?? "N/A"],
    ["Mailing Address", input.addressLine],
    ["Line 4 Estimated Tax", `$${input.estimatedTotalTaxUsd.toLocaleString("en-US")}`],
    ["Line 5 Total Payments", `$${input.totalPaymentsUsd.toLocaleString("en-US")}`],
    ["Line 6 Balance Due", `$${input.balanceDueUsd.toLocaleString("en-US")}`],
    ["Confirmation Email", input.receiptEmail],
    ["IRC §7216 Consent Timestamp", input.consentedAt],
  ];

  let y = 682;
  for (const [label, value] of rows) {
    page.drawText(label, { x: 48, y, size: 9.5, font: fontBold, color: muted });
    page.drawText(value.slice(0, 62), { x: 230, y, size: 9.5, font: fontMono, color: ink });
    y -= 23;
    page.drawLine({ start: { x: 48, y: y + 13 }, end: { x: 564, y: y + 13 }, thickness: 0.5, color: line });
  }

  page.drawText("IRS Pub. 4557 SSN Isolation & IRC §7216 Summary", {
    x: 48,
    y: y - 14,
    size: 10.5,
    font: fontBold,
    color: accent,
  });
  const lines = [
    "1. SSN Isolation: Personal SSN/ITIN was entered strictly inside TaxHoss's TLS review boundary,",
    "   never in AI chat or MCP logs, and is masked in receipts.",
    "2. IRC §7701(a)(36): TaxHoss.com operates as a self-file transmission utility, not a paid preparer.",
    "3. IRS Pub. 3112 Notice: Generated in Sandbox Mode. Zero fees charged; nothing sent to the IRS.",
  ];
  let dy = y - 34;
  for (const l of lines) {
    page.drawText(l, { x: 48, y: dy, size: 8.5, font: fontRegular, color: muted });
    dy -= 14;
  }

  return pdfDoc.save();
}
