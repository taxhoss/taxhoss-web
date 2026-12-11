import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LiveSandboxTester } from "@/components/LiveSandboxTester";
import { getGuidesBySection, getNavSection } from "@/lib/config";

const section = getNavSection("developers");

export const metadata: Metadata = {
  title: "Developers — REST API, MCP Spec & MeF Sandbox",
  description: section.description,
  alternates: {
    canonical: "/developers",
  },
};

const ENDPOINTS = [
  {
    method: "POST",
    path: "/api/v1/7004/validate",
    status: "Live · Stateless",
    summary:
      "Validate EIN, derive 4-character IRS Name Control, check Form 7004 code, and compute IRC §7503 due dates.",
  },
  {
    method: "POST",
    path: "/api/v1/7004/draft",
    status: "Sandbox",
    summary:
      "Prepare a 30-minute hosted Form 7004 review URL and opaque filing_id.",
  },
  {
    method: "GET",
    path: "/api/v1/7004/status/{filing_id}",
    status: "Sandbox",
    summary:
      "Poll IRS MeF acknowledgement status and structured rejection remediation hints.",
  },
];

export default function DevelopersPage() {
  const guides = getGuidesBySection("developers");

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
            Specifications
          </h2>

          <ul className="mt-4 divide-y divide-line border-t border-line font-mono text-[13.5px]">
            <li>
              <a
                href="/openapi.json"
                className="group flex items-baseline justify-between gap-4 py-4 transition"
              >
                <span className="text-ink group-hover:text-accent">
                  /openapi.json
                </span>
                <span className="font-sans text-[13.5px] text-muted">
                  OpenAPI 3.1 REST specification &rarr;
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
                  Remote MCP tool schemas &rarr;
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
                  LLM-readable hub overview &rarr;
                </span>
              </a>
            </li>
            <li>
              <a
                href="https://github.com/taxhoss/form-7004-validator"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-baseline justify-between gap-4 py-4 transition"
              >
                <span className="text-ink group-hover:text-accent">
                  taxhoss/form-7004-validator
                </span>
                <span className="font-sans text-[13.5px] text-muted">
                  Open-source TypeScript Form 7004 MeF validator &rarr;
                </span>
              </a>
            </li>
          </ul>
        </section>

        <section className="mt-16">
          <h2 className="text-[13px] font-medium text-muted">
            Endpoints
          </h2>

          <ul className="mt-4 divide-y divide-line border-t border-line">
            {ENDPOINTS.map((endpoint) => (
              <li key={endpoint.path} className="py-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <code className="font-mono text-[13.5px] font-medium text-ink">
                    <span className="text-accent">{endpoint.method}</span>{" "}
                    {endpoint.path}
                  </code>
                  <span className="font-mono text-[12px] text-muted">
                    {endpoint.status}
                  </span>
                </div>
                <p className="mt-1.5 text-[14px] leading-[1.6] text-muted">
                  {endpoint.summary}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-16">
          <h2 className="text-[13px] font-medium text-muted">
            Architecture &amp; compliance articles
          </h2>

          <ul className="mt-4 divide-y divide-line border-t border-line">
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

        <section id="sandbox" className="mt-16">
          <h2 className="text-[13px] font-medium text-muted">
            Live validator &amp; sandbox tester
          </h2>
          <div className="mt-4">
            <LiveSandboxTester />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
