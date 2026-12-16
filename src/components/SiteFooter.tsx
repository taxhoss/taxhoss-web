import Link from "next/link";
import { NAV_SECTIONS, REFERENCE_GUIDES, SITE_CONFIG } from "@/lib/config";

interface SiteFooterProps {
  minimal?: boolean;
  animateEntrance?: boolean;
}

export function SiteFooter({
  minimal = false,
  animateEntrance = false,
}: SiteFooterProps) {
  if (minimal) {
    return (
      <footer>
        <div
          className={`mx-auto max-w-[1080px] px-6 py-6 text-center text-[12px] text-muted ${
            animateEntrance ? "th-arrive-up" : ""
          }`}
          style={animateEntrance ? { animationDelay: "820ms" } : undefined}
        >
          Pre-launch preview pending IRS MeF certification. Not yet an
          Authorized IRS e-file Provider.
        </div>
      </footer>
    );
  }

  return (
    <footer className="mt-16 border-t border-line sm:mt-28">
      <div className="mx-auto max-w-[1080px] px-4 pb-10 pt-8 text-[13px] text-muted sm:px-6">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div>
            <p className="text-[12px] font-medium text-ink">Sections</p>
            <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2">
              {NAV_SECTIONS.map((section) => (
                <li key={section.href}>
                  <Link
                    href={section.href}
                    className="transition hover:text-ink"
                  >
                    {section.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="sm:text-right">
            <p className="text-[12px] font-medium text-ink">Machine specs</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[12.5px] sm:justify-end">
              <a href="/api/mcp" className="transition hover:text-ink">
                /api/mcp
              </a>
              <a href="/llms.txt" className="transition hover:text-ink">
                /llms.txt
              </a>
              <a href="/llms-full.txt" className="transition hover:text-ink">
                /llms-full.txt
              </a>
              <a href="/mcp-spec.json" className="transition hover:text-ink">
                /mcp-spec.json
              </a>
              <a href="/openapi.json" className="transition hover:text-ink">
                /openapi.json
              </a>
              <a
                href="/.well-known/mcp.json"
                className="transition hover:text-ink"
              >
                /.well-known/mcp.json
              </a>
              <a href="/api/status" className="transition hover:text-ink">
                /api/status
              </a>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-line pt-6">
          <p className="text-[12px] font-medium text-ink">
            IRS Form 7004 guides &amp; open-source tools
          </p>
          <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px]">
            {REFERENCE_GUIDES.map((guide) => (
              <li key={guide.href}>
                <Link href={guide.href} className="transition hover:text-ink">
                  {guide.shortTitle}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/faq" className="transition hover:text-ink">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="/penalty-calculator" className="transition hover:text-ink">
                Penalty Calculator
              </Link>
            </li>
            <li>
              <Link href="/status" className="transition hover:text-ink">
                Status
              </Link>
            </li>
            <li>
              <Link href="/refund-policy" className="transition hover:text-ink">
                Refund Policy
              </Link>
            </li>
            <li>
              <Link href="/support" className="transition hover:text-ink">
                Support
              </Link>
            </li>
            <li>
              <a
                href={SITE_CONFIG.validatorRepo}
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-ink"
              >
                GitHub Validator
              </a>
            </li>
          </ul>
        </div>

        <p className="mt-7 border-t border-line pt-6 text-[12.5px] text-muted">
          Pre-launch preview pending IRS MeF certification. TaxHoss.com is not
          yet an Authorized IRS e-file Provider, CPA firm, or government agency.
        </p>
      </div>
    </footer>
  );
}
