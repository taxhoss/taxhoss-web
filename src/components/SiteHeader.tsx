import Link from "next/link";

const NAV_LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#guides", label: "Guides" },
  { href: "/mef-security-and-privacy", label: "Security" },
  { href: "/llms.txt", label: "Docs" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-canvas/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-6">
        <Link
          href="/"
          aria-label="TaxHoss home"
          className="flex items-center gap-2.5 text-[16px] font-semibold tracking-[-0.02em] text-ink"
        >
          <span
            aria-hidden="true"
            className="flex h-6 w-6 items-center justify-center rounded-[6px] bg-ink font-serif text-[17px] leading-none text-canvas"
          >
            T
          </span>
          TaxHoss
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 text-[14px] text-muted md:flex"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="/mcp-spec.json"
            className="hidden h-9 items-center rounded-full px-4 text-[14px] text-muted transition-colors hover:text-ink sm:inline-flex"
          >
            MCP spec
          </a>
          <Link
            href="/#waitlist"
            className="inline-flex h-9 items-center rounded-full bg-ink px-4 text-[14px] font-medium text-canvas transition-opacity hover:opacity-90"
          >
            Get early access
          </Link>
        </div>
      </div>
    </header>
  );
}
