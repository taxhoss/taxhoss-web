"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  NAV_SECTIONS,
  REFERENCE_GUIDES,
  type PrimaryNavSectionSlug,
} from "@/lib/config";

interface DropdownItem {
  label: string;
  description?: string;
  href?: string;
  external?: boolean;
  placeholder?: boolean;
}

const DROPDOWN_MENUS: Record<PrimaryNavSectionSlug, DropdownItem[]> = {
  forms: [],
  "how-it-works": [],
  "information-hub": [
    {
      label: "Extensions",
      description: "20 CPA-reviewed IRS Form 7004 & 4868 topics",
      href: "/information-hub/extensions",
    },
    {
      label: "Future Form #2",
      description: "Coming soon",
      placeholder: true,
    },
    {
      label: "Future Form #3",
      description: "Coming soon",
      placeholder: true,
    },
    {
      label: "Research",
      description: "IRS statistics, forecasts & 50-state studies",
      href: "/information-hub/research",
    },
  ],
  other: [
    {
      label: "Upload Form 7004 ($9 · PDF / JSON)",
      description: "Business extensions · 1065, 1120-S, 1120",
      href: "/7004",
    },
    {
      label: "Upload Form 4868 ($5 · PDF / JSON)",
      description: "Individual / SMLLC extensions · Hosted SSN",
      href: "/4868",
    },
    {
      label: "All Tools, Guides & Specs",
      description: "Complete directory of TaxHoss pages",
      href: "/other",
    },
    {
      label: "IRS Late-Filing Penalty Calculator",
      description: "IRC §6698, §6699 & §6651 savings math",
      href: "/penalty-calculator",
    },
    {
      label: "Service & IRS Status",
      description: "Live API availability & MeF certification tracker",
      href: "/status",
    },
    {
      label: "Refund Policy & Support",
      description: "Free rejection fixes & 100% refund rules",
      href: "/refund-policy",
    },
    {
      label: "About James Speroni, CPA",
      description: "Founder, VA CPA #51700 & editorial review",
      href: "/about",
    },
    {
      label: "FAQ",
      description: "Quick answers on Form 7004 & TaxHoss",
      href: "/faq",
    },
    {
      label: "Form 7004 Pre-Flight Checker",
      description: "Free client-side MeF schema validator",
      href: "/form-7004-checker",
    },
    {
      label: "Form 7004 API & Sandbox",
      description: "Live cURL quickstart & provider matrix",
      href: "/form-7004-api",
    },
    {
      label: "AI Agent Integration Guide",
      description: "Caller spec, MCP & live sandbox",
      href: "/chatbot-form-7004-4868",
    },
    {
      label: "Security & MeF Compliance",
      description: "Data boundaries, Pub. 4557 & §7216",
      href: "/mef-security-and-privacy",
    },
    {
      label: "IRS Name Control Lookup",
      description: "4-character Business Name Control tool",
      href: "/irs-name-control",
    },
  ],
};

interface SiteHeaderProps {
  animateEntrance?: boolean;
}

