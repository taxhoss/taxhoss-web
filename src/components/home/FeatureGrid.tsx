const FEATURES = [
  {
    title: "Zero-auth MCP server",
    body: "No OAuth dance, no API keys to leak in a prompt. Agents connect to a public endpoint and get to work.",
  },
  {
    title: "Stateless validation",
    body: "EIN format, address, form code, and tax year are checked in real time. Nothing is persisted until the taxpayer consents.",
  },
  {
    title: "Name Control, derived",
    body: "The IRS 4-character Name Control is computed from the legal name using Pub. 1635 rules, so rejections never reach the IRS.",
  },
  {
    title: "Direct IRS MeF transmission",
    body: "Returns go application-to-application to IRS Modernized e-File. No intermediary, no batch delays.",
  },
  {
    title: "Human-in-the-loop checkout",
    body: "The agent hands off a short-lived review link. Payment and IRC §7216 consent happen in the taxpayer's own browser.",
  },
  {
    title: "Built to IRS Pub. 4557",
    body: "Encryption at rest and in transit, expiring tokens, and a firm rule: your tax data never trains a model.",
  },
];

export function FeatureGrid() {
  return (
    <section
      aria-labelledby="features-heading"
      className="mx-auto mt-32 max-w-[1200px] px-6"
    >
      <div className="max-w-[640px]">
        <p className="text-[14px] text-muted">Infrastructure</p>
        <h2
          id="features-heading"
          className="th-display-gradient mt-3 text-balance font-serif text-[clamp(40px,5vw,60px)] leading-[1.02] tracking-[-0.01em]"
        >
          Everything between the prompt and the IRS
        </h2>
      </div>

      <ul className="mt-14 grid overflow-hidden rounded-2xl border border-line sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <li
            key={feature.title}
            className="-mb-px -mr-px flex flex-col gap-3 border-b border-r border-line p-8 transition-colors hover:bg-surface"
          >
            <h3 className="text-[16px] font-medium text-ink">
              {feature.title}
            </h3>
            <p className="text-[14.5px] leading-relaxed text-muted">
              {feature.body}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
