"use client";

import { useState } from "react";
import { FaqAccordion, type FaqItem } from "@/components/FaqAccordion";

export interface ExtensionCluster {
  id: string;
  shortLabel: string;
  title: string;
  items: FaqItem[];
}

interface ExtensionsHubClientProps {
  clusters: ExtensionCluster[];
}

export function ExtensionsHubClient({ clusters }: ExtensionsHubClientProps) {
  const [expandSignal, setExpandSignal] = useState<{
    mode: "expand" | "collapse";
    version: number;
  } | null>(null);
  const [allExpanded, setAllExpanded] = useState(false);

  function handleToggleAll() {
    const nextMode = allExpanded ? "collapse" : "expand";
    setAllExpanded(!allExpanded);
    setExpandSignal((prev) => ({
      mode: nextMode,
      version: (prev?.version ?? 0) + 1,
    }));
  }

  return (
    <>
      {/* Compact On-Page Quick Jump / TOC + Expand/Collapse Control */}
      <div className="mb-10 flex flex-col gap-3 border-y border-line py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <nav
          aria-label="On-page table of contents"
          className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13.5px]"
        >
          {clusters.map((cluster) => (
            <a
              key={cluster.id}
              href={`#${cluster.id}`}
              className="text-muted transition hover:text-ink"
            >
              {cluster.shortLabel}
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={handleToggleAll}
          className="shrink-0 self-start text-[13px] font-medium text-accent underline-offset-4 transition hover:underline sm:self-auto"
        >
          {allExpanded ? "Collapse all 20" : "Expand all 20"}
        </button>
      </div>

      {/* 4 Grouped Single-Card Accordions (first item per cluster open by default) */}
      <div className="space-y-12">
        {clusters.map((cluster) => (
          <section key={cluster.id} id={cluster.id} className="scroll-mt-10">
            <h2 className="mb-3 px-1 text-[16px] font-semibold tracking-[-0.015em] text-ink">
              {cluster.title}
            </h2>
            <FaqAccordion
              items={cluster.items}
              defaultOpenIndices={[0]}
              expandSignal={expandSignal}
            />
          </section>
        ))}
      </div>
    </>
  );
}