export function SiteHeader({ animateEntrance = false }: SiteHeaderProps) {
  const pathname = usePathname();
  const activeGuide = REFERENCE_GUIDES.find((g) => g.href === pathname);
  const [openMenu, setOpenMenu] = useState<PrimaryNavSectionSlug | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setOpenMenu(null);
  }, [pathname]);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenu(null);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <header className="relative z-40">
      <div className="mx-auto flex h-[72px] max-w-[1080px] items-center justify-between gap-4 px-6">
        <Link
          href="/"
          className={`group inline-flex shrink-0 items-center gap-2.5 text-[17px] font-semibold tracking-[-0.02em] text-ink ${
            animateEntrance ? "th-arrive-down" : ""
          }`}
        >
          <span
            aria-hidden="true"
            className="relative inline-flex h-[26px] w-[26px] items-center justify-center rounded-[7px] bg-ink text-[11px] font-semibold tracking-[-0.06em] text-canvas transition-transform duration-200 group-hover:scale-[1.04]"
          >
            TH
            <span className="absolute right-[3px] top-[3px] h-[4.5px] w-[4.5px] rounded-full bg-accent" />
          </span>
          <span>TaxHoss</span>
        </Link>

        <nav
          ref={navRef}
          aria-label="Primary"
          className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1 text-[13.5px] text-muted sm:gap-x-7 sm:text-[14px]"
        >
          {NAV_SECTIONS.map((section, index) => {
            const slug = section.slug as PrimaryNavSectionSlug;
            const items = DROPDOWN_MENUS[slug];
            const hasDropdown = items.length > 0;

            const isActive =
              pathname === section.href ||
              (slug === "forms" && pathname.startsWith("/7004")) ||
              (slug === "information-hub" &&
                (pathname === "/information-hub" ||
                  pathname.startsWith("/information-hub/") ||
                  pathname === "/irs-extension-statistics" ||
                  activeGuide?.section === "information-hub")) ||
              (slug === "other" &&
                (pathname === "/other" ||
                  pathname === "/about" ||
                  pathname === "/faq" ||
                  pathname === "/developers" ||
                  pathname === "/ai" ||
                  pathname === "/humans" ||
                  pathname === "/articles" ||
                  pathname === "/transmission-guides" ||
                  (Boolean(activeGuide) &&
                    activeGuide?.section !== "information-hub")));

            const isOpen = openMenu === slug;

            const isMenuOnly = slug === "information-hub";

            return (
              <div
                key={section.slug}
                className={`relative ${animateEntrance ? "th-arrive-down" : ""}`}
                style={
                  animateEntrance
                    ? { animationDelay: `${70 + index * 55}ms` }
                    : undefined
                }
              >
                <div className="inline-flex items-center">
                  {isMenuOnly ? (
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-haspopup="menu"
                      onClick={() =>
                        setOpenMenu((prev) => (prev === slug ? null : slug))
                      }
                      className={`inline-flex items-center gap-1 py-1.5 transition ${
                        isActive || isOpen
                          ? "font-medium text-ink"
                          : "text-muted hover:text-ink"
                      }`}
                    >
                      <span>{section.label}</span>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 12 12"
                        className={`h-3 w-3 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-ink" : "text-muted"
                        }`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 4.5L6 7.5L9 4.5" />
                      </svg>
                    </button>
                  ) : (
                    <>
                      <Link
                        href={section.href}
                        onClick={() => setOpenMenu(null)}
                        className={`py-1.5 transition ${
                          isActive || isOpen
                            ? "font-medium text-ink"
                            : "text-muted hover:text-ink"
                        }`}
                      >
                        {section.label}
                      </Link>
                      {hasDropdown ? (
                        <button
                          type="button"
                          aria-label={`Toggle ${section.label} menu`}
                          aria-expanded={isOpen}
                          aria-haspopup="menu"
                          onClick={() =>
                            setOpenMenu((prev) => (prev === slug ? null : slug))
                          }
                          className="inline-flex items-center p-1 text-muted transition hover:text-ink"
                        >
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 12 12"
                            className={`h-3 w-3 transition-transform duration-200 ${
                              isOpen ? "rotate-180 text-ink" : "text-muted"
                            }`}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M3 4.5L6 7.5L9 4.5" />
                          </svg>
                        </button>
                      ) : null}
                    </>
                  )}
                </div>

                {hasDropdown ? (
                  <div
                    role="menu"
                    data-open={isOpen ? "true" : "false"}
                    className="th-dropdown absolute right-0 top-full mt-2 w-[270px] overflow-hidden rounded-[12px] border border-line bg-card shadow-[0_12px_32px_-8px_rgba(20,20,19,0.12)]"
                  >
                    <ul className="divide-y divide-line">
                      {items.map((item) => {
                        if (item.placeholder || !item.href) {
                          return (
                            <li
                              key={item.label}
                              role="none"
                              className="cursor-default select-none bg-surface/40 px-4 py-3 text-left"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[14px] font-medium text-muted">
                                  {item.label}
                                </span>
                                <span className="rounded-full border border-line bg-canvas px-2 py-0.5 font-mono text-[10.5px] text-muted">
                                  Soon
                                </span>
                              </div>
                              {item.description && (
                                <span className="mt-0.5 block text-[12px] text-muted/80">
                                  {item.description}
                                </span>
                              )}
                            </li>
                          );
                        }

                        const itemClassName =
                          "group block px-4 py-3 text-left transition-colors duration-150 hover:bg-surface";

                        return (
                          <li key={item.href} role="none">
                            {item.external ? (
                              <a
                                role="menuitem"
                                href={item.href}
                                onClick={() => setOpenMenu(null)}
                                className={itemClassName}
                              >
                                <span className="block text-[14px] font-medium text-ink transition-transform duration-150 group-hover:translate-x-0.5">
                                  {item.label}
                                </span>
                                {item.description && (
                                  <span className="mt-0.5 block text-[12px] text-muted">
                                    {item.description}
                                  </span>
                                )}
                              </a>
                            ) : (
                              <Link
                                role="menuitem"
                                href={item.href}
                                onClick={() => setOpenMenu(null)}
                                className={itemClassName}
                              >
                                <span className="block text-[14px] font-medium text-ink transition-transform duration-150 group-hover:translate-x-0.5">
                                  {item.label}
                                </span>
                                {item.description && (
                                  <span className="mt-0.5 block text-[12px] text-muted">
                                    {item.description}
                                  </span>
                                )}
                              </Link>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
