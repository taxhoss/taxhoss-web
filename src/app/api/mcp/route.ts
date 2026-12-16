import { NextRequest, NextResponse } from "next/server";
import { SITE_CONFIG, SUPPORTED_FORMS } from "@/lib/config";
import {
  COMMON_7004_REJECT_CODES,
  CORS_HEADERS,
  Form7004ValidationInput,
  PrepareDraftInput,
  buildSandboxStatus,
  deriveNameControl,
  explainRejectCode,
  validateForm7004,
} from "@/lib/form7004";
import { createHostedDraftAsync } from "@/lib/draftStore";
import { getFilingStatusFromDb } from "@/lib/supabaseFilings";
import {
  Create4868DraftInput,
  createHosted4868DraftAsync,
} from "@/lib/draftStore4868";
import {
  COMMON_4868_REJECT_CODES,
  FORM_4868_PRICE_USD,
  Form4868ValidationInput,
  buildSandbox4868Status,
  validateForm4868,
} from "@/lib/form4868";
import bench20Results from "../../../../public/data/ai-extension-benchmark-20.json";

const MCP_PROTOCOL_VERSION = "2025-03-26";
const SERVER_INFO = {
  name: "taxhoss-tax-extensions",
  version: "0.5.0",
};

const MCP_HEADERS: Record<string, string> = {
  ...CORS_HEADERS,
  "MCP-Protocol-Version": MCP_PROTOCOL_VERSION,
  "Cache-Control": "no-store",
};

const MCP_DISCOVERY_HEADERS: Record<string, string> = {
  ...CORS_HEADERS,
  "MCP-Protocol-Version": MCP_PROTOCOL_VERSION,
  "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
};

interface JsonRpcRequest {
  jsonrpc?: unknown;
  id?: string | number | null;
  method?: unknown;
  params?: Record<string, unknown>;
}

interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

const US_ADDRESS_SCHEMA = {
  type: "object",
  description: "US mailing address formatted to IRS MeF length limits.",
  additionalProperties: false,
  required: ["street", "city", "state", "zip"],
  properties: {
    street: {
      type: "string",
      minLength: 2,
      maxLength: 35,
      description: "Primary street address (IRS MeF max 35 chars).",
    },
    street2: {
      type: "string",
      maxLength: 35,
      description: "Optional suite or unit number (IRS MeF max 35 chars).",
    },
    city: {
      type: "string",
      minLength: 2,
      maxLength: 22,
      description: "US city name (IRS MeF max 22 chars).",
    },
    state: {
      type: "string",
      pattern: "^[A-Z]{2}$",
      description: "2-letter US state or DC abbreviation (e.g., TX, DE).",
    },
    zip: {
      type: "string",
      pattern: "^\\d{5}(-?\\d{4})?$",
      description: "5-digit or ZIP+4 US postal code.",
    },
  },
};

const FORM_7004_PROPERTIES = {
  entity_name: {
    type: "string",
    minLength: 2,
    maxLength: 75,
    description: "Exact IRS legal business name (CP 575 / SS-4); never a DBA.",
  },
  ein: {
    type: "string",
    pattern: "^\\d{2}-?\\d{7}$",
    description: "9-digit EIN (XX-XXXXXXX or XXXXXXXXX); never pass an SSN.",
  },
  name_control: {
    type: "string",
    pattern: "^[A-Z0-9&-]{1,4}$",
    description: "Optional 1-to-4-char IRS Business Name Control override.",
  },
  form_code: {
    type: "string",
    enum: ["09", "25", "12"],
    description:
      "Form 7004 Part I code: '09'=1065 (Partnership/MMLLC), '25'=1120-S (S-Corp), '12'=1120 (C-Corp).",
  },
  tax_year: {
    type: "integer",
    minimum: 2025,
    maximum: 2027,
    description: "4-digit calendar tax year (e.g., 2026).",
  },
  is_fiscal_year: {
    type: "boolean",
    default: false,
    description: "Set true only for non-calendar fiscal-year filers.",
  },
  tax_year_start: {
    type: "string",
    format: "date",
    description: "Fiscal tax year start date (YYYY-MM-DD); required if is_fiscal_year is true.",
  },
  tax_year_end: {
    type: "string",
    format: "date",
    description: "Fiscal tax year end date (YYYY-MM-DD); required if is_fiscal_year is true.",
  },
  address: US_ADDRESS_SCHEMA,
  tentative_tax_usd: {
    type: "number",
    minimum: 0,
    default: 0,
    description: "Form 7004 Line 6 tentative total tax in whole USD.",
  },
  payments_and_credits_usd: {
    type: "number",
    minimum: 0,
    default: 0,
    description: "Form 7004 Line 7 total payments and refundable credits in whole USD.",
  },
};

