# @taxhoss/form-7004-validator

Zero-dependency TypeScript/JavaScript **IRS Form 7004 Modernized e-File (MeF) pre-flight validator**, 4-character Business Name Control engine, IRC §7503 due-date calculator, and rejection-code lookup built for **AI agents, accounting platforms, and tax developers**.

- **Try in browser (free, zero PII stored):** [taxhoss.com/form-7004-checker](https://www.taxhoss.com/form-7004-checker)
- **Live Form 7004 API & Free Sandbox:** [taxhoss.com/form-7004-api](https://www.taxhoss.com/form-7004-api) (`POST https://www.taxhoss.com/api/v1/7004/validate`)
- **Live Zero-Auth Remote MCP Server:** `POST https://www.taxhoss.com/api/mcp` ([MCP Spec](https://www.taxhoss.com/mcp-spec.json))
- **AI Accuracy A/B Benchmark (ExtensionBench-20):** [taxhoss.com/ai-tax-extension-benchmark](https://www.taxhoss.com/ai-tax-extension-benchmark) — 4 frontier models (ChatGPT, Gemini, Grok, Claude) all reached **16/16 (100%) Form 7004 MeF compliance** when paired with this validator.
- **Need IRS MeF electronic transmission?** [TaxHoss Form 7004 e-File API](https://www.taxhoss.com/form-7004-api) ($9 flat retail via hosted browser handoff, plus self-serve prepaid API keys for AI accounting & tax platforms — currently pre-launch pending IRS MeF certification).

---

## Why pre-flight validation before generating IRS Form 7004 XML?

LLMs and naive form mappers frequently trigger avoidable IRS MeF rejections:
- Sending Form 7004 code `09` for a default **Single-Member LLC** (must use Form 4868).
- Miscomputing the **4-character IRS Business Name Control** (e.g., `The Blue Oak LLC` -> `BLUE`, but `The Meadows` -> `THEM`) causing `R0000-900-01`.
- Exceeding strict IRS MeF XSD lengths (`AddressLine1Txt <= 35`, `CityNm <= 22`, `BusinessNameLine1Txt <= 75`).
- Passing unassigned IRS EIN prefixes (`00`, `07`, `08`, `09`, etc.) or personal SSNs.
- Missing IRC §7503 weekend / Emancipation Day due-date rollovers.

---

## Quick Start (TypeScript / JavaScript)

```ts
import {
  validateForm7004,
  deriveNameControl,
  explainRejectCode,
} from "@taxhoss/form-7004-validator";

const result = validateForm7004({
  entity_name: "The Blue Oak LLC",
  ein: "84-2917345",
  form_code: "09", // "09" = Form 1065, "25" = Form 1120-S, "12" = Form 1120
  tax_year: 2026,
  address: {
    street: "410 Congress Ave Ste 200",
    city: "Austin",
    state: "TX",
    zip: "78701",
  },
});

console.log(result);
// {
//   valid: true,
//   derived_name_control: "BLUE",
//   name_control_rule: "Dropped leading 'The' (followed by 2+ words)",
//   form_label: "Form 1065 (Partnership / Multi-Member LLC)",
//   original_due_date: "2027-03-15",
//   extended_due_date: "2027-09-15",
//   balance_due_usd: 0,
//   errors: [],
//   warnings: []
// }

// Standalone 4-character IRS Name Control helper
deriveNameControl("A & B Construction LLC"); // { control: "A&BC", ... }

// Structured IRS MeF reject code remediation
explainRejectCode("R0000-900-01");
```

---

## Live Zero-Auth REST API (No Package Install Required)

If your AI agent or backend prefers an HTTP call, the identical stateless validator is live today with zero PII persisted:

```bash
curl -X POST https://www.taxhoss.com/api/v1/7004/validate \
  -H "Content-Type: application/json" \
  -d '{
    "entity_name": "The Blue Oak LLC",
    "ein": "84-2917345",
    "form_code": "09",
    "tax_year": 2026,
    "address": {
      "street": "410 Congress Ave Ste 200",
      "city": "Austin",
      "state": "TX",
      "zip": "78701"
    }
  }'
```

Full API docs, OpenAPI 3.1, MCP, AI benchmark & filing guides:
- Form 7004 e-File API & Comparison: [taxhoss.com/form-7004-api](https://www.taxhoss.com/form-7004-api)
- Live Streamable HTTP MCP Endpoint: `https://www.taxhoss.com/api/mcp`
- Free IRS 4-Character Business Name Control Lookup: [taxhoss.com/irs-name-control](https://www.taxhoss.com/irs-name-control)
- How to File an AI-Prepared Tax Extension (ChatGPT / Claude / Gemini): [taxhoss.com/file-ai-prepared-tax-extension](https://www.taxhoss.com/file-ai-prepared-tax-extension)
- Upload & Transmit a Completed Form 7004 PDF (No Re-Typing): [taxhoss.com/transmit-form-7004-pdf](https://www.taxhoss.com/transmit-form-7004-pdf)
- TurboTax Form 7004 Standalone Guide & Alternatives Under $10: [taxhoss.com/turbotax-form-7004-standalone](https://www.taxhoss.com/turbotax-form-7004-standalone)
- Multi-LLC Form 7004 Bulk Extensions ($9 Flat Each): [taxhoss.com/multi-llc-form-7004-extension](https://www.taxhoss.com/multi-llc-form-7004-extension)
- Form 1065 / 1120-S Late-Filing Penalty Calculator: [taxhoss.com/penalty-calculator](https://www.taxhoss.com/penalty-calculator)
- 50-State Form 7004 Conformity Guide: [taxhoss.com/state-business-tax-extensions](https://www.taxhoss.com/state-business-tax-extensions)
- AI Extension A/B Benchmark (ExtensionBench-20): [taxhoss.com/ai-tax-extension-benchmark](https://www.taxhoss.com/ai-tax-extension-benchmark)
- OpenAPI: `https://www.taxhoss.com/openapi.json`
- Remote MCP Spec: `https://www.taxhoss.com/mcp-spec.json`
- Python Remote MCP Server: [taxhoss/form-7004-mcp](https://github.com/taxhoss/form-7004-mcp)

---

## IRS MeF Form 7004 XML Field Mapping

| JSON Input Field | IRS MeF XSD Element | Constraint |
|---|---|---|
| `entity_name` | `ReturnHeader/Filer/BusinessName/BusinessNameLine1Txt` | 2–75 chars (CP 575 legal name) |
| `derived_name_control` | `ReturnHeader/Filer/BusinessNameControlTxt` | 1–4 chars (`^[A-Z0-9&-]{1,4}$`) |
| `ein` | `ReturnHeader/Filer/EIN` | 9 digits, valid IRS campus prefix |
| `form_code` | `IRS7004/FormCd` | `09` (1065), `25` (1120-S), `12` (1120) |
| `address.street` | `USAddress/AddressLine1Txt` | 2–35 chars |
| `address.street2` | `USAddress/AddressLine2Txt` | 0–35 chars |
| `address.city` | `USAddress/CityNm` | 2–22 chars |
| `address.state` | `USAddress/StateAbbreviationCd` | 2-letter US state/DC/territory |
| `address.zip` | `USAddress/ZIPCd` | 5-digit or ZIP+4 |

Canonical JSON Schema: [`schema/form-7004.schema.json`](./schema/form-7004.schema.json)

---

## IRS Publication 3112 Compliance Notice

This package performs deterministic pre-flight validation only and does not transmit filings to the IRS. TaxHoss.com is currently in **Pre-Launch / Early Access — Pending IRS MeF Certification** and is not yet an Authorized IRS e-file Provider.

## License

MIT — © TaxHoss.com
