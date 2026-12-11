import { SITE_CONFIG } from "@/lib/config";

const ROWS = [
  { provider: "TaxHoss", price: `${SITE_CONFIG.priceDisplay} flat`, account: "Not required", agent: "Native MCP", highlight: true },
  { provider: "TaxBandits", price: "$19.95", account: "Required", agent: "API keys + OAuth" },
  { provider: "ExpressExtension", price: "$19.95", account: "Required", agent: "None" },
];

export function PricingComparison() {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="mx-auto mt-32 max-w-[1200px] px-6"
    >
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <p className="text-[14px] text-muted">Pricing</p>
          <h2
            id="pricing-heading"
            className="th-display-gradient mt-3 text-balance font-serif text-[clamp(40px,5vw,60px)] leading-[1.02] tracking-[-0.01em]"
          >
            One price. Per filing.
          </h2>
          <p className="mt-5 max-w-[380px] text-pretty text-[16px] leading-relaxed text-muted">
            Form 1065, 1120-S, and 1120 extensions for{" "}
            <span className="text-ink">{SITE_CONFIG.priceDisplay}</span>. No
            subscription, no seats, no minimums.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[520px] border-collapse text-[14.5px]">
            <thead>
              <tr className="border-b border-line text-[13px] text-muted">
                <th scope="col" className="px-6 py-4 text-left font-normal">Provider</th>
                <th scope="col" className="px-6 py-4 text-right font-normal">Per 7004</th>
                <th scope="col" className="px-6 py-4 text-right font-normal">Account</th>
                <th scope="col" className="px-6 py-4 text-right font-normal">Agent access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {ROWS.map((row) => (
                <tr key={row.provider} className={row.highlight ? "bg-surface" : undefined}>
                  <th scope="row" className={`px-6 py-5 text-left font-medium ${row.highlight ? "text-ink" : "text-muted"}`}>
                    {row.provider}
                  </th>
                  <td className={`px-6 py-5 text-right font-mono text-[13.5px] ${row.highlight ? "text-accent" : "text-muted"}`}>
                    {row.price}
                  </td>
                  <td className={`px-6 py-5 text-right ${row.highlight ? "text-ink" : "text-muted"}`}>
                    {row.account}
                  </td>
                  <td className={`px-6 py-5 text-right ${row.highlight ? "text-ink" : "text-muted"}`}>
                    {row.agent}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