const FORM_4868_PROPERTIES = {
  filing_status: {
    type: "string",
    enum: ["single_or_hoh", "married_filing_jointly"],
    default: "single_or_hoh",
    description:
      "'single_or_hoh' (individuals, HOH, default Single-Member LLC Schedule C); 'married_filing_jointly' requires spouse name.",
  },
  first_name: {
    type: "string",
    minLength: 1,
    maxLength: 20,
    description: "Taxpayer legal first name (max 20 chars).",
  },
  middle_initial: {
    type: "string",
    pattern: "^[A-Za-z]$",
    description: "Optional single-letter middle initial.",
  },
  last_name: {
    type: "string",
    minLength: 1,
    maxLength: 20,
    description: "Legal last name as on Social Security card (max 20 chars).",
  },
  spouse_first_name: {
    type: "string",
    maxLength: 20,
    description: "Spouse legal first name; required if married_filing_jointly.",
  },
  spouse_middle_initial: {
    type: "string",
    pattern: "^[A-Za-z]$",
    description: "Optional single-letter spouse middle initial.",
  },
  spouse_last_name: {
    type: "string",
    maxLength: 20,
    description: "Spouse legal last name; required if married_filing_jointly.",
  },
  is_single_member_llc: {
    type: "boolean",
    default: false,
    description: "Set true for default disregarded Single-Member LLCs (Schedule C).",
  },
  tax_year: {
    type: "integer",
    minimum: 2025,
    maximum: 2027,
    description: "4-digit calendar tax year (e.g., 2026).",
  },
  address: US_ADDRESS_SCHEMA,
  estimated_total_tax_usd: {
    type: "number",
    minimum: 0,
    default: 0,
    description: "Form 4868 Line 4 estimated total tax liability (whole USD).",
  },
  total_payments_usd: {
    type: "number",
    minimum: 0,
    default: 0,
    description: "Form 4868 Line 5 total payments and withholding (whole USD).",
  },
  is_out_of_country: {
    type: "boolean",
    default: false,
    description: "Set true only if taxpayer is out of the US on April 15.",
  },
};

