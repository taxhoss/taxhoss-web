"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TaxHossLogo } from "@/components/TaxHossLogo";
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
  theme?: "light" | "dark";
}

export function SiteHeader({
  animateEntrance = false,
  theme = "light",
}: SiteHeaderProps) {
  const pathname = usePathname();
  const activeGuide = REFERENCE_GUIDES.find((g) => g.href === pathname);
  const [openMenu, setOpenMenu] = useState<PrimaryNavSectionSlug | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] =
    useState<PrimaryNavSectionSlug | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
    setMobileExpanded(null);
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
        setMobileOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (theme === "dark") {
    const infoHubItems = DROPDOWN_MENUS["information-hub"];
    const isInfoOpen = openMenu === "information-hub";

    function jumpToForm(form: "7004" | "4868") {
      setOpenMenu(null);
      setMobileOpen(false);
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("taxhoss:select-form", { detail: form })
        );
        const el = document.getElementById("hoss-machine");
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }
    }

    return (
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#0B1120]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2.5 text-lg font-bold tracking-tight text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/15 text-sm font-black text-amber-400">
              TH
            </span>
            <span>TaxHoss</span>
          </Link>

          {/* Desktop Dark Nav */}
          <nav
            ref={navRef}
            aria-label="Primary"
            className="hidden items-center gap-7 text-sm text-slate-300 md:flex"
          >
            <button
              type="button"
              onClick={() => jumpToForm("7004")}
              className="cursor-pointer transition hover:text-white"
            >
              Form 7004
            </button>
            <button
              type="button"
              onClick={() => jumpToForm("4868")}
              className="cursor-pointer transition hover:text-white"
            >
              Form 4868
            </button>
            <a href="#pricing" className="transition hover:text-white">
              Pricing
            </a>

            {/* Preserve Information Hub dropdown for SEO & CPA guides */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={isInfoOpen}
                aria-haspopup="menu"
                onClick={() =>
                  setOpenMenu((prev) =>
                    prev === "information-hub" ? null : "information-hub"
                  )
                }
                className={`inline-flex cursor-pointer items-center gap-1 transition ${
                  isInfoOpen ? "text-white" : "hover:text-white"
                }`}
              >
                <span>Guides</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 12 12"
                  className={`h-3 w-3 transition-transform duration-200 ${
                    isInfoOpen ? "rotate-180 text-white" : "text-slate-400"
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

              <div
                role="menu"
                data-open={isInfoOpen ? "true" : "false"}
                className="th-dropdown absolute right-0 top-full mt-3 max-h-[70vh] w-[270px] overflow-y-auto rounded-xl border border-slate-800 bg-[#0F172A] shadow-2xl"
              >
                <ul className="divide-y divide-slate-800/80">
                  {infoHubItems
                    .filter((item) => !item.placeholder && item.href)
                    .map((item) => (
                      <li key={item.href} role="none">
                        <Link
                          role="menuitem"
                          href={item.href!}
                          onClick={() => setOpenMenu(null)}
                          className="group block px-4 py-3 text-left transition-colors hover:bg-slate-800/70"
                        >
                          <span className="block text-sm font-semibold text-white">
                            {item.label}
                          </span>
                          {item.description ? (
                            <span className="mt-0.5 block text-xs text-slate-400">
                              {item.description}
                            </span>
                          ) : null}
                        </Link>
                      </li>
                    ))}
                  <li role="none">
                    <Link
                      role="menuitem"
                      href="/other"
                      onClick={() => setOpenMenu(null)}
                      className="group block px-4 py-3 text-left transition-colors hover:bg-slate-800/70"
                    >
                      <span className="block text-sm font-semibold text-amber-400">
                        All Tools &amp; Sitemap &rarr;
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-400">
                        Pre-flight checker, API, MCP &amp; calculators
                      </span>
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <a href="#founder" className="transition hover:text-white">
              About
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href="#hoss-machine"
              className="rounded-full bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
            >
              File Now
            </a>
            <button
              type="button"
              aria-label={
                mobileOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={mobileOpen}
              aria-controls="mobile-dark-nav-drawer"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 transition hover:bg-slate-800 md:hidden"
            >
              {mobileOpen ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                >
                  <path d="M5 5L15 15M15 5L5 15" />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                >
                  <path d="M3.5 5.5H16.5M3.5 10H16.5M3.5 14.5H16.5" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Dark Mobile Drawer */}
        {mobileOpen ? (
          <div
            id="mobile-dark-nav-drawer"
            className="border-t border-slate-800 bg-[#0B1120] md:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto max-w-6xl space-y-1 px-4 py-3 text-sm text-slate-200"
            >
              <button
                type="button"
                onClick={() => jumpToForm("7004")}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left font-medium hover:bg-slate-800/70"
              >
                <span>Form 7004 ($9)</span>
                <span className="text-amber-400">&rarr;</span>
              </button>
              <button
                type="button"
                onClick={() => jumpToForm("4868")}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left font-medium hover:bg-slate-800/70"
              >
                <span>Form 4868 ($5)</span>
                <span className="text-amber-400">&rarr;</span>
              </button>
              <a
                href="#pricing"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2.5 font-medium hover:bg-slate-800/70"
              >
                Pricing
              </a>
              <Link
                href="/information-hub/extensions"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2.5 font-medium hover:bg-slate-800/70"
              >
                Extension Guides
              </Link>
              <Link
                href="/information-hub/research"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2.5 font-medium hover:bg-slate-800/70"
              >
                Research &amp; IRS Data
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2.5 font-medium hover:bg-slate-800/70"
              >
                About James Speroni, CPA
              </Link>
            </nav>
          </div>
        ) : null}
      </header>
    );
  }

  return (
    <header className="relative z-40">
      <div className="mx-auto flex h-[60px] max-w-[1080px] items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-6">
        <Link
          href="/"
          className={`group inline-flex shrink-0 items-center gap-2.5 text-[17px] font-semibold tracking-[-0.02em] text-ink ${
            animateEntrance ? "th-arrive-down" : ""
          }`}
        >
          <TaxHossLogo
            size="sm"
            className="transition-transform duration-200 group-hover:scale-[1.04]"
          />
          <span>TaxHoss</span>
        </Link>

        {/* Desktop Primary Nav */}
        <nav
          ref={navRef}
          aria-label="Primary"
          className="hidden items-center justify-end gap-x-7 text-[14px] text-muted md:flex"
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
                    className="th-dropdown absolute right-0 top-full mt-2 max-h-[70vh] w-[270px] overflow-y-auto rounded-[12px] border border-line bg-card shadow-[0_12px_32px_-8px_rgba(20,20,19,0.12)]"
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

        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-line bg-card text-ink transition hover:bg-surface md:hidden"
        >
          {mobileOpen ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            >
              <path d="M5 5L15 15M15 5L5 15" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            >
              <path d="M3.5 5.5H16.5M3.5 10H16.5M3.5 14.5H16.5" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <div
          id="mobile-nav-drawer"
          className="border-y border-line bg-card/98 shadow-[0_16px_36px_-12px_rgba(20,20,19,0.14)] backdrop-blur-sm md:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="mx-auto max-h-[calc(100svh-60px)] max-w-[1080px] overflow-y-auto px-4 py-3"
          >
            <ul className="divide-y divide-line">
              {NAV_SECTIONS.map((section) => {
                const slug = section.slug as PrimaryNavSectionSlug;
                const items = DROPDOWN_MENUS[slug];
                const hasDropdown = items.length > 0;
                const isExpanded = mobileExpanded === slug;
                const isMenuOnly = slug === "information-hub";

                if (!hasDropdown) {
                  return (
                    <li key={section.slug}>
                      <Link
                        href={section.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex min-h-[46px] items-center justify-between py-2.5 text-[15px] font-medium text-ink transition hover:text-accent"
                      >
                        <span>{section.label}</span>
                        <span aria-hidden="true" className="text-muted">
                          &rarr;
                        </span>
                      </Link>
                    </li>
                  );
                }

                return (
                  <li key={section.slug} className="py-1">
                    <div className="flex min-h-[44px] items-center justify-between gap-2">
                      {isMenuOnly ? (
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setMobileExpanded((prev) =>
                              prev === slug ? null : slug
                            )
                          }
                          className="flex flex-1 items-center justify-between py-2 text-left text-[15px] font-medium text-ink"
                        >
                          <span>{section.label}</span>
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 12 12"
                            className={`h-3.5 w-3.5 text-muted transition-transform duration-200 ${
                              isExpanded ? "rotate-180 text-ink" : ""
                            }`}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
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
                            onClick={() => setMobileOpen(false)}
                            className="flex-1 py-2 text-[15px] font-medium text-ink"
                          >
                            {section.label}
                          </Link>
                          <button
                            type="button"
                            aria-label={`Toggle ${section.label} links`}
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setMobileExpanded((prev) =>
                                prev === slug ? null : slug
                              )
                            }
                            className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] text-muted hover:bg-surface hover:text-ink"
                          >
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 12 12"
                              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                                isExpanded ? "rotate-180 text-ink" : ""
                              }`}
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M3 4.5L6 7.5L9 4.5" />
                            </svg>
                          </button>
                        </>
                      )}
                    </div>

                    {isExpanded ? (
                      <ul className="mb-2 mt-1 space-y-1 rounded-[10px] border border-line bg-surface/60 p-1.5">
                        {items.map((item) => {
                          if (item.placeholder || !item.href) {
                            return (
                              <li
                                key={item.label}
                                className="flex items-center justify-between rounded-[8px] px-3 py-2 text-[13.5px] text-muted"
                              >
                                <span>{item.label}</span>
                                <span className="rounded-full border border-line bg-canvas px-2 py-0.5 font-mono text-[10px]">
                                  Soon
                                </span>
                              </li>
                            );
                          }

                          return (
                            <li key={item.href}>
                              <Link
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className="block rounded-[8px] px-3 py-2.5 transition hover:bg-card"
                              >
                                <span className="block text-[14px] font-medium text-ink">
                                  {item.label}
                                </span>
                                {item.description ? (
                                  <span className="mt-0.5 block text-[12px] text-muted">
                                    {item.description}
                                  </span>
                                ) : null}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
