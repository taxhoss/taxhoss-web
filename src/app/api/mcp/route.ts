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
  version: "0.4.0",
};

const MCP_HEADERS: Record<string, string> = {
  ...CORS_HEADERS,
  "MCP-Protocol-Version": MCP_PROTOCOL_VERSION,
  "Cache-Control": "no-store",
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
      description: "Optional suite/unit number (IRS MeF max 35 chars).",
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
      description: "2-letter US state or DC abbreviation (e.g., TX, DE, CA).",
    },
    zip: {
      type: "string",
      pattern: "^\\d{5}(-?\\d{4})?$",
      description: "5-digit or ZIP+4 US postal code.",
    },
  },
};

const FORM_4868_PROPERTIES = {
  filing_status: {
    type: "string",
    enum: ["single_or_hoh", "married_filing_jointly"],
    default: "single_or_hoh",
    description:
      "'single_or_hoh' for individuals, Head of Household, and Single-Member LLC (Schedule C) filers; 'married_filing_jointly' requires spouse name fields.",
  },
  first_name: { type: "string", minLength: 1, maxLength: 20 },
  middle_initial: { type: "string", pattern: "^[A-Za-z]$" },
  last_name: {
    type: "string",
    minLength: 1,
    maxLength: 20,
    description: "Legal last name exactly as on the Social Security card.",
  },
  spouse_first_name: { type: "string", maxLength: 20 },
  spouse_middle_initial: { type: "string", pattern: "^[A-Za-z]$" },
  spouse_last_name: { type: "string", maxLength: 20 },
  is_single_member_llc: {
    type: "boolean",
    default: false,
    description:
      "True for default disregarded Single-Member LLCs reporting on Schedule C.",
  },
  tax_year: { type: "integer", minimum: 2025, maximum: 2027 },
  address: US_ADDRESS_SCHEMA,
  estimated_total_tax_usd: {
    type: "number",
    minimum: 0,
    default: 0,
    description: "Form 4868 Line 4 estimated total tax liability (whole dollars).",
  },
  total_payments_usd: {
    type: "number",
    minimum: 0,
    default: 0,
    description: "Form 4868 Line 5 total payments and withholding (whole dollars).",
  },
  is_out_of_country: { type: "boolean", default: false },
};