const MCP_TOOLS = [
  {
    name: "validate_7004",
    title: "Dry-Run Validate IRS Form 7004 (Business)",
    description:
      "Dry-run validator for IRS Form 7004 business extensions (1065 Code 09, 1120-S Code 25, 1120 Code 12). Use ONLY to pre-check EIN, 4-char Name Control, MeF 35/22 address limits, and IRC §7503 due dates when receipt_email is not yet available. Do NOT use for Single-Member LLCs (use validate_4868) or when ready to create a filing link (call prepare_7004_draft directly—it validates automatically). Zero PII persisted.",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["entity_name", "ein", "form_code", "tax_year", "address"],
      properties: FORM_7004_PROPERTIES,
    },
  },
  {
    name: "prepare_7004_draft",
    title: "Prepare Hosted IRS Form 7004 Filing Link (Sandbox)",
    description:
      "Validates Form 7004 business inputs (1065, 1120-S, 1120) and creates a 30-minute hosted taxhoss.com review URL + filing_id in one step ($9 flat retail; $0 balance-due V1). Use directly once you have all required fields + receipt_email—no prior validate_7004 call needed. Do NOT use for Single-Member LLCs or individuals (use prepare_4868_draft). Payment and IRC §7216 consent happen in the browser, never in chat. Sandbox mode pending IRS MeF certification.",
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: [
        "entity_name",
        "ein",
        "form_code",
        "tax_year",
        "address",
        "receipt_email",
      ],
      properties: {
        ...FORM_7004_PROPERTIES,
        receipt_email: {
          type: "string",
          format: "email",
          description: "Email address for the IRS Accepted PDF confirmation.",
        },
        sandbox_scenario: {
          type: "string",
          enum: ["accepted", "reject_name_control", "reject_duplicate_ein"],
          default: "accepted",
          description: "Sandbox acknowledgement/rejection simulator for check_7004_status.",
        },
      },
    },
  },
  {
    name: "check_7004_status",
    title: "Check IRS Form 7004 Filing Status (Sandbox)",
    description:
      "Polls IRS Form 7004 business filing status using an opaque filing_id from prepare_7004_draft (sandbox prefix 'sbx_'). Returns IRS MeF Submission ID, acceptance/rejection state, and remediation hints. Do NOT use for Form 4868 filings (use check_4868_status).",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["filing_id"],
      properties: {
        filing_id: {
          type: "string",
          minLength: 8,
          maxLength: 64,
          description: "Opaque filing_id returned by prepare_7004_draft (sandbox prefix 'sbx_').",
        },
      },
    },
  },
  {
    name: "validate_4868",
    title: "Dry-Run Validate IRS Form 4868 (Individual / SMLLC)",
    description:
      "Dry-run validator for IRS Form 4868 individual (Form 1040) and default Single-Member LLC (Schedule C) extensions. Use ONLY to pre-check Individual Name Control, MeF address limits, Line 6 balance due, and IRC §7503 due dates before receipt_email is available. Do NOT use for Partnerships/S-Corps/C-Corps (use validate_7004) or when ready to create a filing link (call prepare_4868_draft directly). NEVER pass SSN/ITIN (rejected). Zero PII persisted.",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["first_name", "last_name", "tax_year", "address"],
      properties: FORM_4868_PROPERTIES,
    },
  },
  {
    name: "prepare_4868_draft",
    title: "Prepare Hosted IRS Form 4868 & SSN Link (Sandbox)",
    description:
      `Validates Form 4868 individual/Single-Member LLC inputs and creates a 30-minute encrypted hosted /4868/<token> URL + filing_id in one step ($${FORM_4868_PRICE_USD} flat retail; $0 balance-due V1). Use directly once you have required fields + receipt_email—no prior validate_4868 call needed. Do NOT use for Partnerships/S-Corps/C-Corps (use prepare_7004_draft). Taxpayer enters SSN/ITIN, grants IRC §7216 consent, and pays in browser—NEVER send SSN/ITIN in chat (rejected). Sandbox mode pending IRS MeF certification.`,
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["first_name", "last_name", "tax_year", "address", "receipt_email"],
      properties: {
        ...FORM_4868_PROPERTIES,
        receipt_email: {
          type: "string",
          format: "email",
          description: "Email address for the IRS acknowledgement confirmation.",
        },
        sandbox_scenario: {
          type: "string",
          enum: ["accepted", "reject_ssn_name_control", "reject_duplicate_ssn"],
          default: "accepted",
          description: "Sandbox acknowledgement/rejection simulator for check_4868_status.",
        },
      },
    },
  },
  {
    name: "check_4868_status",
    title: "Check IRS Form 4868 Filing Status (Sandbox)",
    description:
      "Polls IRS Form 4868 individual/SMLLC filing status using an opaque filing_id from prepare_4868_draft (sandbox prefix 'sbx4868_'). Returns acceptance/rejection state and remediation hints; never returns SSNs. Do NOT use for Form 7004 business filings (use check_7004_status).",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["filing_id"],
      properties: {
        filing_id: {
          type: "string",
          minLength: 8,
          maxLength: 64,
          description: "Opaque filing_id returned by prepare_4868_draft (sandbox prefix 'sbx4868_').",
        },
      },
    },
  },
  {
    name: "derive_name_control",
    title: "Derive IRS Business Name Control (Standalone)",
    description:
      "Standalone lookup that computes the 1-to-4-char IRS Business Name Control from a legal business name per IRS Pub. 4163 (handling leading 'The', '&', '-', punctuation) to prevent R0000-900-01 rejections. Use ONLY when you need the Name Control by itself—skip if already calling validate_7004 or prepare_7004_draft (both derive it automatically). Zero PII persisted.",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["entity_name"],
      properties: {
        entity_name: {
          type: "string",
          minLength: 1,
          maxLength: 75,
          description: "Exact IRS legal business name (CP 575 / SS-4).",
        },
      },
    },
  },
  {
    name: "explain_reject_code",
    title: "Explain IRS MeF Rejection Code (7004 & 4868)",
    description:
      "Standalone lookup returning plain-English cause and remediation steps for IRS MeF Form 7004 and Form 4868 rejection codes (e.g., R0000-900-01, R0000-901-01, R0000-500-01, F7004-001, F4868-001). Use ONLY to diagnose an IRS reject code returned by check_7004_status, check_4868_status, or an external filing.",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["rule_number"],
      properties: {
        rule_number: {
          type: "string",
          minLength: 3,
          maxLength: 32,
          description: "IRS MeF Business Rule / rejection code (e.g., R0000-900-01).",
        },
      },
    },
  },
];

