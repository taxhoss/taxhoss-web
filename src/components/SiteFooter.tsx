import Link from "next/link";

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
    <footer className="border-t border-line bg-canvas">
      <div className="mx-auto max-w-[1080px] px-4 py-8 text-[13px] text-muted sm:px-6">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-center text-[12.5px] text-muted sm:text-left">
            Pre-launch preview pending IRS MeF certification. TaxHoss.com is not
            yet an Authorized IRS e-file Provider, CPA firm, or government
            agency.
          </p>

          <nav
            aria-label="Footer"
            className="flex shrink-0 flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px]"
          >
            <Link href="/about" className="transition hover:text-ink">
              About
            </Link>
            <Link
              href="/mef-security-and-privacy"
              className="transition hover:text-ink"
            >
              Security
            </Link>
            <Link href="/support" className="transition hover:text-ink">
              Support
            </Link>
            <Link href="/refund-policy" className="transition hover:text-ink">
              Refund Policy
            </Link>
            <Link href="/other" className="transition hover:text-ink">
              Sitemap
            </Link>
            <a href="/sitemap.xml" className="transition hover:text-ink">
              XML
            </a>
            <a href="/llms.txt" className="font-mono text-[12px] transition hover:text-ink">
              llms.txt
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