const MCP_TOOLS = [
  {
    name: "validate_7004",
    title: "Validate IRS Form 7004 Inputs (Live Free Endpoint)",
    description:
      "Stateless real-time validator for IRS Form 7004 business tax extensions (Form 1065 Code 09, Form 1120-S Code 25, Form 1120 Code 12). Validates EIN prefix, derives the 4-character IRS Business Name Control, checks MeF address limits (35/22), and computes exact IRC §7503 due dates. Persists ZERO PII.",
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
      properties: {
        entity_name: {
          type: "string",
          minLength: 2,
          maxLength: 75,
          description:
            "Legal business name as registered with the IRS (Form SS-4 / CP 575). Never a DBA.",
        },
        ein: {
          type: "string",
          pattern: "^\\d{2}-?\\d{7}$",
          description:
            "9-digit Employer Identification Number (XX-XXXXXXX or XXXXXXXXX). Never pass an SSN.",
        },
        name_control: {
          type: "string",
          pattern: "^[A-Z0-9&-]{1,4}$",
          description:
            "Optional 1-to-4-character IRS Business Name Control override.",
        },
        form_code: {
          type: "string",
          enum: ["09", "25", "12"],
          description:
            "IRS Form 7004 Part I code: '09' = Form 1065 (Partnership/Multi-Member LLC), '25' = Form 1120-S (S-Corp), '12' = Form 1120 (C-Corp).",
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
          description: "Set true only for non-calendar fiscal year filers.",
        },
        tax_year_start: {
          type: "string",
          format: "date",
          description: "Required when is_fiscal_year is true (YYYY-MM-DD).",
        },
        tax_year_end: {
          type: "string",
          format: "date",
          description: "Required when is_fiscal_year is true (YYYY-MM-DD).",
        },
        address: US_ADDRESS_SCHEMA,
        tentative_tax_usd: {
          type: "number",
          minimum: 0,
          default: 0,
          description: "Form 7004 Line 6 tentative total tax in USD.",
        },
        payments_and_credits_usd: {
          type: "number",
          minimum: 0,
          default: 0,
          description:
            "Form 7004 Line 7 total payments and refundable credits in USD.",
        },
      },
    },
  },
  {
    name: "derive_name_control",
    title: "Derive 4-Character IRS Business Name Control",
    description:
      "Deterministically computes the 1-to-4-character IRS Business Name Control from a legal business name per IRS Pub. 4163 rules (handling leading 'The', '&', '-', punctuation stripping) to prevent R0000-900-01 MeF rejections. Stateless and persists ZERO PII.",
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
          description:
            "Exact legal business name from IRS CP 575 or Form SS-4.",
        },
      },
    },
  },
  {
    name: "explain_reject_code",
    title: "Explain IRS Form 7004 MeF Rejection Code",
    description:
      "Returns structured cause and plain-English remediation steps for common IRS Modernized e-File (MeF) Form 7004 rejection codes (e.g., R0000-900-01, R0000-901-01, R0000-932-02, F7004-001, F7004-904) so AI agents can self-heal filings.",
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
          description:
            "IRS MeF Business Rule / rejection code (e.g., R0000-900-01).",
        },
      },
    },
  },
  {
    name: "prepare_filing_draft",
    title: "Prepare Hosted Form 7004 Review & Filing Draft (Sandbox)",
    description:
      "Prepares a 30-minute hosted Form 7004 review URL and opaque filing_id on taxhoss.com. Payment ($9 flat retail) and IRC §7216 consent occur in the taxpayer's browser, never inside AI chat. Currently runs in zero-PII sandbox mode pending IRS MeF certification.",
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
        entity_name: { type: "string", minLength: 2, maxLength: 75 },
        ein: { type: "string", pattern: "^\\d{2}-?\\d{7}$" },
        name_control: { type: "string", pattern: "^[A-Z0-9&-]{1,4}$" },
        form_code: { type: "string", enum: ["09", "25", "12"] },
        tax_year: { type: "integer", minimum: 2025, maximum: 2027 },
        is_fiscal_year: { type: "boolean", default: false },
        tax_year_start: { type: "string", format: "date" },
        tax_year_end: { type: "string", format: "date" },
        address: US_ADDRESS_SCHEMA,
        tentative_tax_usd: { type: "number", minimum: 0, default: 0 },
        payments_and_credits_usd: { type: "number", minimum: 0, default: 0 },
        receipt_email: {
          type: "string",
          format: "email",
          description:
            "Email address where the official IRS Accepted PDF confirmation will be sent.",
        },
        sandbox_scenario: {
          type: "string",
          enum: ["accepted", "reject_name_control", "reject_duplicate_ein"],
          default: "accepted",
          description:
            "Sandbox selector to simulate IRS MeF acknowledgement or rejection codes in check_status.",
        },
      },
    },
  },
  {
    name: "check_status",
    title: "Check IRS Form 7004 MeF Filing Status (Sandbox)",
    description:
      "Polls IRS Form 7004 filing status by opaque filing_id (sandbox prefix 'sbx_'), returning IRS MeF Submission ID, acceptance/rejection state, and structured remediation hints.",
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
          description: "Opaque filing_id returned by prepare_filing_draft.",
        },
      },
    },
  },
  {
    name: "validate_4868",
    title: "Validate IRS Form 4868 Inputs (Individual / Single-Member LLC)",
    description:
      "Stateless validator for IRS Form 4868 (Form 1040 individuals and default Single-Member LLCs on Schedule C). Derives the 4-character Individual Name Control, checks MeF address limits, computes Line 6 balance due, and IRC §7503 April 15 -> October 15 due dates. NEVER pass an SSN or ITIN: requests containing ssn/spouse_ssn/itin or an XXX-XX-XXXX pattern are rejected. Persists ZERO PII.",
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
    title: "Prepare Hosted Form 4868 Review & SSN Entry Link (Sandbox)",
    description:
      `Prepares a 30-minute encrypted hosted /4868/<token> URL on taxhoss.com ($${FORM_4868_PRICE_USD} flat retail at launch). The taxpayer enters their SSN/ITIN, grants IRC §7216 consent, and pays inside the hosted TLS page—never inside AI chat. Do NOT include an SSN; it will be rejected. Currently runs in zero-PII sandbox mode pending IRS MeF certification.`,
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
        },
      },
    },
  },
  {
    name: "check_4868_status",
    title: "Check IRS Form 4868 MeF Filing Status (Sandbox)",
    description:
      "Polls Form 4868 filing status by opaque filing_id (sandbox prefix 'sbx4868_'). Returns acceptance/rejection state and remediation hints. Never returns SSNs.",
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
        filing_id: { type: "string", minLength: 8, maxLength: 64 },
      },
    },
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
    content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
    structuredContent: payload,
    isError: false,
  };
}

