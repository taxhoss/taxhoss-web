"use client";

export type BinderIntakeTab = "pdf" | "json" | "manual" | "mcp";

interface BinderTabBarProps {
  activeTab: BinderIntakeTab;
  onSelectTab: (tab: BinderIntakeTab) => void;
  ariaLabel: string;
}

const BINDER_TABS: Array<{
  id: BinderIntakeTab;
  label: string;
  mobileLabel: string;
}> = [
  { id: "pdf", label: "Upload PDF", mobileLabel: "Upload PDF" },
  { id: "json", label: "Copy JSON from AI", mobileLabel: "Copy JSON (AI)" },
  { id: "manual", label: "Quick Self-Prep", mobileLabel: "Quick Self-Prep" },
  { id: "mcp", label: "Connect via MCP", mobileLabel: "Connect MCP" },
];

function TabIcon({
  id,
  active,
}: {
  id: BinderIntakeTab;
  active: boolean;
}) {
  const cls = `h-3.5 w-3.5 shrink-0 transition-colors ${
    active ? "text-ink" : "text-muted/80 group-hover:text-ink/80"
  }`;

  if (id === "pdf") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className={cls}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9.5 1.75H4.25A1.25 1.25 0 0 0 3 3v10a1.25 1.25 0 0 0 1.25 1.25h7.5A1.25 1.25 0 0 0 13 13V5.25L9.5 1.75Z" />
        <path d="M9.5 1.75V5.25H13" />
        <path d="M8 11.25V7.5" />
        <path d="M6.25 9.25L8 7.5L9.75 9.25" />
      </svg>
    );
  }

  if (id === "json") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className={cls}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5.75 2.75C4.5 2.75 4.25 3.5 4.25 4.5v1.75c0 .9-.5 1.5-1.25 1.75.75.25 1.25.85 1.25 1.75v1.75c0 1 .25 1.75 1.5 1.75" />
        <path d="M10.25 2.75c1.25 0 1.5.75 1.5 1.75v1.75c0 .9.5 1.5 1.25 1.75-.75.25-1.25.85-1.25 1.75v1.75c0 1-.25 1.75-1.5 1.75" />
      </svg>
    );
  }

  if (id === "manual") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className={cls}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M11.25 2.25l2.5 2.5-7.5 7.5H3.75v-2.5l7.5-7.5Z" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cls}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6.5 9.5L9.5 6.5" />
      <path d="M8.75 10.75l-1.5 1.5a2.12 2.12 0 0 1-3-3l1.5-1.5" />
      <path d="M7.25 5.25l1.5-1.5a2.12 2.12 0 1 1 3 3l-1.5 1.5" />
    </svg>
  );
}

export function BinderTabBar({
  activeTab,
  onSelectTab,
  ariaLabel,
}: BinderTabBarProps) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="relative z-10 mb-2 grid grid-cols-2 items-end gap-1.5 sm:mb-[-1px] sm:grid-cols-4 sm:gap-1.5"
    >
      {BINDER_TABS.map((tab) => {
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectTab(tab.id)}
            className={`group relative flex min-h-[42px] items-center justify-center gap-1.5 rounded-[10px] border px-2.5 py-2 text-[12.5px] leading-tight transition-all duration-150 sm:min-h-0 sm:rounded-b-none sm:rounded-t-[11px] sm:px-2 sm:py-2.5 ${
              isActive
                ? "z-20 border-line border-t-[2.5px] border-t-accent bg-card font-semibold text-ink shadow-[0_2px_6px_rgba(20,20,19,0.05)] sm:border-b-card sm:pb-[11px] sm:pt-[10px] sm:shadow-[0_-2px_8px_rgba(20,20,19,0.03)]"
                : "z-10 border-line/90 bg-[#F3F2EC] font-medium text-muted hover:bg-[#ECEAE2] hover:text-ink sm:mt-1 sm:border-b-line sm:pb-[9px] sm:pt-[8px] sm:shadow-[inset_0_-4px_6px_-4px_rgba(20,20,19,0.07)]"
            }`}
          >
            <TabIcon id={tab.id} active={isActive} />
            <span className="truncate sm:hidden">{tab.mobileLabel}</span>
            <span className="hidden whitespace-nowrap sm:inline">
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
