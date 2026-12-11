import Link from "next/link";
import { REFERENCE_GUIDES } from "@/lib/config";

const PRODUCT_LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#demo", label: "Live demo" },
  { href: "/#faq", label: "FAQ" },
];

const DEVELOPER_LINKS = [
  { href: "/llms.txt", label: "llms.txt" },
  { href: "/mcp-spec.json", label: "MCP spec" },
  { href: "/openapi.json", label: "OpenAPI" },
  { href: "/chatbot-form-7004-4868", label: "Agent guide" },
];

export function SiteFooter() {
  return (
    <footer className="relative mt-32 border-t border-line">
      <div className="mx-auto max-w-[1200px] px-6 pb-12 pt-16">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
          <div className="col-span-2 md:col-span-1">
            <Link
              href="/"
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
            <p className="mt-4 max-w-[260px] text-[14px] leading-relaxed text-muted">
              Tax transmission services for AI agents.
            </p>
          </div>

          <FooterColumn title="Product" links={PRODUCT_LINKS} />
          <FooterColumn title="Developers" links={DEVELOPER_LINKS} />
          <FooterColumn
            title="Reference"
            links={[
              ...REFERENCE_GUIDES.map((g) => ({
                href: g.href,
                label: g.shortTitle,
              })),
              { href: "/mef-security-and-privacy", label: "Security & MeF" },
            ]}
          />
        </div>

        <p className="mt-16 border-t border-line pt-8 text-[13px] leading-relaxed text-muted">
          Pre-launch preview pending IRS MeF certification. TaxHoss.com is not
          yet an Authorized IRS e-file Provider, CPA firm, or government agency.
        </p>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <p className="text-[13px] font-medium text-ink">{title}</p>
      <ul className="mt-4 flex flex-col gap-3 text-[14px] text-muted">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="transition-colors hover:text-ink">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
