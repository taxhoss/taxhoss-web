"use client";

import { useState } from "react";

const SNIPPETS = [
  {
    id: "mcp",
    label: "MCP",
    filename: "mcp.json",
    code: `{
  "mcpServers": {
    "taxhoss": {
      "type": "streamable-http",
      "url": "https://mcp.taxhoss.com/mcp"
    }
  }
}`,
  },
  {
    id: "curl",
    label: "cURL",
    filename: "terminal",
    code: `curl -X POST https://api.taxhoss.com/v1/7004/validate \\
  -H "Content-Type: application/json" \\
  -d '{
    "entity_name": "Juniper Supply LLC",
    "ein": "84-2917345",
    "form_code": "09",
    "tax_year": 2026,
    "address": {
      "street": "120 Market St",
      "city": "Austin", "state": "TX", "zip": "78701"
    }
  }'`,
  },
  {
    id: "node",
    label: "Node.js",
    filename: "file-extension.ts",
    code: `const res = await fetch("https://api.taxhoss.com/v1/7004/validate", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    entity_name: "Juniper Supply LLC",
    ein: "84-2917345",
    form_code: "09",
    tax_year: 2026,
    address: { street: "120 Market St", city: "Austin", state: "TX", zip: "78701" },
  }),
});

const { valid, derived_name_control } = await res.json();`,
  },
  {
    id: "python",
    label: "Python",
    filename: "file_extension.py",
    code: `import requests

res = requests.post(
    "https://api.taxhoss.com/v1/7004/validate",
    json={
        "entity_name": "Juniper Supply LLC",
        "ein": "84-2917345",
        "form_code": "09",
        "tax_year": 2026,
        "address": {"street": "120 Market St", "city": "Austin",
                    "state": "TX", "zip": "78701"},
    },
)

print(res.json()["derived_name_control"])  # "JUNI"`,
  },
];

export function CodeShowcase() {
  const [activeId, setActiveId] = useState(SNIPPETS[0].id);
  const [copied, setCopied] = useState(false);
  const active = SNIPPETS.find((s) => s.id === activeId) ?? SNIPPETS[0];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(active.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      id="features"
      aria-labelledby="integrate-heading"
      className="mx-auto mt-32 max-w-[1200px] px-6"
    >
      <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.25fr]">
        <div className="lg:pt-6">
          <p className="text-[14px] text-muted">Developer experience</p>
          <h2
            id="integrate-heading"
            className="th-display-gradient mt-3 text-balance font-serif text-[clamp(40px,5vw,60px)] leading-[1.02] tracking-[-0.01em]"
          >
            Integrate this weekend
          </h2>
          <p className="mt-5 max-w-[420px] text-pretty text-[16px] leading-relaxed text-muted">
            Three tools. One validates, one creates a checkout link, one polls
            the IRS acknowledgment. Drop the MCP server into any agent, or call
            the HTTP API directly.
          </p>
          <ul className="mt-8 flex flex-col gap-3 font-mono text-[13px] text-muted">
            <li>
              <span className="text-ink">validate_7004</span> &mdash; stateless,
              zero PII stored
            </li>
            <li>
              <span className="text-ink">create_checkout_link</span> &mdash;
              30-minute review link
            </li>
            <li>
              <span className="text-ink">check_status</span> &mdash; IRS MeF
              acknowledgment
            </li>
          </ul>
        </div>

        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-2">
            <div role="tablist" aria-label="Code language" className="flex">
              {SNIPPETS.map((snippet) => {
                const selected = snippet.id === activeId;
                return (
                  <button
                    key={snippet.id}
                    type="button"
                    role="tab"
                    id={`tab-${snippet.id}`}
                    aria-selected={selected}
                    aria-controls={`panel-${snippet.id}`}
                    onClick={() => setActiveId(snippet.id)}
                    className={`relative px-3 py-3.5 text-[13px] transition-colors ${
                      selected ? "text-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    {snippet.label}
                    {selected && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3 -bottom-px h-px bg-ink"
                      />
                    )}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="mr-2 rounded-md px-2.5 py-1 text-[12px] text-muted transition-colors hover:bg-line hover:text-ink"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>

          <div
            role="tabpanel"
            id={`panel-${active.id}`}
            aria-labelledby={`tab-${active.id}`}
          >
            <p className="px-5 pt-4 font-mono text-[12px] text-muted/70">
              {active.filename}
            </p>
            <pre className="min-h-[340px] overflow-x-auto px-5 pb-6 pt-3 font-mono text-[13px] leading-[1.7] text-ink/90">
              <code>{active.code}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
