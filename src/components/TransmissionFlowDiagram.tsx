export function TransmissionFlowDiagram({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      className={`rounded-[14px] border border-line bg-card p-5 shadow-[0_1px_3px_rgba(20,20,19,0.04)] sm:p-6 ${className}`}
    >
      <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-[1fr_40px_1fr_40px_1fr] sm:gap-2">
        {/* Stage 1: AI Prepares */}
        <div className="flex flex-col rounded-[10px] border border-line bg-surface/65 p-3.5">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] border border-line bg-card text-ink"
            >
              <svg
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M8 2.25L9.4 6.6L13.75 8L9.4 9.4L8 13.75L6.6 9.4L2.25 8L6.6 6.6L8 2.25Z" />
              </svg>
            </span>
            <span className="text-[13.5px] font-semibold text-ink">
              1. AI Prepares
            </span>
          </div>
          <p className="mt-1.5 text-[12.5px] leading-[1.5] text-muted">
            ChatGPT, Claude, or Gemini helps draft your tax extension fields.
          </p>
        </div>

        {/* Connector 1 */}
        <div
          aria-hidden="true"
          className="relative hidden self-center h-[1px] w-full overflow-hidden bg-line sm:block"
        >
          <span className="th-flow-packet absolute left-0 top-0 block h-[1px] w-4" />
        </div>

        {/* Stage 2: TaxHoss Transmits */}
        <div className="flex flex-col rounded-[10px] border border-accent/30 bg-card p-3.5 ring-1 ring-accent/10">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="relative inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] bg-ink text-[9.5px] font-semibold tracking-[-0.05em] text-card"
            >
              TH
              <span className="absolute right-[2.5px] top-[2.5px] h-[3.5px] w-[3.5px] rounded-full bg-accent" />
            </span>
            <span className="text-[13.5px] font-semibold text-ink">
              2. TaxHoss Transmits
            </span>
          </div>
          <p className="mt-1.5 text-[12.5px] leading-[1.5] text-muted">
            Validates fields, confirms consent, and transmits to the IRS.
          </p>
        </div>

        {/* Connector 2 */}
        <div
          aria-hidden="true"
          className="relative hidden self-center h-[1px] w-full overflow-hidden bg-line sm:block"
        >
          <span
            className="th-flow-packet absolute left-0 top-0 block h-[1px] w-4"
            style={{ animationDelay: "1.1s" }}
          />
        </div>

        {/* Stage 3: IRS Acknowledges */}
        <div className="flex flex-col rounded-[10px] border border-line bg-surface/65 p-3.5">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] border border-accent/25 bg-accent/10 text-accent"
            >
              <svg
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3.5 8.5L6.5 11.5L12.5 4.5" />
              </svg>
            </span>
            <span className="text-[13.5px] font-semibold text-ink">
              3. IRS Confirms
            </span>
          </div>
          <p className="mt-1.5 text-[12.5px] leading-[1.5] text-muted">
            Official 20-digit IRS Submission ID &amp; acceptance (post-cert).
          </p>
        </div>
      </div>
    </div>
  );
}
