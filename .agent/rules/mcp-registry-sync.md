---
trigger: glob
globs:
  - "src/app/api/mcp/**"
  - "public/mcp-spec.json"
  - "public/.well-known/mcp.json"
  - "src/lib/config.ts"
---

# External MCP Registry Sync Rule (`taxhoss/form-7004-mcp`)

Whenever any of the following changes in `hosstax`:
- Live MCP server tools, schemas, or transport in `src/app/api/mcp/**`
- Canonical MCP discovery metadata in `public/.well-known/mcp.json` or `public/mcp-spec.json`
- Retail pricing (`$9` Form 7004 / `$5` Form 4868)
- IRS Pub. 3112 compliance / launch status (e.g., flipping from pre-launch sandbox to live Authorized IRS e-file Provider production transmission)

You **MUST** perform these sync steps before finishing the task:

1. **Sync `C:\Users\Jack\.gemini\antigravity\scratch\taxhoss-mcp\`:**
   - Update `README.md` (summary, Quick Connect endpoint, 8-tool reference table, pricing, and compliance notice).
   - Update `server.json` (bump `version`, keep `description` ≤ 100 characters, verify `remotes[0].url` and `type: "streamable-http"`).
   - Update `REGISTRIES.md` (Copy-Paste Submission Kit, Last Synced dates, and Launch-Day Flip Checklist status).
2. **Validate consistency:**
   - Confirm `server.json`, `glama.json`, `hosstax/public/.well-known/mcp.json`, and `hosstax/public/mcp-spec.json` all parse as valid JSON and have matching tool names, pricing, and endpoint URL (`https://www.taxhoss.com/api/mcp`).
3. **Report external registry re-sync actions to the user:**
   - Explicitly tell the user which external registries need an update:
     - **Official MCP Registry (feeds PulseMCP):** run `mcp-publisher publish` in `taxhoss-mcp` after pushing `server.json`.
     - **Glama & LobeHub:** auto-refresh after pushing `taxhoss-mcp` to GitHub (or click Re-sync in dashboard).
     - **Smithery & MCPMarket:** click Re-sync / update listing description manually if pricing, tools, or launch status changed.
