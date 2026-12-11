"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { BottomLineCallout } from "@/components/BottomLineCallout";

export interface FaqLink {
  label: string;
  href: string;
  external?: boolean;
}

export type SupportStatus = "Supported" | "Planned" | "Not Supported";

export interface FaqItem {
  id?: string;
  question: string;
  answer: string;
  takeaway?: string;
  supportStatus?: SupportStatus;
  supportNote?: string;
  links?: FaqLink[];
  sources?: FaqLink[];
}

interface FaqAccordionProps {
  items: FaqItem[];
  defaultOpenIndices?: number[];
  expandSignal?: { mode: "expand" | "collapse"; version: number } | null;
}

const STATUS_STYLES: Record<SupportStatus, string> = {
  Supported: "border-accent/25 bg-accent/10 text-accent",
  Planned: "border-line bg-surface text-ink",
  "Not Supported": "border-line bg-surface text-muted",
};

export function FaqAccordion({
  items,
  defaultOpenIndices = [],
  expandSignal = null,
}: FaqAccordionProps) {
  const baseId = useId();
  const [openIndices, setOpenIndices] = useState<Set<number>>(
    () => new Set(defaultOpenIndices)
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!expandSignal) return;
    if (expandSignal.mode === "expand") {
      setOpenIndices(new Set(items.map((_, idx) => idx)));
    } else {
      setOpenIndices(new Set());
    }
  }, [expandSignal, items]);

  useEffect(() => {
    function openFromHash() {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      const matchIndex = items.findIndex((item) => item.id === hash);
      if (matchIndex !== -1) {
        setOpenIndices((prev) => {
          const next = new Set(prev);
          next.add(matchIndex);
          return next;
        });
      }
    }

    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [items]);

  function toggle(index: number) {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }

  async function handleCopyAnchor(id: string) {
    try {
      const url = `${window.location.origin}${window.location.pathname}#${id}`;
      await navigator.clipboard.writeText(url);
      window.history.replaceState(null, "", `#${id}`);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1600);
    } catch {
      window.location.hash = id;
    }
  }

  return (
    <div className="rounded-[12px] border border-line bg-canvas px-5 py-2 shadow-[0_1px_2px_rgba(17,17,17,0.04)] sm:px-6">
      <div className="divide-y divide-line">
        {items.map((item, index) => {
          const isOpen = openIndices.has(index);
          const triggerId = `${baseId}-trigger-${index}`;
          const panelId = `${baseId}-panel-${index}`;

          return (
            <div
              key={item.id ?? item.question}
              id={item.id}
              className={item.id ? "scroll-mt-10" : undefined}
            >
              <h3 className="m-0">
                <button
                  id={triggerId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(index)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left text-[15.5px] font-medium leading-[1.45] text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 sm:py-[18px] sm:text-[17px]"
                >
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-4 w-4 shrink-0 items-center justify-center text-muted"
                  >
                    {isOpen ? (
                      <svg
                        viewBox="0 0 16 16"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      >
                        <path d="M3.5 8H12.5" />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 16 16"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      >
                        <path d="M8 3.5V12.5M3.5 8H12.5" />
                      </svg>
                    )}
                  </span>
                </button>
              </h3>

              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className={`grid transition-[grid-template-rows,opacity] duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none ${
                  isOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="pb-5 pr-4 text-[15px] leading-[1.68] text-ink/80 sm:pr-7 sm:text-[16px]">
                    {item.supportStatus ? (
                      <div className="mb-3 flex flex-wrap items-center gap-2 text-[12.5px]">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-medium ${STATUS_STYLES[item.supportStatus]}`}
                        >
                          TaxHoss Scope: {item.supportStatus}
                        </span>
                        {item.supportNote ? (
                          <span className="text-muted">{item.supportNote}</span>
                        ) : null}
                      </div>
                    ) : null}

                    <p>{item.answer}</p>

                    {item.takeaway ? (
                      <BottomLineCallout
                        text={item.takeaway}
                        className="mt-3.5"
                      />
                    ) : null}

                    {(item.links && item.links.length > 0) || item.id ? (
                      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[14px]">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                          {item.links?.map((link) =>
                            link.external ? (
                              <a
                                key={link.href}
                                href={link.href}
                                tabIndex={isOpen ? undefined : -1}
                                className="font-medium text-accent underline-offset-4 hover:underline"
                              >
                                {link.label} &rarr;
                              </a>
                            ) : (
                              <Link
                                key={link.href}
                                href={link.href}
                                tabIndex={isOpen ? undefined : -1}
                                className="font-medium text-accent underline-offset-4 hover:underline"
                              >
                                {link.label} &rarr;
                              </Link>
                            )
                          )}
                        </div>

                        {item.id ? (
                          <button
                            type="button"
                            tabIndex={isOpen ? undefined : -1}
                            onClick={() => handleCopyAnchor(item.id!)}
                            className="inline-flex items-center gap-1 text-[12.5px] text-muted transition hover:text-ink"
                            aria-label={`Copy direct link to ${item.question}`}
                          >
                            <span aria-hidden="true">#</span>
                            <span>
                              {copiedId === item.id ? "Link copied" : "Copy link"}
                            </span>
                          </button>
                        ) : null}
                      </div>
                    ) : null}

                    {item.sources && item.sources.length > 0 ? (
                      <div className="mt-3 border-t border-line/70 pt-2.5 text-[12.5px] text-muted">
                        <span className="font-medium text-ink/80">
                          Primary IRS sources:{" "}
                        </span>
                        {item.sources.map((src, sIdx) => (
                          <span key={src.href}>
                            <a
                              href={src.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              tabIndex={isOpen ? undefined : -1}
                              className="underline decoration-line underline-offset-4 transition hover:text-ink hover:decoration-ink"
                            >
                              {src.label}
                            </a>
                            {sIdx < item.sources!.length - 1 ? " · " : null}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
