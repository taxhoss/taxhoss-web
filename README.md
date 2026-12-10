# TaxHoss.com — Pre-Launch Waitlist & Draft MCP Spec (Step 1)

Pre-launch waitlist landing page, AI discoverability files (`/llms.txt`, `/openapi.json`, `/mcp-spec.json`, `/robots.txt`), and waitlist API route for **TaxHoss.com**.

> **IRS Pub. 3112 Compliance Notice:** TaxHoss.com is currently in **Pre-Launch / Early Access — Pending IRS MeF Certification**. Do not market as an "Authorized IRS e-file Provider" until IRS approves the e-File Application and transitions the ETIN from Test to Production.

## What's Included

- **Landing Page (`src/app/page.tsx`)**: Pre-launch compliance banner, waitlist form, 20-second MCP flow preview, semantic HTML Form 7004 supported forms table, competitor pricing comparison table, MCP tool summary, and compliance FAQ.
- **Waitlist API (`src/app/api/waitlist/route.ts`)**: Ready for **Supabase** (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) and/or **Resend** (`RESEND_API_KEY`, `RESEND_AUDIENCE_ID`), with a zero-config dev fallback.
- **GEO / AI Discoverability (`public/`)**:
  - `public/llms.txt` — LLM-readable service summary
  - `public/mcp-spec.json` — Draft Remote MCP server tool schemas (`validate_7004`, `create_checkout_link`, `check_status`)
  - `public/openapi.json` — Draft OpenAPI 3.1 spec for ChatGPT Actions / HTTP agents
  - `public/robots.txt` — Explicitly allows search and AI crawlers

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
