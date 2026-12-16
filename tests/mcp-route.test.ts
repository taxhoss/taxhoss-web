import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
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

test("GET /api/mcp serves edge-cacheable discovery metadata with 8 tools, 3 prompts, and 4 resources", async () => {
  const res = await GET();
  assert.equal(res.status, 200);
  assert.equal(
    res.headers.get("cache-control"),
    "public, s-maxage=300, stale-while-revalidate=3600"
  );
  assert.equal(res.headers.get("mcp-protocol-version"), "2025-03-26");

  const body = (await res.json()) as {
    version: string;
    tools: Array<{ name: string; title: string }>;
    prompts: string[];
    resources: string[];
  };
  assert.equal(body.version, "0.5.0");
  assert.equal(body.tools.length, 8);
  assert.equal(body.prompts.length, 3);
  assert.equal(body.resources.length, 4);
});

test("POST /api/mcp initialize advertises direct 1-step prepare guidance, prompts capability, and guardrails with no-store", async () => {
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
    result: {
      instructions: string;
      protocolVersion: string;
      capabilities: {
        tools?: Record<string, unknown>;
        resources?: Record<string, unknown>;
        prompts?: Record<string, unknown>;
      };
    };
  };
  assert.equal(payload.result.protocolVersion, "2025-03-26");
  assert.ok(payload.result.capabilities.prompts);
  assert.match(payload.result.instructions, /prepare_7004_draft/i);
  assert.match(payload.result.instructions, /prepare_4868_draft/i);
  assert.match(payload.result.instructions, /Single-Member LLC/i);
  assert.match(payload.result.instructions, /NEVER collect or send SSNs/i);
});

test("POST /api/mcp tools/list exposes symmetric 8-tool set with 100% parameter descriptions and spec parity", async () => {
  const res = await POST(
    makeRpcRequest({ jsonrpc: "2.0", id: 2, method: "tools/list" })
  );
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");

  const payload = (await res.json()) as {
    result: {
      tools: Array<{
        name: string;
        title?: string;
        description?: string;
        inputSchema?: {
          type?: string;
          properties?: Record<
            string,
            { description?: string; properties?: Record<string, { description?: string }> }
          >;
        };
        annotations?: Record<string, unknown>;
      }>;
    };
  };

  const names = payload.result.tools.map((t) => t.name);
  assert.deepEqual(names, [
    "validate_7004",
    "prepare_7004_draft",
    "check_7004_status",
    "validate_4868",
    "prepare_4868_draft",
    "check_4868_status",
    "derive_name_control",
    "explain_reject_code",
  ]);

  // Verify every tool meets Glama & Anthropic quality rules and documents 100% of parameters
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

    const props = tool.inputSchema?.properties ?? {};
    for (const [propName, propDef] of Object.entries(props)) {
      assert.ok(
        typeof propDef.description === "string" && propDef.description.trim().length >= 8,
        `${tool.name}.${propName}: missing or too-short description`
      );
      if (propDef.properties) {
        for (const [nestedName, nestedDef] of Object.entries(propDef.properties)) {
          assert.ok(
            typeof nestedDef.description === "string" &&
              nestedDef.description.trim().length >= 8,
            `${tool.name}.${propName}.${nestedName}: missing or too-short description`
          );
        }
      }
    }
  }

  // Verify zero spec drift with public/.well-known/mcp.json and public/mcp-spec.json
  const wellKnown = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "public/.well-known/mcp.json"), "utf8")
  ) as { tools: string[] };
  const mcpSpec = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "public/mcp-spec.json"), "utf8")
  ) as { tools: Array<{ name: string }> };

  assert.deepEqual([...wellKnown.tools].sort(), [...names].sort());
  assert.deepEqual(
    mcpSpec.tools.map((t) => t.name).sort(),
    [...names].sort()
  );
});

test("POST /api/mcp tools/call supports compact JSON and silent backward-compatible aliases", async () => {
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

  // Silent backward-compatible alias: check_status -> check_7004_status
  const legacyStatusRes = await POST(
    makeRpcRequest({
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: {
        name: "check_status",
        arguments: { filing_id: "sbx_ok_legacyalias01" },
      },
    })
  );
  assert.equal(legacyStatusRes.status, 200);
  const legacyStatusJson = (await legacyStatusRes.json()) as {
    result: {
      isError: boolean;
      structuredContent: { filing_id: string; status: string };
    };
  };
  assert.equal(legacyStatusJson.result.isError, false);
  assert.equal(legacyStatusJson.result.structuredContent.filing_id, "sbx_ok_legacyalias01");

  // Compact JSON on resources/read
  const resRead = await POST(
    makeRpcRequest({
      jsonrpc: "2.0",
      id: 5,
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

test("POST /api/mcp prompts/list and prompts/get expose guided starter workflows", async () => {
  const listRes = await POST(
    makeRpcRequest({ jsonrpc: "2.0", id: 6, method: "prompts/list" })
  );
  assert.equal(listRes.status, 200);
  const listJson = (await listRes.json()) as {
    result: { prompts: Array<{ name: string; description: string }> };
  };
  assert.deepEqual(
    listJson.result.prompts.map((p) => p.name),
    [
      "file_form_7004_extension",
      "file_form_4868_extension",
      "troubleshoot_irs_reject",
    ]
  );

  const getRes = await POST(
    makeRpcRequest({
      jsonrpc: "2.0",
      id: 7,
      method: "prompts/get",
      params: {
        name: "file_form_7004_extension",
        arguments: { entity_type: "partnership (1065)", tax_year: "2026" },
      },
    })
  );
  assert.equal(getRes.status, 200);
  const getJson = (await getRes.json()) as {
    result: { messages: Array<{ role: string; content: { text: string } }> };
  };
  assert.equal(getJson.result.messages.length, 1);
  assert.match(getJson.result.messages[0].content.text, /prepare_7004_draft/);

  const badRes = await POST(
    makeRpcRequest({
      jsonrpc: "2.0",
      id: 8,
      method: "prompts/get",
      params: { name: "troubleshoot_irs_reject", arguments: {} },
    })
  );
  const badJson = (await badRes.json()) as { error?: { code: number } };
  assert.equal(badJson.error?.code, -32602);
});
