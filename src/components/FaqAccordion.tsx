"use client";

import { useId, useState } from "react";
import Link from "next/link";

export interface FaqLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
  links?: FaqLink[];
}

interface FaqAccordionProps {
  items: FaqItem[];
  defaultOpenIndices?: number[];
}

export function FaqAccordion({
  items,
  defaultOpenIndices = [],
}: FaqAccordionProps) {
  const baseId = useId();
  const [openIndices, setOpenIndices] = useState<Set<number>>(
    () => new Set(defaultOpenIndices)
  );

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

  return (
    <div className="rounded-[12px] border border-line bg-canvas px-5 py-2 shadow-[0_1px_2px_rgba(17,17,17,0.04)] sm:px-6">
      <div className="divide-y divide-line">
        {items.map((item, index) => {
          const isOpen = openIndices.has(index);
          const triggerId = `${baseId}-trigger-${index}`;
          const panelId = `${baseId}-panel-${index}`;

          return (
            <div key={item.question}>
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
                  <div className="pb-5 pr-7 text-[15px] leading-[1.68] text-ink/80 sm:text-[16px]">
                    <p>{item.answer}</p>
                    {item.links && item.links.length > 0 ? (
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[14px]">
                        {item.links.map((link) =>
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