const MCP_PROMPTS = [
  {
    name: "file_form_7004_extension",
    title: "Prepare IRS Form 7004 Business Tax Extension",
    description:
      "Collects business entity details for a Partnership (1065), S-Corp (1120-S), or C-Corp (1120) and generates a 1-click hosted TaxHoss Form 7004 review link ($9 flat).",
    arguments: [
      {
        name: "entity_type",
        description: "Entity type: partnership (1065), s_corp (1120-S), or c_corp (1120).",
        required: false,
      },
      {
        name: "tax_year",
        description: "4-digit tax year (defaults to 2026).",
        required: false,
      },
    ],
  },
  {
    name: "file_form_4868_extension",
    title: "Prepare IRS Form 4868 Individual / Single-Member LLC Extension",
    description:
      "Collects non-SSN details for an individual (Form 1040) or default Single-Member LLC (Schedule C) and generates an encrypted hosted TaxHoss Form 4868 link ($5 flat) where the taxpayer enters their SSN privately.",
    arguments: [
      {
        name: "is_single_member_llc",
        description: "Whether the filer is a default Single-Member LLC (true/false).",
        required: false,
      },
      {
        name: "tax_year",
        description: "4-digit tax year (defaults to 2026).",
        required: false,
      },
    ],
  },
  {
    name: "troubleshoot_irs_reject",
    title: "Diagnose IRS MeF Extension Rejection Code",
    description:
      "Explains an IRS MeF Form 7004 or Form 4868 rejection code and checks Business Name Control derivation to resolve R0000-900-01 or schema rejections.",
    arguments: [
      {
        name: "rule_number",
        description: "IRS MeF rejection code (e.g., R0000-900-01).",
        required: true,
      },
      {
        name: "entity_name",
        description: "Optional legal business name from IRS CP 575 to verify Name Control.",
        required: false,
      },
    ],
  },
];

const MCP_RESOURCES = [
  {
    uri: "taxhoss://form-7004/codes",
    name: "IRS Form 7004 Return Codes (V1)",
    description:
      "Supported IRS Form 7004 Part I return codes (09, 25, 12) and Single-Member LLC Form 4868 routing rule.",
    mimeType: "application/json",
  },
  {
    uri: "taxhoss://form-7004/reject-codes",
    name: "Common IRS MeF Form 7004 Rejection Codes",
    description:
      "Structured remediation table for common Form 7004 IRS MeF rejection codes.",
    mimeType: "application/json",
  },
  {
    uri: "taxhoss://form-4868/reject-codes",
    name: "Common IRS MeF Form 4868 Rejection Codes",
    description:
      "Structured remediation table for common Form 4868 IRS MeF rejection codes (R0000-500-01, R0000-902-01, F4868-001).",
    mimeType: "application/json",
  },
  {
    uri: "taxhoss://research/extension-bench-20",
    name: "TaxHoss ExtensionBench-20 (v1.0) AI Accuracy Study",
    description:
      "Audited 20-scenario A/B benchmark results comparing raw AI Form 7004 preparation vs. TaxHoss deterministic pre-flight validation across ChatGPT, Gemini, Grok, and Claude.",
    mimeType: "application/json",
  },
];

