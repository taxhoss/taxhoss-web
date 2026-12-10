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
    auth: "Zero auth · Ephemeral token",
    summary:
      "Creates a short-lived (30-min TTL) mobile review & Apple Pay / Stripe checkout URL (https://taxhoss.com/7004/<token>) where the taxpayer reviews the filled Form 7004 and accepts IRC §7216 consent.",
  },
  {
    name: "check_status",
    auth: "Filing ID token",
    summary:
      "Returns live IRS MeF transmission status (pending_payment, transmitted, accepted, rejected) plus IRS Submission ID and Accepted PDF receipt link once acknowledged.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* IRS Pub. 3112 Pre-Launch Compliance Banner */}
      <div className="border-b border-amber-500/20 bg-amber-500/10 px-4 py-2.5 text-center text-xs font-medium text-amber-200">
        <span className="mr-2 inline-block h-2 w-2 rounded-full bg-amber-400 align-middle" />
        {SITE_CONFIG.preLaunchBanner}
      </div>

      {/* Top Navigation */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 font-mono text-sm font-bold text-slate-950">
            74
          </span>
          <span className="text-lg font-semibold tracking-tight text-white">
            TaxHoss<span className="text-emerald-400">.com</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-slate-300 md:flex">
          <a href="#how-it-works" className="transition hover:text-white">
            How it works
          </a>
          <a href="#pricing" className="transition hover:text-white">
            Pricing
          </a>
          <a href="#mcp" className="transition hover:text-white">
            MCP &amp; Agents
          </a>
          <a href="#faq" className="transition hover:text-white">
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="/llms.txt"
            className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-300 transition hover:border-slate-700 hover:text-white"
          >
            /llms.txt
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-24">
        {/* Hero Section */}
        <section className="grid gap-12 py-14 lg:grid-cols-12 lg:items-center lg:py-20">
          <div className="lg:col-span-7">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300">
              <span>{SITE_CONFIG.priceDisplay} flat per filing</span>
              <span className="text-emerald-600">•</span>
              <span>Zero account</span>
              <span className="text-emerald-600">•</span>
              <span>Zero API keys</span>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
              E-file IRS Form 7004 from your AI assistant in 20 seconds.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              The first zero-account, chatbot-native IRS Form 7004 business tax extension
              utility for Partnerships (1065), S-Corps (1120-S), and C-Corps (1120).
              Ask ChatGPT, Claude, Antigravity, or Cursor to file your extension, tap
              Apple Pay for {SITE_CONFIG.priceDisplay}, and get your official IRS
              acceptance receipt.
            </p>

            <div className="mt-8">
              <WaitlistForm />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
              <span>✓ Form 1065 (Code 09)</span>
              <span>✓ Form 1120-S (Code 25)</span>
              <span>✓ Form 1120 (Code 12)</span>
              <span>✓ No Form 8879-PE signature needed</span>
            </div>
          </div>

          {/* Interactive-style Chat + MCP Preview Card */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/70 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                </div>
                <span className="font-mono text-[11px] text-slate-400">
                  MCP · taxhoss.com/7004
                </span>
              </div>

              <div className="space-y-4 p-5 text-sm">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                  <p className="mb-1 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                    User → AI Assistant
                  </p>
                  <p className="text-slate-200">
                    &ldquo;File a 2026 Form 7004 extension for Acme Ventures LLC, EIN
                    12-3456789, 100 Main St Austin TX 78701, Partnership 1065.&rdquo;
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-3.5 font-mono text-xs text-emerald-200">
                  <p className="text-emerald-400">→ validate_7004(ein=&quot;12-3456789&quot;, form_code=&quot;09&quot;)</p>
                  <p className="mt-1 text-slate-300">
                    ✓ Valid EIN · Name Control: ACME · Code 09 (1065) · Due Sep 15
                  </p>
                  <p className="mt-2 text-emerald-400">→ create_checkout_link(...)</p>
                  <p className="mt-1 text-slate-300">
                    ✓ One-time link ready (expires in 30m)
                  </p>
                </div>

                <div className="rounded-xl border border-slate-700/80 bg-slate-950 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-400">
                        Mobile Review &amp; Checkout
                      </p>
                      <p className="font-mono text-xs text-emerald-400">
                        taxhoss.com/7004/tk_9f8a2c...
                      </p>
                    </div>
                    <span className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-950">
                      Apple Pay {SITE_CONFIG.priceDisplay}
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs text-slate-400">
                    Review filled Form 7004 PDF + IRC §7216 consent → Direct IRS MeF
                    transmission → Accepted PDF emailed.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Step Flow */}
        <section id="how-it-works" className="border-t border-slate-800/80 py-16">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              How the 20-second mobile flow works
            </h2>
            <p className="mt-2 text-slate-400">
              No account creation, no passwords, no developer console, and no third-party
              reseller markup.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Ask your AI assistant",
                body: "ChatGPT, Claude, Antigravity, or Cursor calls our public zero-auth Remote MCP tool validate_7004 to verify EIN, IRS Name Control, address, and Form Code.",
              },
              {
                step: "02",
                title: "Tap link & Apple Pay",
                body: `Open the one-time mobile URL, inspect the generated Form 7004 preview, accept IRC §7216 self-file consent, and pay ${SITE_CONFIG.priceDisplay} flat via Apple Pay or Stripe.`,
              },
              {
                step: "03",
                title: "Direct IRS MeF acceptance",
                body: "We generate XSD-validated Form 7004 XML, transmit directly to IRS MeF A2A, email your official IRS Accepted PDF confirmation, and expose check_status to your assistant.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6"
              >
                <span className="font-mono text-xs font-semibold text-emerald-400">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 text-lg font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Supported Forms Table (Plain semantic HTML for crawlers & GEO) */}
        <section className="border-t border-slate-800/80 py-16">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Supported IRS Form 7004 Business Extensions (V1)
            </h2>
            <p className="mt-2 text-slate-400">
              Federal automatic 6-month filing extensions for calendar-year and fiscal-year
              entities ($0 balance due in V1).
            </p>
          </div>

          <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-slate-900 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Tax Return</th>
                  <th className="px-5 py-3.5">Entity Type</th>
                  <th className="px-5 py-3.5">IRS Form Code</th>
                  <th className="px-5 py-3.5">Original Due Date</th>
                  <th className="px-5 py-3.5">Extended Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-950/60">
                {SUPPORTED_FORMS.map((form) => (
                  <tr key={form.irsFormCode}>
                    <td className="px-5 py-4 font-semibold text-white">
                      {form.formNumber}
                    </td>
                    <td className="px-5 py-4 text-slate-300">{form.entityType}</td>
                    <td className="px-5 py-4 font-mono text-emerald-400">
                      Code {form.irsFormCode}
                    </td>
                    <td className="px-5 py-4 text-slate-300">{form.standardDeadline}</td>
                    <td className="px-5 py-4 text-slate-300">
                      {form.extendedDeadline} ({form.extensionMonths} mo)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Pricing & Comparison Table (GEO target) */}
        <section id="pricing" className="border-t border-slate-800/80 py-16">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {SITE_CONFIG.priceDisplay} flat vs. legacy Form 7004 e-file providers
            </h2>
            <p className="mt-2 text-slate-400">
              Direct IRS MeF A2A transmission with no third-party reseller fees—cutting
              standard $19.95 single-filing prices roughly in half.
            </p>
          </div>

          <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-slate-900 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Provider</th>
                  <th className="px-5 py-3.5">Price / Filing</th>
                  <th className="px-5 py-3.5">Account Needed</th>
                  <th className="px-5 py-3.5">AI / MCP Native</th>
                  <th className="px-5 py-3.5">Checkout</th>
                  <th className="px-5 py-3.5">Transmission</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-950/60">
                {COMPARISON_ROWS.map((row) => (
                  <tr
                    key={row.provider}
                    className={row.highlight ? "bg-emerald-500/10" : undefined}
                  >
                    <td className="px-5 py-4 font-semibold text-white">
                      {row.provider}
                      {row.highlight && (
                        <span className="ml-2 rounded bg-emerald-500/20 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                          Early Access
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 font-semibold text-emerald-300">
                      {row.price}
                    </td>
                    <td className="px-5 py-4 text-slate-300">{row.accountRequired}</td>
                    <td className="px-5 py-4 text-slate-300">{row.chatbotMcp}</td>
                    <td className="px-5 py-4 text-slate-300">{row.checkout}</td>
                    <td className="px-5 py-4 text-slate-300">{row.transmission}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* AI Agents & Draft MCP Server Spec */}
        <section id="mcp" className="border-t border-slate-800/80 py-16">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Built for AI Agents &amp; Remote MCP
              </h2>
              <p className="mt-2 text-slate-400">
                Zero-auth Remote MCP tools and OpenAPI 3.1 specs so any assistant can
                validate a Form 7004 and hand off a 1-click checkout link.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 font-mono text-xs">
              <a
                href="/llms.txt"
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-emerald-300 transition hover:border-emerald-500/50"
              >
                llms.txt
              </a>
              <a
                href="/mcp-spec.json"
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-emerald-300 transition hover:border-emerald-500/50"
              >
                mcp-spec.json
              </a>
              <a
                href="/openapi.json"
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-emerald-300 transition hover:border-emerald-500/50"
              >
                openapi.json
              </a>
            </div>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {MCP_TOOLS.map((tool) => (
              <div
                key={tool.name}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <code className="font-mono text-sm font-semibold text-emerald-400">
                    {tool.name}
                  </code>
                </div>
                <p className="mt-1 font-mono text-[11px] text-slate-500">{tool.auth}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {tool.summary}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ & Compliance */}
        <section id="faq" className="border-t border-slate-800/80 py-16">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Compliance &amp; FAQ
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {FAQ_ITEMS.map((item) => (
              <div
                key={item.question}
                className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6"
              >
                <h3 className="text-base font-semibold text-white">{item.question}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 text-xs text-slate-500 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-medium text-slate-300">
              TaxHoss.com — Pre-Launch / Early Access (Pending IRS MeF Certification)
            </p>
            <p className="mt-1">
              Self-file mechanical validation &amp; transmission utility. Not a CPA firm,
              law firm, or paid tax return preparer under IRC §7701(a)(36).
            </p>
          </div>
          <div className="flex items-center gap-4 font-mono">
            <a href="/llms.txt" className="hover:text-slate-300">
              /llms.txt
            </a>
            <a href="/mcp-spec.json" className="hover:text-slate-300">
              /mcp-spec.json
            </a>
            <a href="/openapi.json" className="hover:text-slate-300">
              /openapi.json
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