function toolErr(payload: Record<string, unknown>) {
  return {
    content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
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
        console.error("[mcp] prepare_filing_draft failed:", err);
        return toolErr({
          error: "DRAFT_CREATION_FAILED",
          message:
            "Could not create hosted Form 7004 draft right now. Please retry.",
        });
      }
    }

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
            "Filing ID not found. Pass a sandbox filing_id returned by prepare_filing_draft (prefix 'sbx_') or an authorized persisted filing_id.",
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
          },
          serverInfo: SERVER_INFO,
          instructions:
            "TaxHoss.com IRS Form 7004 ($9) & Form 4868 ($5) MCP Server (Pre-Launch / Pending IRS MeF Certification). Use validate_7004, validate_4868, derive_name_control, and explain_reject_code live today with zero PII persisted. Default Single-Member LLCs use Form 4868 (validate_4868 / prepare_4868_draft), not Form 7004. NEVER collect or send SSNs or payment cards inside AI chat.",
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
                text: JSON.stringify(
                  {
                    supported_forms: SUPPORTED_FORMS,
                    single_member_llc_note:
                      "Default Single-Member LLCs (Schedule C) use Form 4868, not Form 7004.",
                    docs: `${SITE_CONFIG.url}/form-7004-codes`,
                  },
                  null,
                  2
                ),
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
                text: JSON.stringify(COMMON_4868_REJECT_CODES, null, 2),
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
                text: JSON.stringify(COMMON_7004_REJECT_CODES, null, 2),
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
                text: JSON.stringify(
                  {
                    ...bench20Results,
                    canonical_url: `${SITE_CONFIG.url}/ai-tax-extension-benchmark`,
                    cases_url: `${SITE_CONFIG.url}/data/extension-bench-20-cases.json`,
                    license: "CC-BY-4.0",
                    scope_note:
                      "Initial audited evidence on 20 synthetic scenarios (pre-IRS MeF ATS). All 4 tested models scored 8/8 on Core Form 7004 filings cold and 8/8 on MeF Schema & Name Control with TaxHoss deterministic validation; v2.0 study planned after IRS MeF ATS confirmation.",
                  },
                  null,
                  2
                ),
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
      resources: MCP_RESOURCES.map((r) => r.uri),
      specs: {
        wellKnown: SITE_CONFIG.mcpWellKnownUrl,
        mcpSpec: `${SITE_CONFIG.url}/mcp-spec.json`,
        openApi: `${SITE_CONFIG.url}/openapi.json`,
        llmsTxt: `${SITE_CONFIG.url}/llms.txt`,
        llmsFullTxt: SITE_CONFIG.llmsFullUrl,
      },
      usage:
        "Send JSON-RPC 2.0 POST requests (initialize, tools/list, tools/call, resources/list, resources/read) to this endpoint with Content-Type: application/json.",
    },
    { status: 200, headers: MCP_HEADERS }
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
