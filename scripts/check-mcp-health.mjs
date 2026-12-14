#!/usr/bin/env node

/**
 * TaxHoss MCP Connectivity, Schema Optimization, Spec Drift & Directory Monitor.
 *
 * Zero dependencies (uses Node.js built-in fetch).
 *
 * Usage:
 *   node scripts/check-mcp-health.mjs
 *   node scripts/check-mcp-health.mjs --base-url https://www.taxhoss.com
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const manifestPath = path.join(__dirname, "mcp-directories.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

const baseUrlArgIdx = process.argv.indexOf("--base-url");
const BASE_URL =
  baseUrlArgIdx !== -1 && process.argv[baseUrlArgIdx + 1]
    ? process.argv[baseUrlArgIdx + 1].replace(/\/$/, "")
    : manifest.siteUrl.replace(/\/$/, "");
const MCP_URL = `${BASE_URL}/api/mcp`;

const TIMEOUT_MS = 12000;
const USER_AGENT =
  "TaxHoss-MCP-HealthMonitor/1.0 (+https://www.taxhoss.com/api/mcp)";

const results = [];
let failures = 0;
let warnings = 0;

function record(group, name, status, detail, ms = null) {
  results.push({ group, name, status, detail, ms });
  if (status === "FAIL") failures += 1;
  if (status === "WARN") warnings += 1;
  const icon =
    status === "PASS" ? "PASS" : status === "WARN" ? "WARN" : "FAIL";
  const timing = ms !== null ? ` (${ms}ms)` : "";
  console.log(`[${icon}] [${group}] ${name}${timing}: ${detail}`);
}

async function timedFetch(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const start = Date.now();
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "User-Agent": USER_AGENT,
        ...(options.headers || {}),
      },
    });
    const text = await res.text();
    return { res, text, ms: Date.now() - start };
  } finally {
    clearTimeout(timer);
  }
}

async function rpcCall(method, params = undefined, id = 1) {
  const body =
    params !== undefined
      ? { jsonrpc: "2.0", id, method, params }
      : { jsonrpc: "2.0", id, method };
  const { res, text, ms } = await timedFetch(MCP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify(body),
  });
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { res, text, json, ms };
}

// ---------------------------------------------------------------------------
// 1. Live Streamable HTTP MCP Protocol & Optimization Checks
// ---------------------------------------------------------------------------
let liveTools = [];

try {
  const { res, text, ms } = await timedFetch(MCP_URL);
  const parsed = JSON.parse(text);
  if (res.status === 200 && parsed.endpoint === manifest.canonicalMcpEndpoint) {
    record("MCP", "GET /api/mcp discovery card", "PASS", `HTTP 200 · ${parsed.name} v${parsed.version}`, ms);
  } else {
    record("MCP", "GET /api/mcp discovery card", "FAIL", `HTTP ${res.status}, endpoint=${parsed?.endpoint}`, ms);
  }
} catch (err) {
  record("MCP", "GET /api/mcp discovery card", "FAIL", err.message);
}

try {
  const { res, ms } = await timedFetch(MCP_URL, { method: "OPTIONS" });
  const acao = res.headers.get("access-control-allow-origin");
  const proto = res.headers.get("mcp-protocol-version");
  if ((res.status === 204 || res.status === 200) && acao === "*" && proto) {
    record("MCP", "OPTIONS /api/mcp CORS & protocol header", "PASS", `HTTP ${res.status}, ACAO=*, MCP-Protocol-Version=${proto}`, ms);
  } else {
    record("MCP", "OPTIONS /api/mcp CORS & protocol header", "FAIL", `HTTP ${res.status}, ACAO=${acao}, MCP-Protocol-Version=${proto}`, ms);
  }
} catch (err) {
  record("MCP", "OPTIONS /api/mcp CORS & protocol header", "FAIL", err.message);
}

try {
  const { res, json, ms } = await rpcCall("initialize", {
    protocolVersion: "2025-03-26",
    capabilities: {},
    clientInfo: { name: "taxhoss-health-monitor", version: "1.0.0" },
  });
  if (res.status === 200 && json?.result?.protocolVersion && json?.result?.serverInfo?.name) {
    const latencyStatus = ms > 3000 ? "WARN" : "PASS";
    record(
      "MCP",
      "POST initialize",
      latencyStatus,
      `protocol=${json.result.protocolVersion}, server=${json.result.serverInfo.name}@${json.result.serverInfo.version}`,
      ms
    );
  } else {
    record("MCP", "POST initialize", "FAIL", `HTTP ${res.status}, error=${JSON.stringify(json?.error)}`, ms);
  }
} catch (err) {
  record("MCP", "POST initialize", "FAIL", err.message);
}

try {
  const { res, json, ms } = await rpcCall("tools/list", undefined, 2);
  if (res.status === 200 && Array.isArray(json?.result?.tools) && json.result.tools.length > 0) {
    liveTools = json.result.tools;
    record("MCP", "POST tools/list", "PASS", `${liveTools.length} tools exposed: ${liveTools.map((t) => t.name).join(", ")}`, ms);

    // Optimization audit: verify every tool has title, rich description, schema, and annotations
    const optIssues = [];
    for (const tool of liveTools) {
      if (!tool.title || tool.title.length < 8) optIssues.push(`${tool.name}: missing/short title`);
      if (!tool.description || tool.description.length < 40) optIssues.push(`${tool.name}: short description (<40 chars)`);
      if (tool.inputSchema?.type !== "object") optIssues.push(`${tool.name}: inputSchema.type != object`);
      const ann = tool.annotations;
      if (
        !ann ||
        typeof ann.readOnlyHint !== "boolean" ||
        typeof ann.destructiveHint !== "boolean" ||
        typeof ann.idempotentHint !== "boolean" ||
        typeof ann.openWorldHint !== "boolean"
      ) {
        optIssues.push(`${tool.name}: incomplete MCP annotations`);
      }
    }
    if (optIssues.length === 0) {
      record(
        "Optimization",
        "MCP tool metadata & annotations audit",
        "PASS",
        `All ${liveTools.length} tools have titles, descriptions >=40 chars, JSON Schemas, and full MCP annotations`
      );
    } else {
      record("Optimization", "MCP tool metadata & annotations audit", "WARN", optIssues.join("; "));
    }
  } else {
    record("MCP", "POST tools/list", "FAIL", `HTTP ${res.status}`, ms);
  }
} catch (err) {
  record("MCP", "POST tools/list", "FAIL", err.message);
}

// Functional synthetic tool calls
try {
  const { res, json, ms } = await rpcCall(
    "tools/call",
    {
      name: "validate_7004",
      arguments: {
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
      },
    },
    3
  );
  const sc = json?.result?.structuredContent;
  if (res.status === 200 && sc?.valid === true && sc?.derived_name_control === "BLUE") {
    record("MCP", "tools/call validate_7004", "PASS", `valid=true, derived_name_control=BLUE, due=${sc.original_due_date}`, ms);
  } else {
    record("MCP", "tools/call validate_7004", "FAIL", `Unexpected response: ${JSON.stringify(sc ?? json)}`, ms);
  }
} catch (err) {
  record("MCP", "tools/call validate_7004", "FAIL", err.message);
}

try {
  const { res, json, ms } = await rpcCall(
    "tools/call",
    { name: "derive_name_control", arguments: { entity_name: "The Meadows" } },
    4
  );
  const sc = json?.result?.structuredContent;
  if (res.status === 200 && sc?.derived_name_control === "THEM") {
    record("MCP", "tools/call derive_name_control (M02 regression)", "PASS", `'The Meadows' -> THEM`, ms);
  } else {
    record("MCP", "tools/call derive_name_control (M02 regression)", "FAIL", `Expected THEM, got ${sc?.derived_name_control}`, ms);
  }
} catch (err) {
  record("MCP", "tools/call derive_name_control (M02 regression)", "FAIL", err.message);
}

try {
  const { res, json, ms } = await rpcCall(
    "tools/call",
    { name: "explain_reject_code", arguments: { rule_number: "R0000-900-01" } },
    5
  );
  const sc = json?.result?.structuredContent;
  if (res.status === 200 && sc?.found === true) {
    record("MCP", "tools/call explain_reject_code", "PASS", `R0000-900-01 resolved`, ms);
  } else {
    record("MCP", "tools/call explain_reject_code", "FAIL", `Unexpected response: ${JSON.stringify(sc ?? json)}`, ms);
  }
} catch (err) {
  record("MCP", "tools/call explain_reject_code", "FAIL", err.message);
}

try {
  const { res, json, ms } = await rpcCall(
    "resources/read",
    { uri: "taxhoss://research/extension-bench-20" },
    6
  );
  const txt = json?.result?.contents?.[0]?.text ?? "";
  if (res.status === 200 && txt.includes("ExtensionBench-20")) {
    record("MCP", "resources/read extension-bench-20", "PASS", `Resource returned (${txt.length} chars)`, ms);
  } else {
    record("MCP", "resources/read extension-bench-20", "FAIL", `HTTP ${res.status}`, ms);
  }
} catch (err) {
  record("MCP", "resources/read extension-bench-20", "FAIL", err.message);
}

// ---------------------------------------------------------------------------
// 2. Machine-Discovery Surface & Spec Drift Checks
// ---------------------------------------------------------------------------
const liveToolNames = liveTools.map((t) => t.name).sort();

const discoveryChecks = [
  { path: "/.well-known/mcp.json", kind: "json" },
  { path: "/mcp-spec.json", kind: "json" },
  { path: "/openapi.json", kind: "json" },
  { path: "/llms.txt", kind: "text" },
  { path: "/llms-full.txt", kind: "text" },
  { path: "/robots.txt", kind: "text" },
  { path: "/sitemap.xml", kind: "text" },
  { path: "/", kind: "home" },
];

for (const item of discoveryChecks) {
  const url = `${BASE_URL}${item.path}`;
  try {
    const { res, text, ms } = await timedFetch(url);
    if (res.status !== 200) {
      record("Discovery", item.path, "FAIL", `HTTP ${res.status}`, ms);
      continue;
    }

    if (item.kind === "home") {
      const linkHeader = res.headers.get("link") || "";
      const hasWellKnown = linkHeader.includes("/.well-known/mcp.json");
      const hasLlms = linkHeader.includes("/llms.txt");
      const hasOpenApi = linkHeader.includes("/openapi.json");
      if (hasWellKnown && hasLlms && hasOpenApi) {
        record("Discovery", "Homepage HTTP Link headers", "PASS", "llms.txt + openapi.json + .well-known/mcp.json advertised", ms);
      } else {
        record("Discovery", "Homepage HTTP Link headers", "FAIL", `Missing expected Link header entries: ${linkHeader}`, ms);
      }
      continue;
    }

    if (item.kind === "json") {
      const parsed = JSON.parse(text);
      if (item.path === "/.well-known/mcp.json") {
        const wkEndpoint = parsed?.transport?.url;
        const wkTools = Array.isArray(parsed?.tools) ? [...parsed.tools].sort() : [];
        const endpointOk = wkEndpoint === manifest.canonicalMcpEndpoint;
        const parityOk = JSON.stringify(wkTools) === JSON.stringify(liveToolNames);
        if (endpointOk && parityOk) {
          record("Discovery", item.path, "PASS", `Endpoint & ${wkTools.length} tools match live /api/mcp`, ms);
        } else {
          record(
            "Discovery",
            item.path,
            "FAIL",
            `Drift detected: endpointOk=${endpointOk} (${wkEndpoint}), tools=[${wkTools.join(",")}] vs live=[${liveToolNames.join(",")}]`,
            ms
          );
        }
      } else if (item.path === "/mcp-spec.json") {
        const specEndpoint = parsed?.server?.endpoint;
        const specTools = Array.isArray(parsed?.tools)
          ? parsed.tools.map((t) => t.name).sort()
          : [];
        const endpointOk = specEndpoint === manifest.canonicalMcpEndpoint;
        const parityOk = JSON.stringify(specTools) === JSON.stringify(liveToolNames);
        if (endpointOk && parityOk) {
          record("Discovery", item.path, "PASS", `Endpoint & ${specTools.length} tools match live /api/mcp`, ms);
        } else {
          record(
            "Discovery",
            item.path,
            "FAIL",
            `Drift detected: endpointOk=${endpointOk} (${specEndpoint}), tools=[${specTools.join(",")}] vs live=[${liveToolNames.join(",")}]`,
            ms
          );
        }
      } else {
        record("Discovery", item.path, "PASS", `Valid JSON (${text.length} bytes)`, ms);
      }
    } else {
      record("Discovery", item.path, "PASS", `HTTP 200 (${text.length} bytes)`, ms);
    }
  } catch (err) {
    record("Discovery", item.path, "FAIL", err.message);
  }
}

// ---------------------------------------------------------------------------
// 3. External MCP Directory & Registry Liveness Checks
// ---------------------------------------------------------------------------
const activeDirs = manifest.directories.filter((d) => d.status === "active" && d.url);
const plannedDirs = manifest.directories.filter((d) => d.status !== "active");

for (const dir of activeDirs) {
  try {
    const { res, text, ms } = await timedFetch(dir.url, {
      headers: {
        Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
      },
    });
    if (res.status === 200) {
      const hasMention =
        !dir.expectText || text.toLowerCase().includes(dir.expectText.toLowerCase());
      if (hasMention) {
        record("Directory", dir.name, "PASS", `HTTP 200 · verified '${dir.expectText}' at ${dir.url}`, ms);
      } else {
        record("Directory", dir.name, "WARN", `HTTP 200 but '${dir.expectText}' not found in raw HTML (may be client-rendered)`, ms);
      }
    } else if (res.status === 403 || res.status === 429) {
      record("Directory", dir.name, "WARN", `HTTP ${res.status} (bot protection / rate limit) — verify manually at ${dir.url}`, ms);
    } else {
      record("Directory", dir.name, "FAIL", `HTTP ${res.status} at ${dir.url}`, ms);
    }
  } catch (err) {
    record("Directory", dir.name, "FAIL", `${err.message} (${dir.url})`);
  }
}

console.log(
  `\nActive external directories monitored: ${activeDirs.length} | Planned directories awaiting activation: ${plannedDirs.length}`
);

// ---------------------------------------------------------------------------
// 4. Is Agentic Read-Only Score Check (Non-Blocking Info)
// ---------------------------------------------------------------------------
try {
  const target = encodeURIComponent(BASE_URL);
  const { res, text, ms } = await timedFetch(
    `https://is-agentic.com/api/v1/report?url=${target}`
  );
  if (res.status === 200) {
    const report = JSON.parse(text);
    const essentialFailures = (report.issues || []).filter(
      (i) => i.tier === "essential" && i.result === "failed"
    );
    if (essentialFailures.length > 0) {
      record(
        "Agentic",
        "is-agentic.com score",
        "WARN",
        `Score ${report.score}/100 · ${essentialFailures.length} essential failure(s): ${essentialFailures.map((i) => i.name).join(", ")}`,
        ms
      );
    } else {
      record(
        "Agentic",
        "is-agentic.com score",
        "PASS",
        `Score ${report.score}/100 (scanned ${report.scanned_at})`,
        ms
      );
    }
  } else if (res.status === 404) {
    record(
      "Agentic",
      "is-agentic.com score",
      "WARN",
      "No scan exists yet — run https://is-agentic.com/scan/www.taxhoss.com to create baseline",
      ms
    );
  } else {
    record("Agentic", "is-agentic.com score", "WARN", `HTTP ${res.status}`, ms);
  }
} catch (err) {
  record("Agentic", "is-agentic.com score", "WARN", `Could not query is-agentic API: ${err.message}`);
}

// ---------------------------------------------------------------------------
// 5. GitHub Actions Job Summary Output
// ---------------------------------------------------------------------------
if (process.env.GITHUB_STEP_SUMMARY) {
  const lines = [
    `## TaxHoss MCP Connectivity, Optimization & Directory Monitor`,
    ``,
    `- **Target:** \`${MCP_URL}\``,
    `- **Checks:** ${results.length} total · **${failures} failed** · **${warnings} warnings**`,
    `- **Active Directories Monitored:** ${activeDirs.length} · **Planned Directories:** ${plannedDirs.length}`,
    ``,
    `| Status | Group | Check | Detail | Latency |`,
    `|---|---|---|---|---|`,
    ...results.map((r) => {
      const badge = r.status === "PASS" ? "✅ PASS" : r.status === "WARN" ? "⚠️ WARN" : "❌ FAIL";
      const safeDetail = String(r.detail).replace(/\|/g, "\\|");
      return `| ${badge} | ${r.group} | ${r.name} | ${safeDetail} | ${r.ms !== null ? `${r.ms}ms` : "—"} |`;
    }),
    ``,
    `### Planned MCP & AI Directories Awaiting Activation (${plannedDirs.length})`,
    ``,
    `| Directory | Tier | Submit URL | Review Cadence |`,
    `|---|---|---|---|`,
    ...plannedDirs.map(
      (d) => `| ${d.name} | ${d.tier} | ${d.submitUrl} | ${d.adminReviewCadence} |`
    ),
    ``,
  ];
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n"));
}

console.log(`\nSummary: ${results.length} checks · ${failures} failed · ${warnings} warnings`);
if (failures > 0) {
  process.exit(1);
}
