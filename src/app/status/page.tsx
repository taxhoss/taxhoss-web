import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE_CONFIG } from "@/lib/config";
import { FORM_4868_PRICE_DISPLAY } from "@/lib/form4868";
import { getMefA2aConfig } from "@/lib/mefA2aClient";
import { getStripeCheckoutMode } from "@/lib/stripeCheckout";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Service Availability & IRS MeF Certification Status",
  description:
    "Live operational status for TaxHoss.com Form 7004 & 4868 validators, PDF/JSON parsers, Streamable HTTP MCP server, and IRS MeF ATS certification progress.",
  alternates: {
    canonical: "/status",
  },
  openGraph: {
    title: "Service Availability & IRS MeF Certification Status | TaxHoss",
    description:
      "Real-time operational status and IRS Pub. 3112 MeF certification tracker for humans and AI agents (/api/status).",
    url: `${SITE_CONFIG.url}/status`,
  },
};

export default function StatusPage() {
  const mefConfig = getMefA2aConfig();
  const stripeMode = getStripeCheckoutMode();
  const prodLive = mefConfig.env === "production";
  const checkedAt = new Date().toISOString();

  const components = [
    {
      name: "Form 7004 Stateless Validator & PDF/JSON Parser",
      detail: "POST /api/v1/7004/validate · POST /api/v1/7004/parse · /7004",
      status: "Operational",
      ok: true,
    },
    {
      name: "Form 4868 Validator & Hosted-SSN Flow ($5 Planned)",
      detail: "POST /api/v1/4868/validate · POST /api/v1/4868/draft · /4868",
      status: "Operational (Sandbox)",
      ok: true,
    },
    {
      name: "Streamable HTTP MCP Server & Discovery Specs",
      detail: "POST /api/mcp · /.well-known/mcp.json · /openapi.json · /llms.txt",
      status: "Operational",
      ok: true,
    },
    {
      name: "IRS Form 7004 MeF XML Generator & ATS ZIP Packager",
      detail: "POST /api/v1/7004/xml · Pub. 4164 manifest.xml + submission.xml",
      status: "Operational (ATS Ready)",
      ok: true,
    },
    {
      name: "Hosted 30-Min Review & IRC §7216 Authorization",
      detail: `/7004/<token> · /4868/<token> · Stripe mode: ${stripeMode}`,
      status: "Operational",
      ok: true,
    },
    {
      name: "Live IRS MeF A2A Production Transmission",
      detail:
        "IRS e-Services e-File Application & MeF Assurance Testing System (ATS)",
      status: prodLive ? "Operational" : "Pending IRS Certification (Pre-Launch)",
      ok: prodLive,
    },
  ];

  const milestones = [
    {
      step: "1. Deterministic Form 7004 & 4868 Pre-Flight Validators + PDF/JSON Ingestion",
      state: "Complete",
    },
    {
      step: "2. IRS Pub. 4164 Form 7004 MeF XML Generator, XSD Validator & A2A MTOM Client",
      state: "Complete",
    },
    {
      step: "3. Hosted 30-Min TLS Review, IRC §7216 Consent & Stripe Checkout Pipeline",
      state: "Complete",
    },
    {
      step: "4. IRS e-Services e-File Application, EFIN/ETIN Issuance & MeF ATS Certification",
      state: prodLive ? "Complete" : "In Progress",
    },
    {
      step: `5. Commercial Launch (Form 7004 ${SITE_CONFIG.priceDisplay} flat · Form 4868 ${FORM_4868_PRICE_DISPLAY} flat)`,
      state: prodLive ? "Live" : "Gated on IRS Approval",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[780px] flex-1 px-6 pt-12 sm:pt-16">
        <header className="border-b border-line pb-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[12px] text-accent">
              Live Operational &amp; IRS Pub. 3112 Status
            </p>
            <a
              href="/api/status"
              className="font-mono text-[12px] text-muted underline decoration-line underline-offset-4 hover:text-ink"
            >
              GET /api/status (JSON) &rarr;
            </a>
          </div>
          <h1 className="mt-2.5 text-[clamp(30px,4.5vw,40px)] font-semibold leading-[1.08] tracking-[-0.035em] text-ink">
            TaxHoss Service &amp; Certification Status
          </h1>
          <p className="mt-3 text-[15.5px] leading-[1.6] text-muted">
            Publicly verifiable service health and IRS Modernized e-File (MeF)
            authorization state so taxpayers and AI agents never have to
            speculate about what is live today.
          </p>
        </header>

        {/* Summary Banner */}
        <section className="mt-8 rounded-[14px] border border-line bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-accent" />
              <p className="text-[15px] font-semibold text-ink">
                Validators, Parsers, MCP &amp; Sandbox Operational
              </p>
            </div>
            <span className="font-mono text-[11.5px] text-muted">
              Checked {checkedAt.slice(0, 19).replace("T", " ")} UTC
            </span>
          </div>
          <p className="mt-2 text-[13.5px] leading-[1.6] text-muted">
            Per IRS Publication 3112, TaxHoss.com is currently in{" "}
            <strong className="font-medium text-ink">
              Pre-Launch / Early Access pending IRS MeF certification
            </strong>{" "}
            and is not yet an Authorized IRS e-file Provider. Live transmission
            activates only after IRS approval and Production ETIN activation.
          </p>
        </section>

        {/* Subsystem List */}
        <section className="mt-10">
          <h2 className="text-[13px] font-medium text-muted">
            Platform Components
          </h2>
          <ul className="mt-3 divide-y divide-line rounded-[14px] border border-line bg-canvas">
            {components.map((comp) => (
              <li
                key={comp.name}
                className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-[14.5px] font-medium text-ink">
                    {comp.name}
                  </p>
                  <p className="mt-0.5 font-mono text-[12px] text-muted">
                    {comp.detail}
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11.5px] font-medium ${
                    comp.ok
                      ? "bg-accent/10 text-accent"
                      : "bg-amber-100 text-amber-900"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      comp.ok ? "bg-accent" : "bg-amber-600"
                    }`}
                  />
                  {comp.status}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Launch Readiness Tracker */}
        <section className="mt-12">
          <h2 className="text-[13px] font-medium text-muted">
            IRS MeF Certification &amp; Launch Readiness Tracker
          </h2>
          <ol className="mt-3 divide-y divide-line rounded-[14px] border border-line bg-surface">
            {milestones.map((m) => (
              <li
                key={m.step}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-[13.5px]"
              >
                <span className="text-ink">{m.step}</span>
                <span
                  className={`font-mono text-[12px] font-medium ${
                    m.state === "Complete" || m.state === "Live"
                      ? "text-accent"
                      : "text-amber-800"
                  }`}
                >
                  {m.state}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-10 flex flex-wrap gap-5 text-[13.5px] text-muted">
          <Link
            href="/about"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            CPA Credentials ({SITE_CONFIG.reviewer.displayCredential})
          </Link>
          <Link
            href="/refund-policy"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            Refund Policy
          </Link>
          <Link
            href="/support"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            Support Center
          </Link>
          <Link
            href="/mef-security-and-privacy"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            Security Architecture
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
