"use client";

import { useEffect, useState } from "react";

interface AiPlatform {
  name: string;
  accent: string;
  renderIcon: () => React.ReactNode;
}

const AI_PLATFORMS: AiPlatform[] = [
  {
    name: "ChatGPT",
    accent: "#10A37F",
    renderIcon: () => (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-9 w-9 sm:h-11 sm:w-11"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3.2a4.4 4.4 0 0 1 3.8 2.2l.4.7a4.4 4.4 0 0 1 3.8 4.3c0 1.4-.7 2.7-1.8 3.5a4.4 4.4 0 0 1-2.2 6 4.4 4.4 0 0 1-4-.2 4.4 4.4 0 0 1-6-2.2 4.4 4.4 0 0 1-2-5.7A4.4 4.4 0 0 1 6.2 6a4.4 4.4 0 0 1 5.8-2.8z" />
        <polygon points="12 8.2 15.3 10.1 15.3 13.9 12 15.8 8.7 13.9 8.7 10.1" />
      </svg>
    ),
  },
  {
    name: "Claude",
    accent: "#D97757",
    renderIcon: () => (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-9 w-9 sm:h-11 sm:w-11"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <line x1="12" y1="2.5" x2="12" y2="21.5" />
        <line x1="2.5" y1="12" x2="21.5" y2="12" />
        <line x1="5.3" y1="5.3" x2="18.7" y2="18.7" />
        <line x1="18.7" y1="5.3" x2="5.3" y2="18.7" />
        <line x1="8.3" y1="3.2" x2="15.7" y2="20.8" strokeWidth="1.5" />
        <line x1="20.8" y1="8.3" x2="3.2" y2="15.7" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    name: "Gemini",
    accent: "#4285F4",
    renderIcon: () => (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-9 w-9 sm:h-11 sm:w-11"
        fill="currentColor"
      >
        <path d="M12 2C12.8 7.5 16.5 11.2 22 12C16.5 12.8 12.8 16.5 12 22C11.2 16.5 7.5 12.8 2 12C7.5 11.2 11.2 7.5 12 2Z" />
      </svg>
    ),
  },
  {
    name: "Grok",
    accent: "#141413",
    renderIcon: () => (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-9 w-9 sm:h-11 sm:w-11"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M18.8 7.2A8.5 8.5 0 1 0 20.4 13" />
        <line x1="5.5" y1="18.5" x2="20" y2="4" />
      </svg>
    ),
  },
  {
    name: "Muse",
    accent: "#1F6B4E",
    renderIcon: () => (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-9 w-9 sm:h-11 sm:w-11"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 18.5V6.5l8 7.5 8-7.5v12" />
        <circle cx="12" cy="5.5" r="1.4" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
];

export function CompatibleAiShowcase() {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"in" | "out">("in");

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

  const current = AI_PLATFORMS[index];

  return (
    <section className="border-t border-line bg-canvas px-6 py-20 sm:py-24">
      <div className="mx-auto flex max-w-[920px] flex-col items-center text-center">
        <h2 className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2 font-serif text-[clamp(30px,4.8vw,54px)] font-medium leading-[1.15] tracking-[-0.025em] text-ink">
          <span>Compatible with</span>
          <span
            className="inline-flex min-w-[230px] items-center justify-center gap-3 transition-all duration-300 ease-out sm:min-w-[280px] sm:justify-start"
            style={{
              opacity: phase === "in" ? 1 : 0,
              transform:
                phase === "in" ? "translateY(0px)" : "translateY(-10px)",
              color: current.accent,
            }}
          >
            <span>{current.name}</span>
            <span className="inline-flex shrink-0 items-center justify-center">
              {current.renderIcon()}
            </span>
          </span>
        </h2>

        {/* Subtle interactive indicator pills */}
        <div
          className="mt-8 flex flex-wrap items-center justify-center gap-2.5"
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
                className={`rounded-full border px-3.5 py-1 text-[13px] font-medium transition ${
                  isActive
                    ? "border-ink/25 bg-card text-ink shadow-[0_1px_3px_rgba(20,20,19,0.06)]"
                    : "border-transparent bg-transparent text-muted hover:text-ink"
                }`}
              >
                {platform.name}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
