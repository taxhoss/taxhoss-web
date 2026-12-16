import Image from "next/image";
import { TaxHossLogo } from "@/components/TaxHossLogo";

export function TransmissionFlowDiagram({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      className={`rounded-[16px] border border-line bg-card p-4 shadow-[0_2px_8px_rgba(20,20,19,0.04)] sm:p-8 ${className}`}
    >
      <div className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-[1fr_48px_1fr_48px_1fr] md:gap-3">
        {/* Stage 1: AI Prepares */}
        <div className="flex flex-col rounded-[12px] border border-line bg-surface/65 p-4 sm:p-6">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border border-line bg-card text-ink"
            >
              <svg
                viewBox="0 0 20 20"
                className="h-[18px] w-[18px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10 2.75L11.75 8.25L17.25 10L11.75 11.75L10 17.25L8.25 11.75L2.75 10L8.25 8.25L10 2.75Z" />
              </svg>
            </span>
            <div>
              <span className="block font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-muted">
                Step 01
              </span>
              <span className="block text-[16.5px] font-semibold tracking-[-0.015em] text-ink">
                AI Prepares
              </span>
            </div>
          </div>
          <p className="mt-3.5 text-[14px] leading-[1.6] text-muted">
            ChatGPT, Claude, or Gemini helps draft your tax form fields from
            your entity details.
          </p>
        </div>

        {/* Connector 1 */}
        <div
          aria-hidden="true"
          className="flex items-center justify-center md:hidden"
        >
          <svg
            viewBox="0 0 16 16"
            className="h-4 w-4 text-accent/60"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M8 2.5V13.5M4.5 10L8 13.5L11.5 10" />
          </svg>
        </div>
        <div
          aria-hidden="true"
          className="relative hidden h-[1.5px] w-full self-center overflow-hidden bg-line md:block"
        >
          <span className="th-flow-packet absolute left-0 top-0 block h-[1.5px] w-5" />
        </div>

        {/* Stage 2: You Review */}
        <div className="flex flex-col rounded-[12px] border border-line bg-surface/65 p-4 sm:p-6">
          <div className="flex items-center gap-3">
            <Image
              src="/images/reviewer-you.jpg"
              alt="Business owner reviewing filing"
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-full object-cover object-top ring-1 ring-line"
            />
            <div>
              <span className="block font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-muted">
                Step 02
              </span>
              <span className="block text-[16.5px] font-semibold tracking-[-0.015em] text-ink">
                You Review
              </span>
            </div>
          </div>
          <p className="mt-3.5 text-[14px] leading-[1.6] text-muted">
            Verify every field in your browser, grant explicit IRC §7216
            consent, and approve submission.
          </p>
        </div>

        {/* Connector 2 */}
        <div
          aria-hidden="true"
          className="flex items-center justify-center md:hidden"
        >
          <svg
            viewBox="0 0 16 16"
            className="h-4 w-4 text-accent/60"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M8 2.5V13.5M4.5 10L8 13.5L11.5 10" />
          </svg>
        </div>
        <div
          aria-hidden="true"
          className="relative hidden h-[1.5px] w-full self-center overflow-hidden bg-line md:block"
        >
          <span
            className="th-flow-packet absolute left-0 top-0 block h-[1.5px] w-5"
            style={{ animationDelay: "1.1s" }}
          />
        </div>

        {/* Stage 3: TaxHoss Transmits */}
        <div className="flex flex-col rounded-[12px] border border-accent/35 bg-card p-4 ring-1 ring-accent/10 sm:p-6">
          <div className="flex items-center gap-3">
            <TaxHossLogo size="md" />
            <div>
              <span className="block font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-accent">
                Step 03
              </span>
              <span className="block text-[16.5px] font-semibold tracking-[-0.015em] text-ink">
                TaxHoss Transmits
              </span>
            </div>
          </div>
          <p className="mt-3.5 text-[14px] leading-[1.6] text-muted">
            Validates MeF schema and transmits to the IRS for official 20-digit
            confirmation (post-cert).
          </p>
        </div>
      </div>
    </div>
  );
}
