import manifest from "../../scripts/mcp-directories.json";

export type HealthStatus = "PASS" | "WARN" | "FAIL";

export interface McpHealthCheckItem {
  group: "MCP" | "Optimization" | "Discovery" | "Directory" | "Agentic";
  name: string;
  status: HealthStatus;
  detail: string;
  ms: number | null;
}

export interface McpHealthReport {
  checkedAt: string;
  target: string;
  totalChecks: number;
  passed: number;
  warnings: number;
  failed: number;
  activeDirectories: number;
  plannedDirectories: number;
  checks: McpHealthCheckItem[];
}

const TIMEOUT_MS = 10000;
const USER_AGENT =
  "TaxHoss-MCP-HealthMonitor/1.0 (+https://www.taxhoss.com/api/mcp)";

async function timedFetch(url: string, options: RequestInit = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const start = Date.now();
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "User-Agent": USER_AGENT,
        ...(options.headers ?? {}),
      },
      cache: "no-store",
    });
    const text = await res.text();
    return { res, text, ms: Date.now() - start };
  } finally {
    clearTimeout(timer);
  }
}

async function rpcCall(
  mcpUrl: string,
  method: string,
  params?: Record<string, unknown>,
  id = 1
) {
  const body =
    params !== undefined
      ? { jsonrpc: "2.0", id, method, params }
      : { jsonrpc: "2.0", id, method };
  const { res, text, ms } = await timedFetch(mcpUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify(body),
  });
  let json: Record<string, unknown> | null = null;
  try {
    json = JSON.parse(text) as Record<string, unknown>;
  } catch {
    json = null;
  }
  return { res, text, json, ms };
}

