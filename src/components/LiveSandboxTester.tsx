"use client";

import { useState } from "react";

type SandboxTab = "validate" | "draft" | "status";
type ScenarioKey = "accepted" | "reject_name_control" | "reject_duplicate_ein";

const SAMPLE_PAYLOAD = {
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
  tentative_tax_usd: 0,
  payments_and_credits_usd: 0,
};

const SCENARIO_LABELS: Record<ScenarioKey, string> = {
  accepted: "IRS Accepted",
  reject_name_control: "Reject R0000-900-01",
  reject_duplicate_ein: "Reject Duplicate EIN",
};

export function LiveSandboxTester() {
  const [activeTab, setActiveTab] = useState<SandboxTab>("validate");
  const [scenario, setScenario] = useState<ScenarioKey>("accepted");
  const [filingId, setFilingId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [responseJson, setResponseJson] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const curlCommand =
    activeTab === "validate"
      ? `curl -X POST https://www.taxhoss.com/api/v1/7004/validate \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(SAMPLE_PAYLOAD)}'`
      : activeTab === "draft"
        ? `curl -X POST https://www.taxhoss.com/api/v1/7004/draft \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify({
    ...SAMPLE_PAYLOAD,
    receipt_email: "ops@blueoak.example",
    sandbox_scenario: scenario,
  })}'`
        : `curl https://www.taxhoss.com/api/v1/7004/status/${
            filingId || "sbx_ok_demo1234"
          }`;

  async function handleRun() {
    setLoading(true);
    setStatusCode(null);

    try {
      let res: Response;
      if (activeTab === "validate") {
        res = await fetch("/api/v1/7004/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(SAMPLE_PAYLOAD),
        });
      } else if (activeTab === "draft") {
        res = await fetch("/api/v1/7004/draft", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...SAMPLE_PAYLOAD,
            receipt_email: "ops@blueoak.example",
            sandbox_scenario: scenario,
          }),
        });
      } else {
        const targetId = filingId.trim() || "sbx_ok_demo1234";
        res = await fetch(`/api/v1/7004/status/${encodeURIComponent(targetId)}`);
      }

      setStatusCode(res.status);
      const data = (await res.json()) as Record<string, unknown>;
      if (
        activeTab === "draft" &&
        typeof data.filing_id === "string" &&
        data.filing_id
      ) {
        setFilingId(data.filing_id);
      }
      setResponseJson(JSON.stringify(data, null, 2));
    } catch {
      setStatusCode(0);
      setResponseJson(
        JSON.stringify(
          { error: "NETWORK_ERROR", message: "Could not reach sandbox API." },
          null,
          2
        )
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleCopyCurl() {
    try {
      await navigator.clipboard.writeText(curlCommand);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <div className="overflow-hidden rounded-[14px] border border-line bg-canvas">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-accent" />
          <span className="text-[13px] font-medium text-ink">
            Live Free Validator &amp; Sandbox API
          </span>
        </div>
        <span className="font-mono text-[11.5px] text-muted">
          Zero PII persisted &middot; No auth required
        </span>
      </div>

      {/* Endpoint Selector */}
      <div className="border-b border-line px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist">
          {(
            [
              ["validate", "POST /validate_7004"],
              ["draft", "POST /prepare_7004_draft"],
              ["status", "GET /check_7004_status"],
            ] as [SandboxTab, string][]
          ).map(([tab, label]) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(tab);
                  setResponseJson("");
                  setStatusCode(null);
                }}
                className={`rounded-full border px-3 py-1 font-mono text-[12px] transition ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-canvas text-muted hover:border-ink/40 hover:text-ink"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {activeTab === "draft" && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[12px] text-muted">Sandbox scenario:</span>
            {(Object.keys(SCENARIO_LABELS) as ScenarioKey[]).map((key) => {
              const active = scenario === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setScenario(key)}
                  className={`rounded-full border px-2.5 py-0.5 text-[11.5px] transition ${
                    active
                      ? "border-accent bg-accent/10 font-medium text-accent"
                      : "border-line text-muted hover:text-ink"
                  }`}
                >
                  {SCENARIO_LABELS[key]}
                </button>
              );
            })}
          </div>
        )}

        {activeTab === "status" && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <label
              htmlFor="sandbox-filing-id"
              className="text-[12px] text-muted"
            >
              filing_id:
            </label>
            <input
              id="sandbox-filing-id"
              type="text"
              value={filingId}
              onChange={(e) => setFilingId(e.target.value)}
              placeholder="sbx_ok_demo1234 (or run draft first)"
              className="min-w-[220px] flex-1 rounded-[8px] border border-line bg-surface px-2.5 py-1 font-mono text-[12px] text-ink focus:border-ink focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Request & Action */}
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11.5px] text-muted">
            cURL example
          </span>
          <button
            type="button"
            onClick={handleCopyCurl}
            className="text-[12px] text-muted transition hover:text-ink"
          >
            {copied ? "Copied" : "Copy cURL"}
          </button>
        </div>

        <pre className="mt-2 overflow-x-auto rounded-[10px] border border-line bg-surface p-3.5 font-mono text-[12px] leading-[1.55] text-ink">
          <code>{curlCommand}</code>
        </pre>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleRun}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center rounded-[10px] bg-ink px-4 text-[13.5px] font-medium text-white transition hover:bg-ink/90 disabled:opacity-60"
          >
            {loading
              ? "Calling live endpoint..."
              : activeTab === "validate"
                ? "Run validate_7004 live"
                : activeTab === "draft"
                  ? "Run sandbox prepare_7004_draft"
                  : "Poll sandbox check_7004_status"}
          </button>

          {activeTab === "draft" && filingId && (
            <button
              type="button"
              onClick={() => {
                setActiveTab("status");
                setResponseJson("");
                setStatusCode(null);
              }}
              className="font-mono text-[12px] text-accent underline underline-offset-4 hover:text-ink"
            >
              Poll {filingId} &rarr;
            </button>
          )}
        </div>

        {responseJson && (
          <div className="mt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11.5px] text-muted">
                Live response
              </span>
              {statusCode !== null && (
                <span
                  className={`font-mono text-[11.5px] font-medium ${
                    statusCode >= 200 && statusCode < 300
                      ? "text-accent"
                      : "text-red-600"
                  }`}
                >
                  HTTP {statusCode}
                </span>
              )}
            </div>
            <pre className="mt-1.5 max-h-[320px] overflow-auto rounded-[10px] border border-line bg-surface p-3.5 font-mono text-[12px] leading-[1.55] text-ink">
              <code>{responseJson}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
