import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getGuidesBySection, getNavSection } from "@/lib/config";

const section = getNavSection("ai");

export const metadata: Metadata = {
  title: "AI Agents — AI Hub, Integration Guide & MCP Discovery",
  description: section.description,
  alternates: {
    canonical: "/ai",
  },
};

export default function AiPage() {
  const guides = getGuidesBySection("ai");

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[720px] flex-1 px-6 pt-14 sm:pt-20">
        <header className="border-b border-line pb-8">
          <h1 className="text-[clamp(32px,4.5vw,44px)] font-semibold leading-[1.08] tracking-[-0.035em] text-ink">
            {section.label}
          </h1>
          <p className="mt-3 text-[16px] leading-[1.6] text-muted">
            {section.description}
          </p>
        </header>

        <section className="mt-12">
          <h2 className="text-[13px] font-medium text-muted">
            AI Hub &mdash; Extensions
          </h2>

          <ul className="mt-4 divide-y divide-line border-t border-line">
            <li>
              <Link
                href="/information-hub/extensions"
                className="group block py-5 transition"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[16px] font-medium text-ink group-hover:text-accent">
                    Information Hub &mdash; Extensions (20 CPA-Reviewed IRS Topics)
                  </span>
                  <span className="shrink-0 font-mono text-[12.5px] text-muted group-hover:text-ink">
                    &rarr;
                  </span>
                </div>
                <p className="mt-1.5 text-[14.5px] leading-[1.6] text-muted">
                  Complete IRS Form 7004 &amp; Form 4868 preparation and filing
                  reference—MeF rejection codes, 5-day perfection period, entity
                  routing, penalties, and AI payload specs, reviewed by James
                  Speroni, CPA (VA #51700).
                </p>
              </Link>
            </li>
            <li>
              <Link
                href="/ai-tax-extension-benchmark"
                className="group block py-5 transition"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[16px] font-medium text-ink group-hover:text-accent">
                    TaxHoss ExtensionBench-20 &mdash; AI Form 7004 Accuracy Study
                  </span>
                  <span className="shrink-0 font-mono text-[12.5px] text-muted group-hover:text-ink">
                    &rarr;
                  </span>
                </div>
                <p className="mt-1.5 text-[14.5px] leading-[1.6] text-muted">
                  Audited 20-scenario A/B study comparing ChatGPT, Gemini, Grok,
                  and Claude cold vs. paired with TaxHoss deterministic Form
                  7004 validation (CC-BY-4.0 datasets).
                </p>
              </Link>
            </li>
            {guides.map((guide) => (
              <li key={guide.href}>
                <Link href={guide.href} className="group block py-5 transition">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[16px] font-medium text-ink group-hover:text-accent">
                      {guide.title}
                    </span>
                    <span className="shrink-0 font-mono text-[12.5px] text-muted group-hover:text-ink">
                      &rarr;
                    </span>
                  </div>
                  <p className="mt-1.5 text-[14.5px] leading-[1.6] text-muted">
                    {guide.description}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-16">
          <h2 className="text-[13px] font-medium text-muted">
            Agent discovery files
          </h2>

          <ul className="mt-4 divide-y divide-line border-t border-line font-mono text-[13.5px]">
            <li>
              <a
                href="/api/mcp"
                className="group flex items-baseline justify-between gap-4 py-4 transition"
              >
                <span className="text-ink group-hover:text-accent">
                  /api/mcp
                </span>
                <span className="font-sans text-[13.5px] text-muted">
                  Live Streamable HTTP MCP server (zero auth) &rarr;
                </span>
              </a>
            </li>
            <li>
              <a
                href="/.well-known/mcp.json"
                className="group flex items-baseline justify-between gap-4 py-4 transition"
              >
                <span className="text-ink group-hover:text-accent">
                  /.well-known/mcp.json
                </span>
                <span className="font-sans text-[13.5px] text-muted">
                  Well-known MCP discovery card &rarr;
                </span>
              </a>
            </li>
            <li>
              <a
                href="/llms.txt"
                className="group flex items-baseline justify-between gap-4 py-4 transition"
              >
                <span className="text-ink group-hover:text-accent">
                  /llms.txt
                </span>
                <span className="font-sans text-[13.5px] text-muted">
                  LLM-readable TaxHoss summary &rarr;
                </span>
              </a>
            </li>
            <li>
              <a
                href="/llms-full.txt"
                className="group flex items-baseline justify-between gap-4 py-4 transition"
              >
                <span className="text-ink group-hover:text-accent">
                  /llms-full.txt
                </span>
                <span className="font-sans text-[13.5px] text-muted">
                  Complete single-file IRS Form 7004 &amp; API reference &rarr;
                </span>
              </a>
            </li>
            <li>
              <a
                href="/mcp-spec.json"
                className="group flex items-baseline justify-between gap-4 py-4 transition"
              >
                <span className="text-ink group-hover:text-accent">
                  /mcp-spec.json
                </span>
                <span className="font-sans text-[13.5px] text-muted">
                  Remote MCP tool definitions &rarr;
                </span>
              </a>
            </li>
            <li>
              <a
                href="/openapi.json"
                className="group flex items-baseline justify-between gap-4 py-4 transition"
              >
                <span className="text-ink group-hover:text-accent">
                  /openapi.json
                </span>
                <span className="font-sans text-[13.5px] text-muted">
                  OpenAPI 3.1 HTTP agent spec &rarr;
                </span>
              </a>
            </li>
          </ul>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
