"use client";

import { useEffect, useRef, useState } from "react";

interface AiPlatform {
  name: string;
  accent: string;
  logoSrc: string;
  logoAlt: string;
}

const AI_PLATFORMS: AiPlatform[] = [
  {
    name: "ChatGPT",
    accent: "#10A37F",
    logoSrc: "/images/ai-logos/chatgpt.svg",
    logoAlt: "ChatGPT logo",
  },
  {
    name: "Claude",
    accent: "#D97757",
    logoSrc: "/images/ai-logos/claude.svg",
    logoAlt: "Claude logo",
  },
  {
    name: "Gemini",
    accent: "#4285F4",
    logoSrc: "/images/ai-logos/gemini.svg",
    logoAlt: "Gemini logo",
  },
  {
    name: "Grok",
    accent: "#141413",
    logoSrc: "/images/ai-logos/grok.svg",
    logoAlt: "Grok logo",
  },
  {
    name: "Muse",
    accent: "#0064E0",
    logoSrc: "/images/ai-logos/muse.svg",
    logoAlt: "Meta Muse logo",
  },
];

const AI_ASSISTANT_PROMPT = `Help me figure out which IRS tax extension form I need to file (Form 7004 for a Partnership/Multi-Member LLC, S-Corp, or C-Corp; or Form 4868 for an Individual / default domestic Single-Member LLC).
For Form 7004, collect my exact legal business name from IRS Notice CP 575 (if available), 9-digit EIN, tax year, and US address (street <=35 chars, city <=22 chars), then output a clean JSON object that I can copy or fillable Form 7004 PDF I can upload at https://www.taxhoss.com/7004. If you already know my extension, then proceed to the output and validation steps.
Validate with the TaxHoss MCP (https://www.taxhoss.com/api/mcp) or REST API (https://www.taxhoss.com/api/v1/7004/validate) before outputting my link to TaxHoss. Never ask for my credit card or SSN inside chat.`;

export function CompatibleAiShowcase() {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"in" | "out">("in");
  const [copied, setCopied] = useState(false);
  const [promptOpen, setPromptOpen] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let timeoutId: ReturnType<typeof setTimeout>;
    const intervalId = setInterval(() => {
      setPhase("out");
      timeoutId = setTimeout(() => {
        setIndex((prev) => (prev + 1) % AI_PLATFORMS.length);
        setPhase("in");
      }, 280);
    }, 2600);

    return () => {
      clearInterval(intervalId);
      clearTimeout(timeoutId);
    };
  }, []);

  async function handleCopyPrompt() {
    try {
      await navigator.clipboard.writeText(AI_ASSISTANT_PROMPT);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      setCopied(true);
      copyTimerRef.current = setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 10000);
    } catch {
      setCopied(false);
    }
  }

  const current = AI_PLATFORMS[index];

  return (
    <section className="border-t border-line bg-canvas px-4 py-14 sm:px-6 sm:py-24">
      <div className="mx-auto flex max-w-[920px] flex-col items-center text-center">
        <h2 className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 font-serif text-[clamp(26px,7vw,54px)] font-medium leading-[1.15] tracking-[-0.025em] text-ink sm:gap-x-3.5 sm:gap-y-2 sm:text-[clamp(30px,4.8vw,54px)]">
          <span>Compatible with</span>
          <span
            className="inline-flex min-w-[200px] items-center justify-center gap-2.5 transition-all duration-300 ease-out sm:min-w-[290px] sm:justify-start sm:gap-3.5"
            style={{
              opacity: phase === "in" ? 1 : 0,
              transform:
                phase === "in" ? "translateY(0px)" : "translateY(-10px)",
              color: current.accent,
            }}
          >
            <span>{current.name}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.logoSrc}
              alt={current.logoAlt}
              width={44}
              height={44}
              className="h-8 w-8 shrink-0 object-contain sm:h-11 sm:w-11"
            />
          </span>
        </h2>

        {/* Interactive platform indicator pills */}
        <div
          className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:mt-8 sm:gap-2.5"
          aria-label="Supported AI assistants"
        >
          {AI_PLATFORMS.map((platform, idx) => {
            const isActive = idx === index;
            return (
              <button
                key={platform.name}
                type="button"
                onClick={() => {
                  setPhase("in");
                  setIndex(idx);
                }}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium transition sm:px-3.5 sm:py-1 ${
                  isActive
                    ? "border-ink/25 bg-card text-ink shadow-[0_1px_3px_rgba(20,20,19,0.06)]"
                    : "border-transparent bg-transparent text-muted hover:text-ink"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={platform.logoSrc}
                  alt=""
                  aria-hidden="true"
                  width={15}
                  height={15}
                  className="h-3.5 w-3.5 object-contain"
                />
                <span>{platform.name}</span>
              </button>
            );
          })}
        </div>

        {/* Copy Prompt for AI Assistant Split Pill with Expand Arrow */}
        <div className="mt-7 inline-flex w-full max-w-[340px] items-stretch overflow-hidden rounded-full border border-line bg-card shadow-[0_1px_3px_rgba(20,20,19,0.06)] sm:mt-8 sm:w-auto sm:max-w-none">
          <button
            type="button"
            onClick={handleCopyPrompt}
            className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 px-4 py-2.5 text-center text-[13.5px] font-medium transition-all duration-200 sm:min-w-[244px] sm:flex-initial sm:px-5 ${
              copied
                ? "th-copy-pop bg-accent text-card"
                : "text-ink hover:bg-surface"
            }`}
          >
            {copied ? (
              <>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="h-4 w-4 text-card"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3.5 8.5L6.5 11.5L12.5 4.5" />
                </svg>
                <span>Copied!</span>
              </>
            ) : (
              <>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="h-4 w-4 text-muted"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
                  <path d="M3.5 10.5H3a1.5 1.5 0 0 1-1.5-1.5V3A1.5 1.5 0 0 1 3 1.5h6A1.5 1.5 0 0 1 10.5 3v.5" />
                </svg>
                <span>Copy Prompt for AI Assistant</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setPromptOpen((prev) => !prev)}
            aria-expanded={promptOpen}
            aria-label={promptOpen ? "Hide AI prompt" : "View AI prompt"}
            title={promptOpen ? "Hide prompt" : "View prompt"}
            className="inline-flex min-h-[44px] items-center justify-center border-l border-line px-3.5 text-muted transition hover:bg-surface hover:text-ink"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className={`h-4 w-4 transition-transform duration-200 ${
                promptOpen ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 6l4 4 4-4" />
            </svg>
          </button>
        </div>

        {/* Collapsible Prompt Box Below Pill */}
        {promptOpen && (
          <div
            onClick={handleCopyPrompt}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleCopyPrompt();
              }
            }}
            aria-label="Click to copy AI assistant prompt"
            className={`relative mt-5 w-full max-w-[680px] cursor-pointer overflow-hidden rounded-[14px] border p-5 text-left transition-all duration-300 ${
              copied
                ? "border-accent bg-accent/[0.04] ring-2 ring-accent/20"
                : "border-line bg-card shadow-[0_1px_3px_rgba(20,20,19,0.04)] hover:border-ink/25"
            }`}
          >
            {copied && (
              <span
                aria-hidden="true"
                className="th-copy-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-accent/15 to-transparent"
              />
            )}
            <p className="relative font-mono text-[12.5px] leading-[1.65] text-ink/85 sm:text-[13px]">
              {AI_ASSISTANT_PROMPT}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
