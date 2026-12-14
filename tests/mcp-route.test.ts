import test from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { GET, POST } from "@/app/api/mcp/route";

function makeRpcRequest(body: Record<string, unknown>) {
  return new NextRequest("https://www.taxhoss.com/api/mcp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
  });
}

test("GET /api/mcp serves edge-cacheable discovery metadata with all 8 tools and 4 resources", async () => {
  const res = await GET();
  assert.equal(res.status, 200);
  assert.equal(
    res.headers.get("cache-control"),
    "public, s-maxage=300, stale-while-revalidate=3600"
  );
  assert.equal(res.headers.get("mcp-protocol-version"), "2025-03-26");

  const body = (await res.json()) as {
    tools: Array<{ name: string; title: string }>;
    resources: string[];
  };
  assert.equal(body.tools.length, 8);
  assert.equal(body.resources.length, 4);
});

test("POST /api/mcp initialize advertises direct 1-step prepare guidance and compliance guardrails with no-store", async () => {
  const res = await POST(
    makeRpcRequest({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: { protocolVersion: "2025-03-26" },
    })
  );
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");

  const payload = (await res.json()) as {
    result: { instructions: string; protocolVersion: string };
  };
  assert.equal(payload.result.protocolVersion, "2025-03-26");
  assert.match(payload.result.instructions, /prepare_filing_draft/i);
  assert.match(payload.result.instructions, /prepare_4868_draft/i);
  assert.match(payload.result.instructions, /Single-Member LLC/i);
  assert.match(payload.result.instructions, /NEVER collect or send SSNs/i);
});

test("POST /api/mcp tools/list preserves all 8 tools, annotations, and stays lean", async () => {
  const res = await POST(
    makeRpcRequest({ jsonrpc: "2.0", id: 2, method: "tools/list" })
  );
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");

  const rawText = await res.text();
  // Baseline before optimization was 13,078 bytes
  assert.ok(
    rawText.length < 12000,
    `Expected compact tools/list (< 12000 bytes), got ${rawText.length}`
  );

  const payload = JSON.parse(rawText) as {
    result: {
      tools: Array<{
        name: string;
        title?: string;
        description?: string;
        inputSchema?: { type?: string };
        annotations?: Record<string, unknown>;
      }>;
    };
  };

  const names = payload.result.tools.map((t) => t.name);
  assert.deepEqual(names, [
    "validate_7004",
    "derive_name_control",
    "explain_reject_code",
    "prepare_filing_draft",
    "check_status",
    "validate_4868",
    "prepare_4868_draft",
    "check_4868_status",
  ]);

  for (const tool of payload.result.tools) {
    assert.ok(
      tool.title && tool.title.length >= 8,
      `${tool.name}: title too short`
    );
    assert.ok(
      tool.description && tool.description.length >= 40,
      `${tool.name}: description too short`
    );
    assert.equal(tool.inputSchema?.type, "object");
    assert.equal(typeof tool.annotations?.readOnlyHint, "boolean");
    assert.equal(typeof tool.annotations?.destructiveHint, "boolean");
    assert.equal(typeof tool.annotations?.idempotentHint, "boolean");
    assert.equal(typeof tool.annotations?.openWorldHint, "boolean");
  }
});

test("POST /api/mcp tools/call and resources/read emit compact JSON without pretty-print whitespace", async () => {
  const callRes = await POST(
    makeRpcRequest({
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: {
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
    })
  );
  assert.equal(callRes.status, 200);
  assert.equal(callRes.headers.get("cache-control"), "no-store");

  const callJson = (await callRes.json()) as {
    result: {
      isError: boolean;
      content: Array<{ type: string; text: string }>;
      structuredContent: { valid: boolean; derived_name_control: string };
    };
  };
  assert.equal(callJson.result.isError, false);
  assert.equal(callJson.result.structuredContent.valid, true);
  assert.equal(callJson.result.structuredContent.derived_name_control, "BLUE");
  assert.ok(!callJson.result.content[0].text.includes("\n  "));
  assert.deepEqual(
    JSON.parse(callJson.result.content[0].text),
    callJson.result.structuredContent
  );

  const resRead = await POST(
    makeRpcRequest({
      jsonrpc: "2.0",
      id: 4,
      method: "resources/read",
      params: { uri: "taxhoss://form-7004/codes" },
    })
  );
  assert.equal(resRead.status, 200);
  const resJson = (await resRead.json()) as {
    result: { contents: Array<{ uri: string; text: string }> };
  };
  assert.ok(!resJson.result.contents[0].text.includes("\n  "));
  const parsedResource = JSON.parse(resJson.result.contents[0].text) as {
    supported_forms: unknown[];
  };
  assert.ok(Array.isArray(parsedResource.supported_forms));
});
