"use client";

import Link from "next/link";
import { useState } from "react";
import { SITE_CONFIG } from "@/lib/config";
import { SAMPLE_FORM_7004_JSON } from "@/lib/form7004Ingest";
import { SAMPLE_FORM_4868_JSON } from "@/lib/form4868Ingest";

type ClientGuideTab = "connector" | "mcp_json" | "openapi";

interface McpDirectHandoffPanelProps {
  form: "7004" | "4868";
}

interface SimulatedHandoffResult {
  filing_id: string;
  review_url: string;
  review_path: string;
  derived_name_control: string;
  expires_at: string;
  tool_name: string;
}

export function McpDirectHandoffPanel({ form }: McpDirectHandoffPanelProps) {
  const [clientTab, setClientTab] = useState<ClientGuideTab>("connector");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isRunningDemo, setIsRunningDemo] = useState(false);
  const [demoError, setDemoError] = useState<string | null>(null);
  const [demoResult, setDemoResult] = useState<SimulatedHandoffResult | null>(
    null
  );

  const is4868 = form === "4868";
  const mcpUrl = SITE_CONFIG.mcpEndpoint;
  const openApiUrl = `${SITE_CONFIG.url}/openapi.json`;
  const toolValidate = is4868 ? "validate_4868" : "validate_7004";
  const toolPrepare = is4868 ? "prepare_4868_draft" : "prepare_filing_draft";
  const toolStatus = is4868 ? "check_4868_status" : "check_status";
  const priceLabel = is4868 ? "$5" : "$9";

  const chatPrompt = is4868
    ? `Use the TaxHoss MCP server to validate my IRS Form 4868 extension with validate_4868 and then call prepare_4868_draft so I get a 1-click hosted review link. Do NOT ask for my SSN in chat—I will enter my SSN directly on the TaxHoss review page.`
    : `Use the TaxHoss MCP server to validate my IRS Form 7004 business extension with validate_7004 and then call prepare_filing_draft so I get a 1-click hosted review & IRC §7216 authorization link.`;

  const mcpConfigJson = JSON.stringify(
    {
      mcpServers: {
        taxhoss: {
          url: mcpUrl,
        },
      },
    },
    null,
    2
  );

  async function copyText(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  async function runLiveMcpDemo() {
    setIsRunningDemo(true);
    setDemoError(null);
    setDemoResult(null);

    try {
      const toolArgs = is4868
        ? {
            filing_status: SAMPLE_FORM_4868_JSON.filing_status,
            first_name: SAMPLE_FORM_4868_JSON.first_name,
            middle_initial: SAMPLE_FORM_4868_JSON.middle_initial || undefined,
            last_name: SAMPLE_FORM_4868_JSON.last_name,
            is_single_member_llc: SAMPLE_FORM_4868_JSON.is_single_member_llc,
            tax_year: SAMPLE_FORM_4868_JSON.tax_year,
            address: {
              street: SAMPLE_FORM_4868_JSON.address.street,
              city: SAMPLE_FORM_4868_JSON.address.city,
              state: SAMPLE_FORM_4868_JSON.address.state,
              zip: SAMPLE_FORM_4868_JSON.address.zip,
            },
            estimated_total_tax_usd:
              SAMPLE_FORM_4868_JSON.estimated_total_tax_usd,
            total_payments_usd: SAMPLE_FORM_4868_JSON.total_payments_usd,
            receipt_email: SAMPLE_FORM_4868_JSON.receipt_email,
          }
        : {
            entity_name: SAMPLE_FORM_7004_JSON.entity_name,
            ein: SAMPLE_FORM_7004_JSON.ein,
            form_code: SAMPLE_FORM_7004_JSON.form_code,
            tax_year: SAMPLE_FORM_7004_JSON.tax_year,
            address: {
              street: SAMPLE_FORM_7004_JSON.address.street,
              city: SAMPLE_FORM_7004_JSON.address.city,
              state: SAMPLE_FORM_7004_JSON.address.state,
              zip: SAMPLE_FORM_7004_JSON.address.zip,
            },
            tentative_tax_usd: SAMPLE_FORM_7004_JSON.tentative_tax_usd,
            payments_and_credits_usd:
              SAMPLE_FORM_7004_JSON.payments_and_credits_usd,
            receipt_email: SAMPLE_FORM_7004_JSON.receipt_email,
          };

      const res = await fetch("/api/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: `demo_${form}_${Date.now()}`,
          method: "tools/call",
          params: {
            name: toolPrepare,
            arguments: toolArgs,
          },
        }),
      });

      const rpc = (await res.json()) as {
        result?: {
          isError?: boolean;
          structuredContent?: Record<string, unknown>;
        };
        error?: { message?: string };
      };

      const content = rpc?.result?.structuredContent;
      if (
        !res.ok ||
        rpc.error ||
        rpc.result?.isError ||
        !content ||
        typeof content.review_url !== "string"
      ) {
        setDemoError(
          rpc?.error?.message ||
            (typeof content?.message === "string"
              ? content.message
              : "MCP demo call did not return a hosted review link.")
        );
        return;
      }

      const reviewUrl = content.review_url;
      const reviewPath =
        typeof content.review_path === "string"
          ? content.review_path
          : reviewUrl.replace(/^https?:\/\/[^/]+/, "");

      setDemoResult({
        filing_id: String(content.filing_id ?? ""),
        review_url: reviewUrl,
        review_path: reviewPath,
        derived_name_control: String(content.derived_name_control ?? ""),
        expires_at: String(content.expires_at ?? ""),
        tool_name: toolPrepare,
      });
    } catch {
      setDemoError("Network error reaching /api/mcp. Please retry.");
    } finally {
      setIsRunningDemo(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Intro & Zero-Copy-Paste Explanation */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-accent">
            ZERO COPY-PASTE &middot; LIVE MCP v0.4.0
          </span>
          <span className="font-mono text-[11.5px] text-muted">
            Zero auth required &middot; {priceLabel} flat at Step 2
          </span>
        </div>
        <p className="text-[13.5px] leading-[1.6] text-muted">
          Connect your AI assistant directly to TaxHoss via{" "}
          <strong className="font-medium text-ink">
            Model Context Protocol (MCP)
          </strong>
          . Your chatbot calls{" "}
          <code className="font-mono text-[12px] text-ink">{toolValidate}</code>{" "}
          &rarr;{" "}
          <code className="font-mono text-[12px] text-ink">{toolPrepare}</code>{" "}
          and hands you a single pre-filled 30-minute link to sign IRC §7216
          {is4868 ? ", enter your SSN securely," : ""} and pay—no copying JSON
          or downloading PDFs.
        </p>
      </div>

      {/* Live Endpoint URL Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-line bg-canvas px-4 py-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted">
            Streamable HTTP MCP Server URL
          </p>
          <p className="mt-0.5 truncate font-mono text-[13px] font-medium text-ink">
            {mcpUrl}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void copyText("mcp_url", mcpUrl)}
          className="shrink-0 rounded-[8px] bg-ink px-3.5 py-1.5 font-mono text-[12px] font-medium text-canvas transition hover:bg-ink/90"
        >
          {copiedKey === "mcp_url" ? "Copied URL" : "Copy MCP URL"}
        </button>
      </div>

      {/* Client Setup Selector */}
      <div className="rounded-[12px] border border-line bg-canvas p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <div className="inline-flex flex-wrap gap-1.5 text-[12px]">
            {(
              [
                { id: "connector", label: "Claude / ChatGPT Connector" },
                { id: "mcp_json", label: "Cursor / Claude Desktop" },
                { id: "openapi", label: "ChatGPT GPT Action / REST" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setClientTab(item.id)}
                className={`rounded-[7px] px-2.5 py-1 font-medium transition ${
                  clientTab === item.id
                    ? "bg-ink text-canvas"
                    : "border border-line bg-surface text-muted hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <Link
            href="/developers"
            className="font-mono text-[11.5px] text-accent underline decoration-accent/40 underline-offset-4 hover:text-ink"
          >
            Full API &amp; MCP docs &rarr;
          </Link>
        </div>

        {clientTab === "connector" && (
          <div className="mt-3.5 space-y-3 text-[13px] text-muted">
            <ol className="list-decimal space-y-1.5 pl-4">
              <li>
                In <strong className="text-ink">Claude</strong> (Settings &rarr;
                Connectors &rarr; Add Custom Connector) or{" "}
                <strong className="text-ink">ChatGPT</strong> (Settings &rarr;
                Apps &amp; Connectors), paste{" "}
                <code className="font-mono text-[12px] text-ink">{mcpUrl}</code>{" "}
                with authentication set to <strong className="text-ink">None</strong>.
              </li>
              <li>
                Send a prompt like the one below — your chatbot validates your
                fields and replies with a 1-click TaxHoss review link.
              </li>
            </ol>

            <div className="rounded-[9px] border border-line bg-surface p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-accent">
                  Example prompt for your connected chatbot
                </span>
                <button
                  type="button"
                  onClick={() => void copyText("prompt", chatPrompt)}
                  className="rounded-[6px] border border-line px-2 py-0.5 font-mono text-[11px] text-ink hover:border-ink/40"
                >
                  {copiedKey === "prompt" ? "Copied" : "Copy prompt"}
                </button>
              </div>
              <p className="mt-1.5 font-mono text-[12px] leading-[1.55] text-ink">
                {chatPrompt}
              </p>
            </div>
          </div>
        )}

        {clientTab === "mcp_json" && (
          <div className="mt-3.5 space-y-2.5 text-[13px] text-muted">
            <div className="flex items-center justify-between gap-2">
              <span>
                Add this block to{" "}
                <code className="font-mono text-[12px] text-ink">
                  .cursor/mcp.json
                </code>{" "}
                or Claude Desktop&apos;s MCP config:
              </span>
              <button
                type="button"
                onClick={() => void copyText("mcp_json", mcpConfigJson)}
                className="rounded-[6px] border border-line bg-surface px-2.5 py-1 font-mono text-[11px] text-ink hover:border-ink/40"
              >
                {copiedKey === "mcp_json" ? "Copied JSON" : "Copy config"}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-[9px] border border-line bg-surface p-3 font-mono text-[12px] leading-[1.55] text-ink">
              {mcpConfigJson}
            </pre>
            <p className="font-mono text-[11.5px] text-muted">
              Available tools: {toolValidate}, {toolPrepare}, {toolStatus}
              {is4868 ? "" : ", derive_name_control, explain_reject_code"}
            </p>
          </div>
        )}

        {clientTab === "openapi" && (
          <div className="mt-3.5 space-y-2.5 text-[13px] text-muted">
            <p>
              Building a <strong className="text-ink">ChatGPT Custom GPT</strong>{" "}
              or custom backend agent? Import our OpenAPI 3.1 schema directly —
              it exposes{" "}
              <code className="font-mono text-[12px] text-ink">
                POST /api/v1/{form}/draft
              </code>{" "}
              which returns the exact same hosted review URL.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[9px] border border-line bg-surface px-3 py-2">
              <code className="truncate font-mono text-[12px] text-ink">
                {openApiUrl}
              </code>
              <button
                type="button"
                onClick={() => void copyText("openapi", openApiUrl)}
                className="rounded-[6px] border border-line px-2.5 py-1 font-mono text-[11px] text-ink hover:border-ink/40"
              >
                {copiedKey === "openapi" ? "Copied" : "Copy OpenAPI URL"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Live Interactive MCP Handoff Demo */}
      <div className="rounded-[12px] border border-line bg-canvas p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[13.5px] font-medium text-ink">
              See the chatbot handoff live
            </p>
            <p className="mt-0.5 text-[12.5px] text-muted">
              Calls{" "}
              <code className="font-mono text-[11.5px] text-ink">
                POST /api/mcp
              </code>{" "}
              (<code className="font-mono text-[11.5px] text-ink">{toolPrepare}</code>)
              with sample {is4868 ? "Form 4868" : "Form 7004"} data and returns a
              real 30-minute hosted review link.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void runLiveMcpDemo()}
            disabled={isRunningDemo}
            className="shrink-0 rounded-[9px] bg-ink px-4 py-2 text-[13px] font-medium text-canvas transition hover:bg-ink/90 disabled:opacity-60"
          >
            {isRunningDemo
              ? "Calling /api/mcp..."
              : `Simulate MCP ${toolPrepare}`}
          </button>
        </div>

        {demoError && (
          <div
            role="alert"
            className="mt-3 rounded-[9px] border border-red-200 bg-red-50/70 px-3.5 py-2.5 text-[12.5px] text-red-900"
          >
            {demoError}
          </div>
        )}

        {demoResult && (
          <div className="mt-3.5 space-y-3 rounded-[10px] border border-accent/30 bg-accent/5 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11.5px] font-medium text-accent">
                MCP tools/call succeeded &middot; Name Control{" "}
                {demoResult.derived_name_control || "—"} &middot;{" "}
                {demoResult.filing_id}
              </span>
              <Link
                href={demoResult.review_path}
                className="rounded-[8px] bg-accent px-3.5 py-1.5 text-[12.5px] font-medium text-canvas transition hover:bg-accent/90"
              >
                Open Pre-Filled Review Link &rarr;
              </Link>
            </div>
            <p className="truncate font-mono text-[12px] text-muted">
              {demoResult.review_url}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