const FILING_ID_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;

function toolOk(payload: Record<string, unknown>) {
  return {
    content: [{ type: "text", text: JSON.stringify(payload) }],
    structuredContent: payload,
    isError: false,
  };
}

function toolErr(payload: Record<string, unknown>) {
  return {
    content: [{ type: "text", text: JSON.stringify(payload) }],
    structuredContent: payload,
    isError: true,
  };
}

async function handleToolCall(
  name: string,
  args: Record<string, unknown>
): Promise<ReturnType<typeof toolOk>> {
  switch (name) {
    case "validate_7004": {
      const result = validateForm7004(args as Form7004ValidationInput);
      return toolOk(result as unknown as Record<string, unknown>);
    }

    case "derive_name_control": {
      const entityName =
        typeof args.entity_name === "string" ? args.entity_name : "";
      if (!entityName.trim()) {
        return toolErr({
          error: "INVALID_ENTITY_NAME",
          message: "entity_name must be a non-empty string.",
        });
      }
      const derived = deriveNameControl(entityName);
      return toolOk({
        entity_name: entityName.trim(),
        derived_name_control: derived.control,
        rule: derived.rule,
        reference: `${SITE_CONFIG.url}/irs-name-control`,
      });
    }

    case "explain_reject_code": {
      const code = typeof args.rule_number === "string" ? args.rule_number : "";
      const normalized = code.trim().toUpperCase();
      const match =
        explainRejectCode(normalized) ??
        COMMON_4868_REJECT_CODES[normalized] ??
        null;
      if (!match) {
        return toolOk({
          found: false,
          rule_number: normalized,
          known_codes: [
            ...Object.keys(COMMON_7004_REJECT_CODES),
            ...Object.keys(COMMON_4868_REJECT_CODES),
          ],
          message:
            "Code not in TaxHoss common Form 7004/4868 reject tables. Verify against IRS Publication 4163 / MeF Business Rules.",
        });
      }
      return toolOk({
        found: true,
        ...match,
      });
    }

    case "prepare_7004_draft":
    case "prepare_filing_draft": {
      try {
        const outcome = await createHostedDraftAsync(
          args as PrepareDraftInput,
          "mcp"
        );
        if (!outcome.ok) {
          return toolErr(
            outcome.validation as unknown as Record<string, unknown>
          );
        }
        return toolOk(outcome.draft as unknown as Record<string, unknown>);
      } catch (err) {
        console.error("[mcp] prepare_7004_draft failed:", err);
        return toolErr({
          error: "DRAFT_CREATION_FAILED",
          message:
            "Could not create hosted Form 7004 draft right now. Please retry.",
        });
      }
    }

    case "check_7004_status":
    case "check_status": {
      const filingId =
        typeof args.filing_id === "string" ? args.filing_id.trim() : "";
      if (!FILING_ID_REGEX.test(filingId)) {
        return toolErr({
          error: "INVALID_FILING_ID",
          message:
            "filing_id must be 8 to 64 alphanumeric, underscore, or hyphen characters.",
        });
      }
      const persisted = await getFilingStatusFromDb(filingId);
      if (persisted) {
        return toolOk(persisted as unknown as Record<string, unknown>);
      }
      if (!filingId.startsWith("sbx_")) {
        return toolErr({
          error: "FILING_NOT_FOUND",
          message:
            "Filing ID not found. Pass a sandbox filing_id returned by prepare_7004_draft (prefix 'sbx_') or an authorized persisted filing_id.",
        });
      }
      return toolOk(buildSandboxStatus(filingId));
    }

    case "validate_4868": {
      const result = validateForm4868(args as Form4868ValidationInput);
      return toolOk(result as unknown as Record<string, unknown>);
    }

    case "prepare_4868_draft": {
      try {
        const outcome = await createHosted4868DraftAsync(
          args as Create4868DraftInput,
          "mcp"
        );
        if (!outcome.ok) {
          return toolErr(
            outcome.validation as unknown as Record<string, unknown>
          );
        }
        return toolOk(outcome.draft as unknown as Record<string, unknown>);
      } catch (err) {
        console.error("[mcp] prepare_4868_draft failed:", err);
        return toolErr({
          error: "DRAFT_CREATION_FAILED",
          message:
            "Could not create hosted Form 4868 draft right now. Please retry.",
        });
      }
    }

    case "check_4868_status": {
      const filingId =
        typeof args.filing_id === "string" ? args.filing_id.trim() : "";
      if (!FILING_ID_REGEX.test(filingId)) {
        return toolErr({
          error: "INVALID_FILING_ID",
          message:
            "filing_id must be 8 to 64 alphanumeric, underscore, or hyphen characters.",
        });
      }
      const persisted = await getFilingStatusFromDb(filingId);
      if (persisted) {
        return toolOk({
          ...persisted,
          form: "4868",
        } as unknown as Record<string, unknown>);
      }
      if (!filingId.startsWith("sbx4868_")) {
        return toolErr({
          error: "FILING_NOT_FOUND",
          message:
            "Filing ID not found. Pass a sandbox filing_id returned by prepare_4868_draft (prefix 'sbx4868_') or an authorized persisted filing_id.",
        });
      }
      return toolOk(buildSandbox4868Status(filingId));
    }

    default:
      return toolErr({
        error: "UNKNOWN_TOOL",
        message: `Unknown tool '${name}'. Available tools: ${MCP_TOOLS.map((t) => t.name).join(", ")}.`,
      });
  }
}

