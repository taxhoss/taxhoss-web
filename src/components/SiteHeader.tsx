import Link from "next/link";

export function SiteHeader() {
  return (
    <header>
      <div className="mx-auto flex h-[72px] max-w-[1080px] items-center justify-between px-6">
        <Link
          href="/"
          className="text-[17px] font-semibold tracking-[-0.02em] text-ink"
        >
          TaxHoss
        </Link>

        <nav
          aria-label="Primary"
          className="flex items-center gap-5 text-[14px] text-muted sm:gap-7"
        >
          <Link href="/#pricing" className="transition hover:text-ink">
            Pricing
          </Link>
          <Link href="/#guides" className="transition hover:text-ink">
            Guides
          </Link>
          <Link href="/#faq" className="transition hover:text-ink">
            FAQ
          </Link>
          <a href="/mcp-spec.json" className="hidden transition hover:text-ink sm:inline">
            MCP
          </a>
          <a href="/llms.txt" className="transition hover:text-ink">
            Docs
          </a>
        </nav>
      </div>
    </header>
  );
}
