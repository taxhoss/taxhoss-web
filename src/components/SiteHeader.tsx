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
  href: string;
  external?: boolean;
}

const DROPDOWN_MENUS: Record<PrimaryNavSectionSlug, DropdownItem[]> = {
  forms: [
    {
      label: "Form 1065",
      description: "Partnership / Multi-Member LLC · Code 09",
      href: "/forms#form-1065",
    },
    {
      label: "Form 1120-S",
      description: "S Corporation · Code 25",
      href: "/forms#form-1120-s",
    },
    {
      label: "Form 1120",
      description: "C Corporation · Code 12",
      href: "/forms#form-1120",
    },
    {
      label: "Form 7004 vs. Form 4868",
      description: "LLC & individual extension comparison",
      href: "/form-7004-vs-4868",
    },
  ],
  "how-it-works": [
    {
      label: "How TaxHoss Works",
      description: "AI prepares. TaxHoss transmits.",
      href: "/how-it-works",
    },
    {
      label: "Form 7004 Pre-Flight Checker",
      description: "Free client-side MeF schema validator",
      href: "/form-7004-checker",
    },
    {
      label: "Security & MeF Compliance",
      description: "Data boundaries, Pub. 4557 & §7216",
      href: "/mef-security-and-privacy",
    },
    {
      label: "FAQ",
      description: "Common questions on extensions & MeF",
      href: "/faq",
    },
  ],
  humans: [
    {
      label: "Filing Hub for Humans",
      description: "Self-file extensions, deadlines & tools",
      href: "/humans",
    },
    {
      label: "Frequently Asked Questions",
      description: "Plain-English answers on Form 7004",
      href: "/faq",
    },
    {
      label: "Form 7004 Return Codes",
      description: "Codes 09, 12, and 25",
      href: "/form-7004-codes",
    },
    {
      label: "Form 7004 Deadlines",
      description: "2027 calendar & IRC §7503 rules",
      href: "/form-7004-deadlines",
    },
    {
      label: "IRS Name Control Lookup",
      description: "4-character Business Name Control tool",
      href: "/irs-name-control",
    },
  ],
  ai: [
    {
      label: "AI Hub - Extensions",
      description: "20 CPA-reviewed IRS extension topics",
      href: "/ai/extensions",
    },
    {
      label: "AI Agents Hub & Discovery",
      description: "Agent overview, MCP & llms.txt",
      href: "/ai",
    },
    {
      label: "AI Agent Integration Guide",
      description: "Caller spec & live sandbox",
      href: "/chatbot-form-7004-4868",
    },
    {
      label: "Form 7004 API & Sandbox",
      description: "Live cURL quickstart & provider matrix",
      href: "/form-7004-api",
    },
    {
      label: "MCP Server Spec",
      description: "/mcp-spec.json",
      href: "/mcp-spec.json",
      external: true,
    },
    {
      label: "llms.txt",
      description: "LLM-readable TaxHoss overview",
      href: "/llms.txt",
      external: true,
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
            const isActive =
              pathname === section.href ||
              (slug === "ai" &&
                (pathname.startsWith("/ai") ||
                  pathname === "/developers" ||
                  pathname === "/form-7004-api" ||
                  pathname === "/chatbot-form-7004-4868")) ||
              (slug === "how-it-works" &&
                (pathname === "/how-it-works" ||
                  pathname === "/form-7004-checker" ||
                  pathname === "/mef-security-and-privacy" ||
                  pathname === "/transmission-guides")) ||
              (slug === "humans" &&
                (pathname === "/humans" ||
                  pathname === "/faq" ||
                  pathname === "/articles" ||
                  activeGuide?.section === "articles")) ||
              (slug === "forms" &&
                (pathname === "/forms" || pathname === "/form-7004-vs-4868"));
            const isOpen = openMenu === slug;
            const items = DROPDOWN_MENUS[slug];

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
                </div>

                <div
                  role="menu"
                  data-open={isOpen ? "true" : "false"}
                  className={`th-dropdown absolute top-full mt-2 w-[260px] overflow-hidden rounded-[12px] border border-line bg-canvas shadow-[0_12px_32px_-8px_rgba(17,17,17,0.12)] ${
                    section.slug === "forms"
                      ? "left-0 sm:left-auto sm:right-0"
                      : "right-0"
                  }`}
                >
                  <ul className="divide-y divide-line">
                    {items.map((item) => {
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
              </div>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
