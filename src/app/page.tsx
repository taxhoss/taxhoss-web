import Link from "next/link";
import { WaitlistForm } from "@/components/WaitlistForm";
import {
  COMPARISON_ROWS,
  FAQ_ITEMS,
  SITE_CONFIG,
  SUPPORTED_FORMS,
} from "@/lib/config";

const MCP_TOOLS = [
  {
    name: "validate_7004",
    auth: "Zero auth · Stateless",
    summary:
      "Validates EIN format, IRS 4-character Name Control, US address/ZIP, IRS Form Code (09 / 25 / 12), and tax year in real time without persisting PII.",
  },
  {
    name: "create_checkout_link",
    auth: "Zero auth · 30-min TTL",
    summary:
      "Generates an ephemeral mobile review & Apple Pay / Stripe URL (https://taxhoss.com/7004/<token>) where the taxpayer reviews the filled Form 7004 and signs IRC §7216 consent.",
  },
  {
    name: "check_status",
    auth: "Filing ID token",
    summary:
      "Polls live IRS MeF transmission status (pending_payment, transmitted, accepted, rejected) and returns the IRS Submission ID and Accepted PDF receipt link.",
  },
];

const AI_ECOSYSTEM = [
  "ChatGPT",
  "Claude",
  "Antigravity",
  "Cursor",
  "Remote MCP",
  "Apple Pay",
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-night">
      {/* IRS Pub. 3112 Pre-Launch Compliance Notice */}
      <div className="border-b border-white/10 bg-night px-4 py-2.5 text-center text-xs text-white/75">
        <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-volt align-middle" />
        {SITE_CONFIG.preLaunchBanner}
      </div>

      {/* Sticky Editorial Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-night/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5 text-volt"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
            >
              <circle cx="12" cy="12" r="3.2" />
              <path d="M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22M4.93 4.93l2.47 2.47M16.6 16.6l2.47 2.47M19.07 4.93l-2.47 2.47M7.4 16.6l-2.47 2.47" />
            </svg>
            <span className="font-serif text-xl font-normal tracking-tight text-white">
              TaxHoss
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm text-white/75 md:flex">
            <a href="#forms" className="transition hover:text-white">
              Forms
            </a>
            <a href="#how-it-works" className="transition hover:text-white">
              How it works
            </a>
            <a href="#mcp" className="transition hover:text-white">
              MCP &amp; Agents
            </a>
            <a href="#pricing" className="transition hover:text-white">
              Pricing
            </a>
            <a href="#faq" className="transition hover:text-white">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="/llms.txt"
              className="hidden font-mono text-xs text-white/65 transition hover:text-white sm:inline-block"
            >
              /llms.txt
            </a>
            <a
              href="#waitlist"
              className="inline-flex min-h-[39px] items-center rounded-full border border-white/30 px-5 text-sm text-white transition hover:border-white hover:bg-white hover:text-night"
            >
              Join waitlist
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* Dark Editorial Hero (Sphere Signature Band) */}
        <section className="relative overflow-hidden bg-night text-white">
          <div className="sphere-dot-grid pointer-events-none absolute inset-0 opacity-50" />
          <div className="sphere-radial-glow pointer-events-none absolute inset-0" />

          <div className="relative mx-auto max-w-6xl px-6 pb-16 pt-20 sm:pt-24 lg:pb-20 lg:pt-28">
            <div className="mx-auto max-w-4xl text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1 font-mono text-xs text-white/80">
                <span className="h-1.5 w-1.5 rounded-full bg-volt" />
                <span>{SITE_CONFIG.priceDisplay} flat per filing</span>
                <span className="text-white/30">·</span>
                <span>Zero account</span>
                <span className="text-white/30">·</span>
                <span>Direct IRS MeF</span>
              </div>

              <h1 className="font-serif text-[2.85rem] font-light leading-[1.05] tracking-[-0.025em] text-white sm:text-6xl lg:text-[4.5rem]">
                AI-native Form 7004 e-file for{" "}
                <span className="italic text-volt">modern businesses.</span>
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
                File federal IRS business tax extensions (Form 1065, 1120-S, and 1120)
                straight from ChatGPT, Claude, Antigravity, or Cursor. Zero signup, zero
                API keys, 1-click Apple Pay for {SITE_CONFIG.priceDisplay}.
              </p>

              <div className="mt-9">
                <WaitlistForm variant="dark" />
              </div>
            </div>

            {/* Floating Glass Workflow Preview Cards (Sphere Telemetry Motif) */}
            <div className="mt-16 grid gap-4 md:grid-cols-3">
              {/* Card 1: Chat Prompt */}
              <div className="flex flex-col justify-between rounded-xl border border-white/15 bg-black/45 p-5 backdrop-blur-md">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-white/50">
                      01 · User Prompt
                    </span>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-white/75">
                      ChatGPT / Claude
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-white/90">
                    &ldquo;File a 2026 Form 7004 extension for Acme Ventures LLC, EIN
                    12-3456789, 100 Main St Austin TX 78701, Partnership 1065.&rdquo;
                  </p>
                </div>
                <p className="mt-5 border-t border-white/10 pt-3 font-mono text-[11px] text-white/50">
                  No account · No Form 8879-PE signature
                </p>
              </div>

              {/* Card 2: MCP Real-Time Validation */}
              <div className="flex flex-col justify-between rounded-xl border border-volt/30 bg-black/55 p-5 backdrop-blur-md">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-volt">
                      02 · Remote MCP
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-volt">
                      <span className="h-1.5 w-1.5 rounded-full bg-volt" />
                      Stateless
                    </span>
                  </div>
                  <div className="mt-4 space-y-2 font-mono text-xs">
                    <p className="text-white/90">
                      → validate_7004(ein=&quot;12-3456789&quot;)
                    </p>
                    <p className="text-white/65">✓ Name Control: ACME</p>
                    <p className="text-white/65">✓ IRS Form Code: 09 (Form 1065)</p>
                    <p className="text-white/65">✓ Extended Due Date: Sep 15</p>
                  </div>
                </div>
                <p className="mt-5 border-t border-white/10 pt-3 font-mono text-[11px] text-volt/90">
                  Zero PII stored during validation
                </p>
              </div>

              {/* Card 3: Mobile Review & Apple Pay */}
              <div className="flex flex-col justify-between rounded-xl border border-white/15 bg-black/45 p-5 backdrop-blur-md">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-white/50">
                      03 · 1-Click Checkout
                    </span>
                    <span className="font-mono text-[11px] text-white/55">30m TTL</span>
                  </div>
                  <div className="mt-4 rounded-lg border border-white/10 bg-white/[0.04] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-xs text-white/85">
                        taxhoss.com/7004/tk_9f8a
                      </span>
                      <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-semibold text-night">
                        Apple Pay {SITE_CONFIG.priceDisplay}
                      </span>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-white/60">
                      Preview filled Form 7004 PDF + accept IRC §7216 consent → Direct IRS
                      MeF transmission.
                    </p>
                  </div>
                </div>
                <p className="mt-5 border-t border-white/10 pt-3 font-mono text-[11px] text-white/50">
                  Official IRS Accepted PDF emailed
                </p>
              </div>
            </div>

            {/* Monochrome Ecosystem Strip */}
            <div className="mt-16 border-t border-white/10 pt-8">
              <p className="text-center font-mono text-[11px] uppercase tracking-[0.18em] text-white/45">
                Designed to work natively with
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-sm font-medium tracking-tight text-white/60">
                {AI_ECOSYSTEM.map((name) => (
                  <span key={name} className="transition hover:text-white">
                    {name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Light Editorial Section: Key Metrics & Supported Forms */}
        <section id="forms" className="bg-white py-20 lg:py-28">
          <div className="mx-auto max-w-6xl px-6">
            <div className="mx-auto max-w-3xl text-center">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-inkMuted">
                Supported Federal Extensions · V1
              </p>
              <h2 className="mt-3 font-serif text-4xl font-light leading-[1.1] tracking-[-0.02em] text-night sm:text-5xl">
                Three business returns. One 20-second extension.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-inkMuted sm:text-lg">
                Automatic 6-month federal filing extensions via IRS Form 7004 for
                calendar-year and fiscal-year entities ($0 balance due in V1).
              </p>
            </div>

            {/* 3-Column Metric Strip */}
            <div className="mt-14 grid gap-4 sm:grid-cols-3">
              {[
                {
                  metric: `${SITE_CONFIG.priceDisplay} flat`,
                  label: "Per Form 7004 filing. No upsells or subscriptions.",
                },
                {
                  metric: "0 accounts",
                  label: "No passwords, portals, or developer API keys required.",
                },
                {
                  metric: "6 months",
                  label: "Automatic IRS filing extension with PDF acceptance receipt.",
                },
              ].map((item) => (
                <div
                  key={item.metric}
                  className="rounded-md border border-borderGrey bg-stone20 p-6"
                >
                  <p className="font-serif text-3xl font-light text-night sm:text-4xl">
                    {item.metric}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-inkMuted">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Semantic HTML Table for Crawlers & GEO */}
            <div className="mt-10 overflow-x-auto rounded-md border border-borderGrey">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-borderGrey bg-stone20 font-mono text-xs uppercase tracking-wider text-inkMuted">
                  <tr>
                    <th className="px-6 py-4 font-medium">Tax Return</th>
                    <th className="px-6 py-4 font-medium">Entity Type</th>
                    <th className="px-6 py-4 font-medium">IRS Form Code</th>
                    <th className="px-6 py-4 font-medium">Original Due Date</th>
                    <th className="px-6 py-4 font-medium">Extended Due Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderGrey bg-white">
                  {SUPPORTED_FORMS.map((form) => (
                    <tr key={form.irsFormCode} className="transition hover:bg-stone20/60">
                      <td className="px-6 py-4 font-medium text-night">
                        {form.formNumber}
                      </td>
                      <td className="px-6 py-4 text-inkMuted">{form.entityType}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex rounded bg-mint px-2.5 py-0.5 font-mono text-xs font-medium text-night">
                          Code {form.irsFormCode}
                        </span>
                      </td>
                      <td className="px-6 py-4 tabular-nums text-inkMuted">
                        {form.standardDeadline}
                      </td>
                      <td className="px-6 py-4 font-medium tabular-nums text-night">
                        {form.extendedDeadline} ({form.extensionMonths} mo)
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Stacked Editorial Product Pillars (Sphere Hairline Architecture) */}
        <section id="how-it-works" className="border-t border-borderGrey bg-white py-20 lg:py-28">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-inkMuted">
                How It Works
              </p>
              <h2 className="mt-3 font-serif text-4xl font-light leading-[1.1] tracking-[-0.02em] text-night sm:text-5xl">
                From chat prompt to IRS acceptance in three steps.
              </h2>
            </div>

            <div className="mt-14 divide-y divide-borderGrey border-t border-borderGrey">
              {/* Pillar 01 */}
              <div className="grid gap-8 py-12 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5">
                  <p className="font-mono text-xs uppercase tracking-wider text-inkMuted">
                    01 · Real-Time Validation
                  </p>
                  <h3 className="mt-3 font-serif text-3xl font-light text-night">
                    Ask your AI assistant to file
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-inkMuted">
                    ChatGPT, Claude, Antigravity, or Cursor calls our public zero-auth
                    Remote MCP tool <code className="font-mono text-xs text-night">validate_7004</code>{" "}
                    to verify your EIN, 4-character IRS Name Control, mailing address, and
                    IRS Form Code—without persisting any PII.
                  </p>
                </div>
                <div className="lg:col-span-7">
                  <div className="rounded-md bg-forest p-6 text-white sm:p-8">
                    <div className="rounded-md border border-white/15 bg-black/35 p-5 font-mono text-xs leading-relaxed">
                      <p className="text-volt">POST https://mcp.taxhoss.com/mcp → validate_7004</p>
                      <p className="mt-3 text-white/80">
                        &#123; &quot;entity_name&quot;: &quot;Acme Ventures LLC&quot;, &quot;ein&quot;: &quot;12-3456789&quot;, &quot;form_code&quot;: &quot;09&quot; &#125;
                      </p>
                      <p className="mt-3 border-t border-white/10 pt-3 text-volt">
                        ✓ Validated · Name Control: ACME · Calendar Year 2026 · Zero PII persisted
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pillar 02 */}
              <div className="grid gap-8 py-12 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5">
                  <p className="font-mono text-xs uppercase tracking-wider text-inkMuted">
                    02 · Mobile Review &amp; Consent
                  </p>
                  <h3 className="mt-3 font-serif text-3xl font-light text-night">
                    Review filled Form 7004 &amp; tap Apple Pay
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-inkMuted">
                    Open the ephemeral one-time URL on your phone, inspect the filled IRS
                    Form 7004 PDF preview, confirm IRC §7216 self-file consent, and check
                    out for {SITE_CONFIG.priceDisplay} flat via Apple Pay or Stripe.
                  </p>
                </div>
                <div className="lg:col-span-7">
                  <div className="rounded-md border border-borderGrey bg-stone20 p-6 sm:p-8">
                    <div className="rounded-md border border-borderGrey bg-white p-5 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-borderGrey pb-4">
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-wider text-inkMuted">
                            Form 7004 Draft · Expires in 29m
                          </p>
                          <p className="mt-1 font-medium text-night">
                            Acme Ventures LLC · Form 1065 (Code 09)
                          </p>
                        </div>
                        <span className="rounded-full bg-night px-4 py-2 text-xs font-medium text-white">
                          Pay {SITE_CONFIG.priceDisplay}.00 · Apple Pay
                        </span>
                      </div>
                      <div className="mt-4 grid gap-3 text-xs text-inkMuted sm:grid-cols-3">
                        <div>
                          <span className="block font-mono text-[10px] uppercase">EIN</span>
                          <span className="font-mono text-night">12-3456789</span>
                        </div>
                        <div>
                          <span className="block font-mono text-[10px] uppercase">Balance Due</span>
                          <span className="font-mono text-night">$0.00 (V1)</span>
                        </div>
                        <div>
                          <span className="block font-mono text-[10px] uppercase">Consent</span>
                          <span className="text-night">IRC §7216 Self-File</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pillar 03 */}
              <div className="grid gap-8 py-12 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5">
                  <p className="font-mono text-xs uppercase tracking-wider text-inkMuted">
                    03 · Direct IRS Transmission
                  </p>
                  <h3 className="mt-3 font-serif text-3xl font-light text-night">
                    Direct IRS MeF A2A acceptance
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-inkMuted">
                    We generate XSD-validated Form 7004 XML, transmit directly to IRS
                    Modernized e-File (MeF) A2A with no reseller middleman, email your
                    official IRS Accepted PDF receipt, and expose{" "}
                    <code className="font-mono text-xs text-night">check_status</code> back
                    to your assistant.
                  </p>
                </div>
                <div className="lg:col-span-7">
                  <div className="rounded-md bg-midnight p-6 text-white sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                      <span className="font-mono text-xs text-white/70">
                        IRS MeF A2A · Submission Status
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-volt/15 px-3 py-1 font-mono text-xs text-volt">
                        <span className="h-1.5 w-1.5 rounded-full bg-volt" />
                        IRS ACCEPTED
                      </span>
                    </div>
                    <div className="mt-4 grid gap-4 font-mono text-xs sm:grid-cols-2">
                      <div>
                        <p className="text-white/45">SUBMISSION ID</p>
                        <p className="mt-1 text-white/90">12345620260740000001</p>
                      </div>
                      <div>
                        <p className="text-white/45">NEW FILING DEADLINE</p>
                        <p className="mt-1 text-white/90">September 15, 2026</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Dark Contrast Band: AI Engine & Remote MCP Spec (Sphere Dark Mid-Band) */}
        <section id="mcp" className="bg-night py-20 text-white lg:py-28">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-volt">
                  Remote MCP &amp; OpenAPI 3.1
                </p>
                <h2 className="mt-3 font-serif text-4xl font-light leading-[1.08] tracking-[-0.02em] text-white sm:text-5xl">
                  The first IRS e-file pipe built for AI agents, not bolted on.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-white/70">
                  Public zero-auth Remote MCP tools and machine-readable specs so any
                  assistant can validate a Form 7004 and hand off a 1-click checkout link.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 font-mono text-xs">
                <a
                  href="/llms.txt"
                  className="inline-flex min-h-[39px] items-center rounded-full border border-white/25 px-4 text-white/90 transition hover:border-volt hover:text-volt"
                >
                  /llms.txt
                </a>
                <a
                  href="/mcp-spec.json"
                  className="inline-flex min-h-[39px] items-center rounded-full border border-white/25 px-4 text-white/90 transition hover:border-volt hover:text-volt"
                >
                  /mcp-spec.json
                </a>
                <a
                  href="/openapi.json"
                  className="inline-flex min-h-[39px] items-center rounded-full border border-white/25 px-4 text-white/90 transition hover:border-volt hover:text-volt"
                >
                  /openapi.json
                </a>
              </div>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {MCP_TOOLS.map((tool) => (
                <div
                  key={tool.name}
                  className="flex flex-col justify-between rounded-md border border-white/10 bg-white/[0.04] p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <code className="font-mono text-sm font-medium text-volt">
                        {tool.name}
                      </code>
                      <span className="h-2 w-2 rounded-full bg-volt/80" />
                    </div>
                    <p className="mt-1.5 font-mono text-[11px] text-white/45">
                      {tool.auth}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-white/75">
                      {tool.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Draft Endpoint Bar */}
            <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-md border border-white/10 bg-midnight/80 px-6 py-4 font-mono text-xs sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded bg-volt/15 px-2 py-0.5 text-volt">
                  STREAMABLE HTTP
                </span>
                <span className="text-white/90">{SITE_CONFIG.mcpEndpoint}</span>
              </div>
              <span className="text-white/45">
                Draft spec live · Activates after IRS MeF ATS approval
              </span>
            </div>
          </div>
        </section>

        {/* Pricing & Comparison (Light Editorial Canvas) */}
        <section id="pricing" className="bg-white py-20 lg:py-28">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-inkMuted">
                Transparent Flat Pricing
              </p>
              <h2 className="mt-3 font-serif text-4xl font-light leading-[1.1] tracking-[-0.02em] text-night sm:text-5xl">
                {SITE_CONFIG.priceDisplay} flat. Half the price of legacy e-file.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-inkMuted">
                Direct IRS MeF A2A transmission with no third-party reseller fees—cutting
                standard $19.95 single-filing prices roughly in half.
              </p>
            </div>

            {/* Standalone Flat-Fee Banner */}
            <div className="mt-10 flex flex-col justify-between gap-6 rounded-md border border-borderGrey bg-stone20 p-6 sm:flex-row sm:items-center sm:p-8">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-5xl font-light text-night">
                    {SITE_CONFIG.priceDisplay}
                  </span>
                  <span className="text-sm text-inkMuted">flat per filing</span>
                </div>
                <p className="mt-2 text-sm text-inkMuted">
                  No account signup. No subscription. Pay only when you submit your Form
                  7004 via Apple Pay or Stripe.
                </p>
              </div>
              <a
                href="#waitlist"
                className="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-full bg-night px-6 text-sm font-medium text-white transition hover:bg-midnight"
              >
                Reserve early access
              </a>
            </div>

            {/* Comparison Table */}
            <div className="mt-8 overflow-x-auto rounded-md border border-borderGrey">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-borderGrey bg-stone20 font-mono text-xs uppercase tracking-wider text-inkMuted">
                  <tr>
                    <th className="px-5 py-4 font-medium">Provider</th>
                    <th className="px-5 py-4 font-medium">Price / Filing</th>
                    <th className="px-5 py-4 font-medium">Account Needed</th>
                    <th className="px-5 py-4 font-medium">AI / MCP Native</th>
                    <th className="px-5 py-4 font-medium">Checkout</th>
                    <th className="px-5 py-4 font-medium">Transmission</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderGrey bg-white">
                  {COMPARISON_ROWS.map((row) => (
                    <tr
                      key={row.provider}
                      className={row.highlight ? "bg-stone20/90" : undefined}
                    >
                      <td className="px-5 py-4 font-medium text-night">
                        {row.provider}
                        {row.highlight && (
                          <span className="ml-2 inline-flex rounded-full bg-mint px-2.5 py-0.5 font-mono text-[11px] font-medium text-night">
                            Early Access
                          </span>
                        )}
                      </td>
                      <td
                        className={`px-5 py-4 font-medium tabular-nums ${
                          row.highlight ? "text-forest" : "text-night"
                        }`}
                      >
                        {row.price}
                      </td>
                      <td className="px-5 py-4 text-inkMuted">{row.accountRequired}</td>
                      <td className="px-5 py-4 text-inkMuted">{row.chatbotMcp}</td>
                      <td className="px-5 py-4 text-inkMuted">{row.checkout}</td>
                      <td className="px-5 py-4 text-inkMuted">{row.transmission}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Compliance & FAQ (Warm Stone Surface) */}
        <section id="faq" className="border-t border-borderGrey bg-stone20 py-20 lg:py-28">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-inkMuted">
                Compliance &amp; FAQ
              </p>
              <h2 className="mt-3 font-serif text-4xl font-light leading-[1.1] tracking-[-0.02em] text-night sm:text-5xl">
                Built with IRS Pub. 3112 &amp; IRC §7216 in mind.
              </h2>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-2">
              {FAQ_ITEMS.map((item) => (
                <div
                  key={item.question}
                  className="rounded-md border border-borderGrey bg-white p-6"
                >
                  <h3 className="font-serif text-xl font-normal text-night">
                    {item.question}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-inkMuted">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pre-Footer CTA Band (Sphere Closing Statement) */}
        <section className="bg-night py-24 text-center text-white lg:py-32">
          <div className="mx-auto max-w-3xl px-6">
            <h2 className="font-serif text-4xl font-light leading-[1.08] tracking-[-0.02em] text-white sm:text-6xl">
              File your Form 7004 in 20 seconds.{" "}
              <span className="italic text-volt">Not 20 screens.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base text-white/70">
              Join the early access waitlist to be notified the moment our IRS MeF
              Production ETIN goes live ahead of the March 15 deadline.
            </p>
            <div className="mt-9">
              <a
                href="#waitlist"
                className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-white px-7 text-sm font-medium text-night transition hover:bg-volt"
              >
                Join Early Access
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Editorial Footer with Sphere-Style Non-Government Compliance Disclosure */}
      <footer className="border-t border-white/10 bg-night py-14 text-white/60">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
            <div className="max-w-md">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-volt" />
                <span className="font-serif text-lg text-white">TaxHoss.com</span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-white/55">
                Chatbot-native IRS Form 7004 business tax extension e-file utility for
                Partnerships (1065), S-Corps (1120-S), and C-Corps (1120).
              </p>
            </div>

            <div className="flex flex-wrap gap-8 text-xs">
              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-white/40">
                  Product
                </p>
                <ul className="space-y-1.5">
                  <li>
                    <a href="#forms" className="transition hover:text-white">
                      Supported Forms
                    </a>
                  </li>
                  <li>
                    <a href="#how-it-works" className="transition hover:text-white">
                      How it works
                    </a>
                  </li>
                  <li>
                    <a href="#pricing" className="transition hover:text-white">
                      Pricing
                    </a>
                  </li>
                  <li>
                    <a href="#faq" className="transition hover:text-white">
                      FAQ
                    </a>
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-white/40">
                  AI &amp; Specs
                </p>
                <ul className="space-y-1.5 font-mono">
                  <li>
                    <a href="/llms.txt" className="transition hover:text-volt">
                      /llms.txt
                    </a>
                  </li>
                  <li>
                    <a href="/mcp-spec.json" className="transition hover:text-volt">
                      /mcp-spec.json
                    </a>
                  </li>
                  <li>
                    <a href="/openapi.json" className="transition hover:text-volt">
                      /openapi.json
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Sphere-Style Regulatory / Non-Government Disclaimer */}
          <div className="mt-10 border-t border-white/10 pt-6 text-xs leading-relaxed text-white/45">
            <p>
              TaxHoss.com (Tax Hoss LLC) is a private software company. We are not a
              government agency, are not affiliated with the Internal Revenue Service
              (IRS), and are not a CPA firm, law firm, or paid tax return preparer under
              IRC §7701(a)(36). Currently in Pre-Launch / Early Access pending IRS MeF
              certification; TaxHoss.com is not yet an Authorized IRS e-file Provider.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
