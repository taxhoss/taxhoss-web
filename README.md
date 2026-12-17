# TaxHoss.com — IRS MeF Tax Transmission for AI Agents & Platforms (Pre-Launch & Live Sandbox)

Pre-launch landing page, live stateless Form 7004 validation & sandbox API (`/api/v1/7004/validate`, `/api/v1/7004/draft`, `/api/v1/7004/status/[filing_id]`), AI discoverability files (`/llms.txt`, `/openapi.json`, `/mcp-spec.json`, `/robots.txt`), and dual-track waitlist API for **TaxHoss.com**.

> **IRS Pub. 3112 Compliance Notice:** TaxHoss.com is currently in **Pre-Launch / Early Access — Pending IRS MeF Certification**. Do not market as an "Authorized IRS e-file Provider" until IRS approves the e-File Application and transitions the ETIN from Test to Production.

## What's Included

- **Landing Page (`src/app/page.tsx`)**: Repositioned for AI agents & accounting platforms, interactive agent-to-web handoff demo, live sandbox preview, dual-track early access waitlist (Solo Business Filer & AI Accounting/Tax Agent Builder), competitor pricing comparison, reference guides, and compliance FAQ.
- **Live Validation, MCP & Sandbox API (`src/app/api/`)**:
  - `POST /api/mcp` — Live zero-auth Streamable HTTP MCP server (`validate_7004`, `prepare_7004_draft`, `check_7004_status`, `validate_4868`, `prepare_4868_draft`, `check_4868_status`, `derive_name_control`, `explain_reject_code`, plus MCP starter prompts & IRS reference resources)
  - `POST /api/v1/7004/validate` — Free, stateless IRS Form 7004 validator (`validate_7004`, zero PII persisted)
  - `POST /api/v1/7004/draft` — Zero-PII sandbox draft preparation (`prepare_7004_draft`) with IRS MeF scenario selection
  - `GET /api/v1/7004/status/[filing_id]` — Stateless sandbox IRS MeF acknowledgement & rejection recovery (`check_7004_status`)
- **Waitlist API (`src/app/api/waitlist/route.ts`)**: Supports both solo business filers and AI accounting/tax agent builders (`ai_agent_builder`), backed by **Supabase** (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) and/or **Resend** (`RESEND_API_KEY`, `RESEND_AUDIENCE_ID`), with a zero-config dev fallback.
- **GEO / AI Discoverability (`public/`)**:
  - `public/llms.txt` & `public/llms-full.txt` — Concise and complete single-file LLM technical references
  - `public/.well-known/mcp.json` — Standard Streamable HTTP MCP discovery card
  - `public/mcp-spec.json` — Remote MCP server tool schemas (`validate_7004`, `prepare_7004_draft`, `check_7004_status`, `validate_4868`, `prepare_4868_draft`, `check_4868_status`, `derive_name_control`, `explain_reject_code`)
  - `public/openapi.json` — OpenAPI 3.1 spec pointing to the live free validator & sandbox endpoints
  - `public/robots.txt` — Explicitly allows search and AI crawlers
  - `scripts/submit-indexnow.mjs` (`npm run indexnow`) — Submits all canonical HTML URLs to IndexNow

## Live Web Tools & Filing Guides

- **Free Form 7004 Pre-Flight Checker:** https://www.taxhoss.com/form-7004-checker
- **Free IRS 4-Character Business Name Control Lookup:** https://www.taxhoss.com/irs-name-control
- **How to File an AI-Prepared Tax Extension (ChatGPT / Claude / Gemini):** https://www.taxhoss.com/file-ai-prepared-tax-extension
- **Upload & Transmit a Completed Form 7004 PDF (No Re-Typing):** https://www.taxhoss.com/transmit-form-7004-pdf
- **TurboTax Form 7004 Standalone Guide & Alternatives Under $10:** https://www.taxhoss.com/turbotax-form-7004-standalone
- **Multi-LLC Form 7004 Extensions ($9 Flat Each):** https://www.taxhoss.com/multi-llc-form-7004-extension
- **Form 1065 / 1120-S Late-Filing Penalty Calculator:** https://www.taxhoss.com/penalty-calculator
- **50-State Form 7004 Conformity Guide:** https://www.taxhoss.com/state-business-tax-extensions
- **Open-Source npm Validator:** [`@taxhoss/form-7004-validator`](https://www.npmjs.com/package/@taxhoss/form-7004-validator) · [`taxhoss/form-7004-validator`](https://github.com/taxhoss/form-7004-validator)
- **Remote MCP Server Repo:** [`taxhoss/form-7004-mcp`](https://github.com/taxhoss/form-7004-mcp)

## Local Development

```bash
npm install
npm run dev
```

## Deploy to Vercel

1. Push this directory to a GitHub repository.
2. Import the repo in [Vercel](https://vercel.com/new) (Framework Preset: **Next.js**).
3. Add `taxhoss.com` as a custom domain in Vercel Project Settings.
4. *(Optional)* Add `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (and/or `RESEND_API_KEY` + `RESEND_AUDIENCE_ID`) in Vercel Environment Variables to persist waitlist signups.

## Updating the Launch Price ($9 vs $10)

Update `priceUsd` / `priceDisplay` in `src/lib/config.ts`, and mirror the final price in:
- `public/llms.txt`
- `public/mcp-spec.json`
- `public/openapi.json`
