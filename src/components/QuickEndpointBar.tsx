"use client";

import { useEffect, useRef, useState } from "react";
import { SITE_CONFIG } from "@/lib/config";

type EndpointMode = "mcp" | "rest";

const ENDPOINTS: Record<
  EndpointMode,
  {
    label: string;
    method?: string;
    display: string;
    copyValue: string;
  }
> = {
  mcp: {
    label: "MCP",
    display: SITE_CONFIG.mcpEndpoint,
    copyValue: SITE_CONFIG.mcpEndpoint,
  },
  rest: {
    label: "REST",
    method: "POST",
    display: SITE_CONFIG.validateEndpoint,
    copyValue: SITE_CONFIG.validateEndpoint,
  },
};

export function QuickEndpointBar() {
  const [mode, setMode] = useState<EndpointMode>("mcp");
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const current = ENDPOINTS[mode];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(current.copyValue);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className="th-arrive-up mt-5 flex w-full max-w-[540px] items-center gap-2 rounded-[11px] border border-line bg-surface/80 p-1.5 pl-2 shadow-[0_1px_2px_rgba(17,17,17,0.03)] backdrop-blur-sm transition-colors hover:border-[#DCDCD4]"
      style={{ animationDelay: "620ms" }}
    >
      <div
        role="tablist"
        aria-label="Endpoint protocol"
        className="flex shrink-0 items-center rounded-[7px] bg-canvas p-0.5 ring-1 ring-line"
      >
        {(["mcp", "rest"] as const).map((key) => {
          const active = mode === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setMode(key);
                setCopied(false);
              }}
              className={`rounded-[5px] px-2 py-0.5 font-mono text-[11px] font-medium transition-colors ${
                active
                  ? "bg-ink text-canvas"
                  : "text-muted hover:text-ink"
              }`}
            >
              {ENDPOINTS[key].label}
            </button>
          );
        })}
      </div>

      <code className="min-w-0 flex-1 truncate px-1.5 font-mono text-[12px] text-ink/90 sm:text-[12.5px]">
        {current.method && (
          <span className="mr-1.5 font-medium text-accent">
            {current.method}
          </span>
        )}
        {current.display}
      </code>

      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Copy ${current.label} endpoint`}
        className={`inline-flex shrink-0 items-center gap-1.5 rounded-[7px] border px-2.5 py-1 text-[12px] font-medium transition-all ${
          copied
            ? "border-accent/30 bg-accent/10 text-accent"
            : "border-line bg-canvas text-muted hover:border-ink/20 hover:text-ink"
        }`}
      >
        {copied ? (
          <>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3.5 8.5L6.5 11.5L12.5 4.5" />
            </svg>
            <span>Copied</span>
          </>
        ) : (
          <>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="5.5" y="5.5" width="7.5" height="7.5" rx="1.5" />
              <path d="M3.5 10.5H3A1.5 1.5 0 0 1 1.5 9V3A1.5 1.5 0 0 1 3 1.5H9A1.5 1.5 0 0 1 10.5 3v.5" />
            </svg>
            <span>Copy</span>
          </>
        )}
      </button>
    </div>
  );
}