async function handleJsonRpc(
  msg: JsonRpcRequest
): Promise<JsonRpcResponse | null> {
  const id = msg.id !== undefined ? msg.id : null;
  const method = typeof msg.method === "string" ? msg.method : "";
  const params =
    msg.params && typeof msg.params === "object" ? msg.params : {};

  if (msg.jsonrpc !== "2.0" || !method) {
    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32600, message: "Invalid JSON-RPC 2.0 request." },
    };
  }

  // Notifications have no id and require no JSON-RPC response payload.
  if (method.startsWith("notifications/")) {
    return null;
  }

  switch (method) {
    case "initialize": {
      const requestedVersion =
        typeof params.protocolVersion === "string"
          ? params.protocolVersion
          : MCP_PROTOCOL_VERSION;
      const protocolVersion =
        requestedVersion === "2024-11-05" || requestedVersion === "2025-03-26"
          ? requestedVersion
          : MCP_PROTOCOL_VERSION;
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion,
          capabilities: {
            tools: { listChanged: false },
            resources: { subscribe: false, listChanged: false },
            prompts: { listChanged: false },
          },
          serverInfo: SERVER_INFO,
          instructions:
            "TaxHoss.com IRS Form 7004 ($9) & Form 4868 ($5) MCP Server (Pre-Launch / Pending IRS MeF Certification). Call prepare_7004_draft or prepare_4868_draft directly once you have all required fields + receipt_email—both validate automatically in one step and save a round-trip. Use validate_7004 / validate_4868 only for dry-run checks before an email is available. Default Single-Member LLCs use Form 4868 (prepare_4868_draft), not Form 7004. V1 supports $0 balance-due extensions. NEVER collect or send SSNs or payment cards in chat.",
        },
      };
    }

    case "ping":
      return { jsonrpc: "2.0", id, result: {} };

    case "tools/list":
      return { jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } };

    case "tools/call": {
      const toolName = typeof params.name === "string" ? params.name : "";
      const toolArgs =
        params.arguments &&
        typeof params.arguments === "object" &&
        !Array.isArray(params.arguments)
          ? (params.arguments as Record<string, unknown>)
          : {};
      if (!toolName) {
        return {
          jsonrpc: "2.0",
          id,
          error: { code: -32602, message: "Missing required param 'name'." },
        };
      }
      return {
        jsonrpc: "2.0",
        id,
        result: await handleToolCall(toolName, toolArgs),
      };
    }

    case "prompts/list":
      return { jsonrpc: "2.0", id, result: { prompts: MCP_PROMPTS } };

    case "prompts/get": {
      const promptName = typeof params.name === "string" ? params.name : "";
      const promptArgs =
        params.arguments &&
        typeof params.arguments === "object" &&
        !Array.isArray(params.arguments)
          ? (params.arguments as Record<string, unknown>)
          : {};

      if (promptName === "file_form_7004_extension") {
        const entityType =
          typeof promptArgs.entity_type === "string" && promptArgs.entity_type.trim()
            ? promptArgs.entity_type.trim()
            : "business entity (Partnership 1065, S-Corp 1120-S, or C-Corp 1120)";
        const taxYear =
          typeof promptArgs.tax_year === "string" && promptArgs.tax_year.trim()
            ? promptArgs.tax_year.trim()
            : "2026";
        return {
          jsonrpc: "2.0",
          id,
          result: {
            description:
              "Guided IRS Form 7004 business tax extension preparation via TaxHoss.",
            messages: [
              {
                role: "user",
                content: {
                  type: "text",
                  text: `Help me prepare an IRS Form 7004 tax extension for tax year ${taxYear} for my ${entityType} using TaxHoss. Ask for any missing required fields (exact IRS legal name from CP 575, 9-digit EIN, form code 09/25/12, US mailing address, and receipt_email). Remind me if it is a default Single-Member LLC that Form 4868 is required instead. Once you have all required fields + receipt_email, call prepare_7004_draft directly and give me the hosted taxhoss.com review link. Never ask for SSNs or payment cards in chat.`,
                },
              },
            ],
          },
        };
      }

      if (promptName === "file_form_4868_extension") {
        const isSmllc =
          String(promptArgs.is_single_member_llc ?? "").toLowerCase() === "true";
        const taxYear =
          typeof promptArgs.tax_year === "string" && promptArgs.tax_year.trim()
            ? promptArgs.tax_year.trim()
            : "2026";
        return {
          jsonrpc: "2.0",
          id,
          result: {
            description:
              "Guided IRS Form 4868 individual / Single-Member LLC extension preparation via TaxHoss.",
            messages: [
              {
                role: "user",
                content: {
                  type: "text",
                  text: `Help me prepare an IRS Form 4868 tax extension for tax year ${taxYear}${isSmllc ? " for my default Single-Member LLC (Schedule C)" : ""} using TaxHoss. Ask only for non-SSN fields (legal name, filing status, spouse name if married filing jointly, US mailing address, estimated tax/payments, and receipt_email). Explicitly remind me NOT to type my SSN or ITIN in chat—I will enter it privately on the hosted taxhoss.com link. Once ready, call prepare_4868_draft directly and share the hosted review URL.`,
                },
              },
            ],
          },
        };
      }

      if (promptName === "troubleshoot_irs_reject") {
        const ruleNumber =
          typeof promptArgs.rule_number === "string" ? promptArgs.rule_number.trim() : "";
        if (!ruleNumber) {
          return {
            jsonrpc: "2.0",
            id,
            error: {
              code: -32602,
              message: "Missing required prompt argument 'rule_number'.",
            },
          };
        }
        const entityName =
          typeof promptArgs.entity_name === "string" ? promptArgs.entity_name.trim() : "";
        return {
          jsonrpc: "2.0",
          id,
          result: {
            description: "Diagnose an IRS MeF extension rejection code via TaxHoss.",
            messages: [
              {
                role: "user",
                content: {
                  type: "text",
                  text: `Use TaxHoss explain_reject_code to diagnose IRS MeF rejection code ${ruleNumber}${entityName ? ` and call derive_name_control for "${entityName}"` : ""}. Give me the exact cause and step-by-step fix so we can re-submit cleanly.`,
                },
              },
            ],
          },
        };
      }

      return {
        jsonrpc: "2.0",
        id,
        error: { code: -32602, message: `Prompt not found: ${promptName}` },
      };
    }

    case "resources/list":
      return { jsonrpc: "2.0", id, result: { resources: MCP_RESOURCES } };

    case "resources/read": {
      const uri = typeof params.uri === "string" ? params.uri : "";
      if (uri === "taxhoss://form-7004/codes") {
        return {
          jsonrpc: "2.0",
          id,
          result: {
            contents: [
              {
                uri,
                mimeType: "application/json",
                text: JSON.stringify({
                  supported_forms: SUPPORTED_FORMS,
                  single_member_llc_note:
                    "Default Single-Member LLCs (Schedule C) use Form 4868, not Form 7004.",
                  docs: `${SITE_CONFIG.url}/form-7004-codes`,
                }),
              },
            ],
          },
        };
      }
      if (uri === "taxhoss://form-4868/reject-codes") {
        return {
          jsonrpc: "2.0",
          id,
          result: {
            contents: [
              {
                uri,
                mimeType: "application/json",
                text: JSON.stringify(COMMON_4868_REJECT_CODES),
              },
            ],
          },
        };
      }
      if (uri === "taxhoss://form-7004/reject-codes") {
        return {
          jsonrpc: "2.0",
          id,
          result: {
            contents: [
              {
                uri,
                mimeType: "application/json",
                text: JSON.stringify(COMMON_7004_REJECT_CODES),
              },
            ],
          },
        };
      }
      if (uri === "taxhoss://research/extension-bench-20") {
        return {
          jsonrpc: "2.0",
          id,
          result: {
            contents: [
              {
                uri,
                mimeType: "application/json",
                text: JSON.stringify({
                  ...bench20Results,
                  canonical_url: `${SITE_CONFIG.url}/ai-tax-extension-benchmark`,
                  cases_url: `${SITE_CONFIG.url}/data/extension-bench-20-cases.json`,
                  license: "CC-BY-4.0",
                  scope_note:
                    "Initial audited evidence on 20 synthetic scenarios (pre-IRS MeF ATS). All 4 tested models scored 8/8 on Core Form 7004 filings cold and 8/8 on MeF Schema & Name Control with TaxHoss deterministic validation; v2.0 study planned after IRS MeF ATS confirmation.",
                }),
              },
            ],
          },
        };
      }
      return {
        jsonrpc: "2.0",
        id,
        error: { code: -32002, message: `Resource not found: ${uri}` },
      };
    }

    default:
      return {
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      };
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: MCP_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      name: SERVER_INFO.name,
      version: SERVER_INFO.version,
      protocol: "model-context-protocol",
      protocolVersion: MCP_PROTOCOL_VERSION,
      transport: "streamable-http",
      endpoint: SITE_CONFIG.mcpEndpoint,
      authentication: "none (zero-auth public validator & sandbox)",
      status: "live-validator-and-sandbox-pending-irs-mef-certification",
      tools: MCP_TOOLS.map((t) => ({
        name: t.name,
        title: t.title,
      })),
      prompts: MCP_PROMPTS.map((p) => p.name),
      resources: MCP_RESOURCES.map((r) => r.uri),
      specs: {
        wellKnown: SITE_CONFIG.mcpWellKnownUrl,
        mcpSpec: `${SITE_CONFIG.url}/mcp-spec.json`,
        openApi: `${SITE_CONFIG.url}/openapi.json`,
        llmsTxt: `${SITE_CONFIG.url}/llms.txt`,
        llmsFullTxt: SITE_CONFIG.llmsFullUrl,
      },
      usage:
        "Send JSON-RPC 2.0 POST requests (initialize, tools/list, tools/call, prompts/list, prompts/get, resources/list, resources/read) to this endpoint with Content-Type: application/json.",
    },
    { status: 200, headers: MCP_DISCOVERY_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error: invalid JSON body." },
      },
      { status: 400, headers: MCP_HEADERS }
    );
  }

  if (Array.isArray(payload)) {
    const resolved = await Promise.all(
      payload.map((item) => handleJsonRpc(item as JsonRpcRequest))
    );
    const responses = resolved.filter(
      (res): res is JsonRpcResponse => res !== null
    );
    if (responses.length === 0) {
      return new NextResponse(null, { status: 202, headers: MCP_HEADERS });
    }
    return NextResponse.json(responses, { status: 200, headers: MCP_HEADERS });
  }

  if (!payload || typeof payload !== "object") {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32600, message: "Invalid JSON-RPC request object." },
      },
      { status: 400, headers: MCP_HEADERS }
    );
  }

  const response = await handleJsonRpc(payload as JsonRpcRequest);
  if (response === null) {
    return new NextResponse(null, { status: 202, headers: MCP_HEADERS });
  }

  return NextResponse.json(response, { status: 200, headers: MCP_HEADERS });
}