export async function runMcpHealthCheck(
  baseUrl = manifest.siteUrl
): Promise<McpHealthReport> {
  const cleanBase = baseUrl.replace(/\/$/, "");
  const mcpUrl = `${cleanBase}/api/mcp`;
  const checks: McpHealthCheckItem[] = [];

  const record = (
    group: McpHealthCheckItem["group"],
    name: string,
    status: HealthStatus,
    detail: string,
    ms: number | null = null
  ) => {
    checks.push({ group, name, status, detail, ms });
  };

  let liveToolNames: string[] = [];

  // 1. Live Streamable HTTP MCP checks
  try {
    const { res, text, ms } = await timedFetch(mcpUrl);
    const parsed = JSON.parse(text) as {
      endpoint?: string;
      name?: string;
      version?: string;
    };
    if (res.status === 200 && parsed.endpoint === manifest.canonicalMcpEndpoint) {
      record(
        "MCP",
        "GET /api/mcp discovery card",
        "PASS",
        `HTTP 200 · ${parsed.name} v${parsed.version}`,
        ms
      );
    } else {
      record(
        "MCP",
        "GET /api/mcp discovery card",
        "FAIL",
        `HTTP ${res.status}, endpoint=${parsed?.endpoint ?? "missing"}`,
        ms
      );
    }
  } catch (err) {
    record(
      "MCP",
      "GET /api/mcp discovery card",
      "FAIL",
      err instanceof Error ? err.message : String(err)
    );
  }

  try {
    const { res, json, ms } = await rpcCall(mcpUrl, "initialize", {
      protocolVersion: "2025-03-26",
      capabilities: {},
      clientInfo: { name: "taxhoss-vercel-schedule", version: "1.0.0" },
    });
    const result = json?.result as
      | { protocolVersion?: string; serverInfo?: { name?: string; version?: string } }
      | undefined;
    if (res.status === 200 && result?.protocolVersion && result?.serverInfo?.name) {
      record(
        "MCP",
        "POST initialize",
        ms > 3000 ? "WARN" : "PASS",
        `protocol=${result.protocolVersion}, server=${result.serverInfo.name}@${result.serverInfo.version}`,
        ms
      );
    } else {
      record("MCP", "POST initialize", "FAIL", `HTTP ${res.status}`, ms);
    }
  } catch (err) {
    record(
      "MCP",
      "POST initialize",
      "FAIL",
      err instanceof Error ? err.message : String(err)
    );
  }

  try {
    const { res, json, ms } = await rpcCall(mcpUrl, "tools/list", undefined, 2);
    const result = json?.result as
      | {
          tools?: Array<{
            name: string;
            title?: string;
            description?: string;
            inputSchema?: { type?: string };
            annotations?: Record<string, unknown>;
          }>;
        }
      | undefined;
    const tools = result?.tools ?? [];
    if (res.status === 200 && tools.length > 0) {
      liveToolNames = tools.map((t) => t.name).sort();
      record(
        "MCP",
        "POST tools/list",
        "PASS",
        `${tools.length} tools exposed`,
        ms
      );

      const optIssues: string[] = [];
      for (const tool of tools) {
        if (!tool.title || tool.title.length < 8) {
          optIssues.push(`${tool.name}: short/missing title`);
        }
        if (!tool.description || tool.description.length < 40) {
          optIssues.push(`${tool.name}: short description`);
        }
        if (tool.inputSchema?.type !== "object") {
          optIssues.push(`${tool.name}: non-object inputSchema`);
        }
        const ann = tool.annotations;
        if (
          !ann ||
          typeof ann.readOnlyHint !== "boolean" ||
          typeof ann.destructiveHint !== "boolean" ||
          typeof ann.idempotentHint !== "boolean" ||
          typeof ann.openWorldHint !== "boolean"
        ) {
          optIssues.push(`${tool.name}: incomplete annotations`);
        }
      }
      record(
        "Optimization",
        "MCP tool metadata & annotations audit",
        optIssues.length === 0 ? "PASS" : "WARN",
        optIssues.length === 0
          ? `All ${tools.length} tools have complete titles, descriptions, schemas, and MCP annotations`
          : optIssues.join("; ")
      );
    } else {
      record("MCP", "POST tools/list", "FAIL", `HTTP ${res.status}`, ms);
    }
  } catch (err) {
    record(
      "MCP",
      "POST tools/list",
      "FAIL",
      err instanceof Error ? err.message : String(err)
    );
  }

  // Synthetic functional regression checks (validate_7004 + M02 Name Control + research resource)
  try {
    const { res, json, ms } = await rpcCall(
      mcpUrl,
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
    const sc = (json?.result as { structuredContent?: { valid?: boolean; derived_name_control?: string } } | undefined)
      ?.structuredContent;
    record(
      "MCP",
      "tools/call validate_7004",
      res.status === 200 && sc?.valid === true && sc?.derived_name_control === "BLUE"
        ? "PASS"
        : "FAIL",
      `valid=${sc?.valid}, derived_name_control=${sc?.derived_name_control}`,
      ms
    );
  } catch (err) {
    record(
      "MCP",
      "tools/call validate_7004",
      "FAIL",
      err instanceof Error ? err.message : String(err)
    );
  }

  try {
    const { res, json, ms } = await rpcCall(
      mcpUrl,
      "tools/call",
      { name: "derive_name_control", arguments: { entity_name: "The Meadows" } },
      4
    );
    const sc = (json?.result as { structuredContent?: { derived_name_control?: string } } | undefined)
      ?.structuredContent;
    record(
      "MCP",
      "tools/call derive_name_control (M02)",
      res.status === 200 && sc?.derived_name_control === "THEM" ? "PASS" : "FAIL",
      `'The Meadows' -> ${sc?.derived_name_control}`,
      ms
    );
  } catch (err) {
    record(
      "MCP",
      "tools/call derive_name_control (M02)",
      "FAIL",
      err instanceof Error ? err.message : String(err)
    );
  }

  // 2. Machine-discovery & spec parity checks
  for (const specPath of ["/.well-known/mcp.json", "/mcp-spec.json", "/openapi.json", "/llms.txt", "/llms-full.txt"]) {
    try {
      const { res, text, ms } = await timedFetch(`${cleanBase}${specPath}`);
      if (res.status !== 200) {
        record("Discovery", specPath, "FAIL", `HTTP ${res.status}`, ms);
        continue;
      }
      if (specPath === "/.well-known/mcp.json") {
        const parsed = JSON.parse(text) as { transport?: { url?: string }; tools?: string[] };
        const wkTools = [...(parsed.tools ?? [])].sort();
        const ok =
          parsed.transport?.url === manifest.canonicalMcpEndpoint &&
          JSON.stringify(wkTools) === JSON.stringify(liveToolNames);
        record(
          "Discovery",
          specPath,
          ok ? "PASS" : "FAIL",
          ok ? `Endpoint & ${wkTools.length} tools match live /api/mcp` : "Spec drift detected vs live /api/mcp",
          ms
        );
      } else if (specPath === "/mcp-spec.json") {
        const parsed = JSON.parse(text) as { server?: { endpoint?: string }; tools?: Array<{ name: string }> };
        const specTools = (parsed.tools ?? []).map((t) => t.name).sort();
        const ok =
          parsed.server?.endpoint === manifest.canonicalMcpEndpoint &&
          JSON.stringify(specTools) === JSON.stringify(liveToolNames);
        record(
          "Discovery",
          specPath,
          ok ? "PASS" : "FAIL",
          ok ? `Endpoint & ${specTools.length} tools match live /api/mcp` : "Spec drift detected vs live /api/mcp",
          ms
        );
      } else {
        record("Discovery", specPath, "PASS", `HTTP 200 (${text.length} bytes)`, ms);
      }
    } catch (err) {
      record(
        "Discovery",
        specPath,
        "FAIL",
        err instanceof Error ? err.message : String(err)
      );
    }
  }

  // 3. Active external directory liveness
  const activeDirs = manifest.directories.filter(
    (d) => d.status === "active" && typeof d.url === "string" && d.url.length > 0
  );
  const plannedDirs = manifest.directories.filter((d) => d.status !== "active");

  for (const dir of activeDirs) {
    const dirUrl = dir.url as string;
    try {
      const { res, text, ms } = await timedFetch(dirUrl, {
        headers: {
          Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
        },
      });
      if (res.status === 200) {
        const hasMention =
          !dir.expectText ||
          text.toLowerCase().includes(dir.expectText.toLowerCase());
        record(
          "Directory",
          dir.name,
          hasMention ? "PASS" : "WARN",
          hasMention
            ? `HTTP 200 · verified '${dir.expectText}'`
            : `HTTP 200 · '${dir.expectText}' not in raw HTML`,
          ms
        );
      } else if (res.status === 403 || res.status === 429) {
        record("Directory", dir.name, "WARN", `HTTP ${res.status} (bot/rate-limit)`, ms);
      } else {
        record("Directory", dir.name, "FAIL", `HTTP ${res.status}`, ms);
      }
    } catch (err) {
      record(
        "Directory",
        dir.name,
        "FAIL",
        err instanceof Error ? err.message : String(err)
      );
    }
  }

  // 4. Is Agentic read-only score check
  try {
    const { res, text, ms } = await timedFetch(
      `https://is-agentic.com/api/v1/report?url=${encodeURIComponent(cleanBase)}`
    );
    if (res.status === 200) {
      const report = JSON.parse(text) as { score?: number | null; scanned_at?: string };
      record(
        "Agentic",
        "is-agentic.com score",
        "PASS",
        `Score ${report.score}/100 (scanned ${report.scanned_at})`,
        ms
      );
    } else if (res.status === 404) {
      record(
        "Agentic",
        "is-agentic.com score",
        "WARN",
        "No baseline scan yet (run https://is-agentic.com/scan/www.taxhoss.com)",
        ms
      );
    } else {
      record("Agentic", "is-agentic.com score", "WARN", `HTTP ${res.status}`, ms);
    }
  } catch (err) {
    record(
      "Agentic",
      "is-agentic.com score",
      "WARN",
      err instanceof Error ? err.message : String(err)
    );
  }

  const failed = checks.filter((c) => c.status === "FAIL").length;
  const warnings = checks.filter((c) => c.status === "WARN").length;
  const passed = checks.filter((c) => c.status === "PASS").length;

  return {
    checkedAt: new Date().toISOString(),
    target: mcpUrl,
    totalChecks: checks.length,
    passed,
    warnings,
    failed,
    activeDirectories: activeDirs.length,
    plannedDirectories: plannedDirs.length,
    checks,
  };
}
