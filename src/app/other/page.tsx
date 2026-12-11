import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { REFERENCE_GUIDES } from "@/lib/config";

export const metadata: Metadata = {
  title: "Other — Tools, Guides, FAQ & Developer Specs",
  description:
    "Complete directory of TaxHoss tools, FAQ, IRS Form 7004 reference articles, security documentation, and machine-readable API/MCP specs.",
  alternates: {
    canonical: "/other",
  },
};

const QUICK_LINKS = [
  {
    title: "Frequently Asked Questions",
    description:
      "Plain-English answers on Form 7004 vs. Form 4868, pricing, AI handoff, and IRS MeF status.",
    href: "/faq",
  },
  {
    title: "Developer Hub & Live Sandbox",
    description:
      "Interactive Form 7004 validation tester, REST endpoints, and technical specs.",
    href: "/developers",
  },
  {
    title: "AI Discovery & Agent Specs",
    description:
      "AI caller overview, OpenAPI 3.1, MCP definitions, and llms.txt discovery links.",
    href: "/ai",
  },
  {
    title: "Humans Filing Hub",
    description:
      "Self-file business owner summary of supported forms, deadlines, and free tools.",
    href: "/humans",
  },
];

const MACHINE_SPECS = [
  {
    label: "/openapi.json",
    description: "OpenAPI 3.1 HTTP specification",
    href: "/openapi.json",
  },
  {
    label: "/mcp-spec.json",
    description: "MCP tool definitions",
    href: "/mcp-spec.json",
  },
  {
    label: "/llms.txt",
    description: "LLM-readable site overview",
    href: "/llms.txt",
  },
];

export default function OtherPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[760px] flex-1 px-6 py-14 sm:py-20">
        <header className="border-b border-line pb-8">
          <p className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-accent">
            Directory
          </p>
          <h1 className="mt-2 text-[clamp(30px,4.5vw,42px)] font-semibold leading-[1.1] tracking-[-0.03em] text-ink">
            Other Resources &amp; Tools
          </h1>
          <p className="mt-3 text-[16px] leading-[1.6] text-muted">
            Everything else on TaxHoss—interactive tools, FAQ, IRS reference
            articles, security documentation, and machine-readable specs.
          </p>
        </header>

        <section className="mt-10">
          <h2 className="mb-3 text-[14px] font-medium text-muted">
            Core pages &amp; hubs
          </h2>
          <ul className="divide-y divide-line rounded-[12px] border border-line bg-canvas px-5 py-1 shadow-[0_1px_2px_rgba(17,17,17,0.04)] sm:px-6">
            {QUICK_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group block py-4 transition sm:py-[18px]"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[16px] font-medium text-ink group-hover:text-accent">
                      {item.title}
                    </span>
                    <span className="shrink-0 font-mono text-[12.5px] text-muted group-hover:text-ink">
                      &rarr;
                    </span>
                  </div>
                  <p className="mt-1 text-[14px] leading-[1.6] text-muted">
                    {item.description}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="mb-3 text-[14px] font-medium text-muted">
            IRS reference guides &amp; free tools
          </h2>
          <ul className="divide-y divide-line rounded-[12px] border border-line bg-canvas px-5 py-1 shadow-[0_1px_2px_rgba(17,17,17,0.04)] sm:px-6">
            {REFERENCE_GUIDES.map((guide) => (
              <li key={guide.href}>
                <Link
                  href={guide.href}
                  className="group block py-4 transition sm:py-[18px]"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[16px] font-medium text-ink group-hover:text-accent">
                      {guide.title}
                    </span>
                    <span className="shrink-0 font-mono text-[12.5px] text-muted group-hover:text-ink">
                      &rarr;
                    </span>
                  </div>
                  <p className="mt-1 text-[14px] leading-[1.6] text-muted">
                    {guide.description}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="mb-3 text-[14px] font-medium text-muted">
            Machine-readable specifications
          </h2>
          <ul className="divide-y divide-line rounded-[12px] border border-line bg-canvas px-5 py-1 font-mono text-[13.5px] shadow-[0_1px_2px_rgba(17,17,17,0.04)] sm:px-6">
            {MACHINE_SPECS.map((spec) => (
              <li key={spec.href}>
                <a
                  href={spec.href}
                  className="group flex items-baseline justify-between gap-4 py-4 transition"
                >
                  <span className="text-ink group-hover:text-accent">
                    {spec.label}
                  </span>
                  <span className="font-sans text-[13.5px] text-muted">
                    {spec.description} &rarr;
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
