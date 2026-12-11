import Link from "next/link";
import { NAV_SECTIONS } from "@/lib/config";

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
          style={animateEntrance ? { animationDelay: "740ms" } : undefined}
        >
          Pre-launch preview pending IRS MeF certification. Not yet an
          Authorized IRS e-file Provider.
        </div>
      </footer>
    );
  }

  return (
    <footer className="mt-28 border-t border-line">
      <div className="mx-auto max-w-[1080px] px-6 pb-10 pt-8 text-[13px] text-muted">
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
            <div className="mt-2.5 flex flex-wrap items-center gap-5 font-mono text-[12.5px] sm:justify-end">
              <a href="/llms.txt" className="transition hover:text-ink">
                /llms.txt
              </a>
              <a href="/mcp-spec.json" className="transition hover:text-ink">
                /mcp-spec.json
              </a>
              <a href="/openapi.json" className="transition hover:text-ink">
                /openapi.json
              </a>
            </div>
          </div>
        </div>

        <p className="mt-7 border-t border-line pt-6 text-[12.5px] text-muted">
          Pre-launch preview pending IRS MeF certification. TaxHoss.com is not
          yet an Authorized IRS e-file Provider, CPA firm, or government agency.
        </p>
      </div>
    </footer>
  );
}
