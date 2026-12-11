import Link from "next/link";
import { InteractiveTaxChat } from "@/components/InteractiveTaxChat";
import { SITE_CONFIG } from "@/lib/config";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Minimal Header */}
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
            className="flex items-center gap-7 text-[14px] text-muted"
          >
            <a href="#pricing" className="transition hover:text-ink">
              Pricing
            </a>
            <a href="/mcp-spec.json" className="transition hover:text-ink">
              MCP
            </a>
            <a href="/llms.txt" className="transition hover:text-ink">
              Docs
            </a>
          </nav>
        </div>
      </header>

      <main>
        {/* Focused Single-Column Hero + Interactive Chat */}
        <section className="mx-auto max-w-[1080px] px-6 pb-10 pt-16 text-center sm:pb-14 sm:pt-24">
          <h1 className="mx-auto max-w-[720px] text-balance text-[clamp(36px,6vw,64px)] font-semibold leading-[1.04] tracking-[-0.045em] text-ink">
            File Form 7004 from your AI chat.
          </h1>

          <p className="mx-auto mt-5 max-w-[520px] text-[17px] text-muted">
            <strong className="font-medium text-ink">
              {SITE_CONFIG.priceDisplay} flat
            </strong>{" "}
            for Form 1065, 1120-S, and 1120. No account. No API keys.
          </p>

          <InteractiveTaxChat />
        </section>

        {/* Quiet 3-Row Comparison Table */}
        <section id="pricing" className="mx-auto mt-28 max-w-[680px] px-6">
          <h2 className="text-[13px] font-medium text-muted">
            How it compares
          </h2>

          <table className="mt-4 w-full border-collapse text-[15px]">
            <thead>
              <tr className="border-b border-line text-[13px] font-normal text-muted">
                <th className="py-4 text-left font-normal">Provider</th>
                <th className="py-4 text-right font-normal">Price per 7004</th>
                <th className="py-4 text-right font-normal">Account</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr className="font-medium text-ink">
                <td className="py-4 text-left">TaxHoss</td>
                <td className="py-4 text-right font-mono text-[14px] text-accent">
                  {SITE_CONFIG.priceDisplay} flat
                </td>
                <td className="py-4 text-right">Not required</td>
              </tr>
              <tr>
                <td className="py-4 text-left text-ink">TaxBandits</td>
                <td className="py-4 text-right font-mono text-[14px] text-muted">
                  $19.95
                </td>
                <td className="py-4 text-right text-muted">Required</td>
              </tr>
              <tr>
                <td className="py-4 text-left text-ink">ExpressExtension</td>
                <td className="py-4 text-right font-mono text-[14px] text-muted">
                  $19.95
                </td>
                <td className="py-4 text-right text-muted">Required</td>
              </tr>
            </tbody>
          </table>
        </section>
      </main>

      {/* Minimal Single-Row Footer */}
      <footer className="mt-28 border-t border-line">
        <div className="mx-auto flex max-w-[1080px] flex-col justify-between gap-4 px-6 pb-10 pt-7 text-[13px] text-muted sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-5 font-mono text-[12.5px]">
            <a href="/llms.txt" className="transition hover:text-ink">
              /llms.txt
            </a>
            <a href="/mcp-spec.json" className="transition hover:text-ink">
              /mcp-spec.json
            </a>
            <a href="/openapi.json" className="transition hover:text-ink">
              /openapi.json
            </a>
          </div>

          <p>
            Pre-launch preview pending IRS MeF certification. Not a CPA firm or
            government agency.
          </p>
        </div>
      </footer>
    </div>
  );
}
