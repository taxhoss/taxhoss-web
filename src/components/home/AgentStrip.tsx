const AGENTS = ["ChatGPT", "Claude", "Cursor", "Antigravity", "Any MCP client"];

export function AgentStrip() {
  return (
    <section aria-labelledby="agents-heading" className="border-y border-line">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-6 px-6 py-10 md:flex-row md:justify-between">
        <h2 id="agents-heading" className="text-[14px] text-muted">
          Built for the agents your clients already use
        </h2>
        <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {AGENTS.map((agent) => (
            <li
              key={agent}
              className="text-[17px] font-semibold tracking-[-0.02em] text-ink/60"
            >
              {agent}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
