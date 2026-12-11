"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_SECTIONS, REFERENCE_GUIDES } from "@/lib/config";

export function SiteHeader() {
  const pathname = usePathname();
  const activeGuide = REFERENCE_GUIDES.find((g) => g.href === pathname);

  return (
    <header>
      <div className="mx-auto flex h-[72px] max-w-[1080px] items-center justify-between gap-4 px-6">
        <Link
          href="/"
          className="shrink-0 text-[17px] font-semibold tracking-[-0.02em] text-ink"
        >
          TaxHoss
        </Link>

        <nav
          aria-label="Primary"
          className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1 text-[13.5px] text-muted sm:gap-x-7 sm:text-[14px]"
        >
          {NAV_SECTIONS.map((section) => {
            const isActive =
              pathname === section.href ||
              activeGuide?.section === section.slug;

            return (
              <Link
                key={section.href}
                href={section.href}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? "font-medium text-ink transition"
                    : "transition hover:text-ink"
                }
              >
                {section.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
