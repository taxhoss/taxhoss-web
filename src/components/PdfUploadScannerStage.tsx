"use client";

export type PdfScanPhase = "idle" | "scanning" | "complete";

interface PdfUploadScannerStageProps {
  formLabel: "Form 7004" | "Form 4868";
  phase: PdfScanPhase;
  scanStep: 0 | 1 | 2;
  fileName: string | null;
  extractedCount: number;
  summaryLine?: string | null;
  onReplaceClick?: () => void;
}

const SCAN_STEPS: Record<"Form 7004" | "Form 4868", [string, string, string]> =
  {
    "Form 7004": [
      "Reading PDF AcroForm fields…",
      "Deriving IRS Name Control & checking EIN…",
      "Validating IRS MeF schema rules…",
    ],
    "Form 4868": [
      "Reading PDF AcroForm fields…",
      "Stripping SSN for zero-PII intake…",
      "Deriving IRS Name Control & due date…",
    ],
  };

export function PdfUploadScannerStage({
  formLabel,
  phase,
  scanStep,
  fileName,
  extractedCount,
  summaryLine,
  onReplaceClick,
}: PdfUploadScannerStageProps) {
  if (phase === "scanning") {
    const steps = SCAN_STEPS[formLabel];

    return (
      <div className="flex flex-col items-center py-2">
        {/* Stylized Mini IRS Form Document with Animated Laser Sweep */}
        <div className="th-pdf-doc-drop relative w-[156px] overflow-hidden rounded-[10px] border border-accent/35 bg-card p-3.5 shadow-[0_8px_24px_-6px_rgba(31,107,78,0.18)]">
          {/* Top Document Header */}
          <div className="flex items-center justify-between border-b border-line pb-2">
            <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-accent">
              IRS {formLabel}
            </span>
            <span className="h-2 w-2 rounded-full bg-accent th-dot-pulse" />
          </div>

          {/* Animated Document Field Skeleton Rows */}
          <div className="mt-2.5 space-y-2">
            <div
              className="th-pdf-line-glow h-1.5 w-4/5 rounded-full bg-line"
              style={{ animationDelay: "0ms" }}
            />
            <div
              className="th-pdf-line-glow h-1.5 w-3/5 rounded-full bg-line"
              style={{ animationDelay: "180ms" }}
            />
            <div className="grid grid-cols-2 gap-1.5 pt-0.5">
              <div
                className="th-pdf-line-glow h-1.5 rounded-full bg-line"
                style={{ animationDelay: "340ms" }}
              />
              <div
                className="th-pdf-line-glow h-1.5 rounded-full bg-line"
                style={{ animationDelay: "460ms" }}
              />
            </div>
            <div
              className="th-pdf-line-glow h-1.5 w-11/12 rounded-full bg-line"
              style={{ animationDelay: "620ms" }}
            />
            <div
              className="th-pdf-line-glow h-1.5 w-2/3 rounded-full bg-line"
              style={{ animationDelay: "780ms" }}
            />
          </div>

          {/* Luminous Forest-Green Laser Scan Beam */}
          <div
            aria-hidden="true"
            className="th-pdf-scan-beam pointer-events-none absolute inset-x-0 h-8"
          >
            <div className="h-full w-full bg-gradient-to-b from-transparent via-accent/20 to-accent/30" />
            <div className="h-[2px] w-full bg-accent shadow-[0_0_12px_2px_rgba(31,107,78,0.7)]" />
          </div>
        </div>

        {/* Live Staged Status Readout */}
        <div className="mt-4 w-full max-w-[300px]">
          <p className="font-mono text-[11.5px] font-medium text-accent">
            0{scanStep + 1} &middot; {steps[scanStep]}
          </p>
          {fileName && (
            <p className="mt-1 truncate text-[12px] text-muted">{fileName}</p>
          )}

          {/* Smooth Emerald Progress Bar */}
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-line/80">
            <div className="th-pdf-progress h-full w-full rounded-full bg-accent" />
          </div>
        </div>
      </div>
    );
  }

  if (phase === "complete") {
    return (
      <div className="flex flex-col items-center py-2">
        {/* Celebratory Pulse Ring + Animated Checkmark Stamp */}
        <div className="relative flex h-12 w-12 items-center justify-center">
          <span
            aria-hidden="true"
            className="th-pdf-ring-burst absolute inset-0 rounded-full border-2 border-accent"
          />
          <span
            aria-hidden="true"
            className="th-pdf-ring-burst absolute inset-0 rounded-full border border-accent/60"
            style={{ animationDelay: "180ms" }}
          />
          <div className="th-pdf-stamp-pop relative flex h-12 w-12 items-center justify-center rounded-full bg-accent text-card shadow-[0_6px_18px_-4px_rgba(31,107,78,0.45)]">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                d="M5 12.5L9.8 17.2L19 7.8"
                className="th-pdf-check-draw"
              />
            </svg>
          </div>
        </div>

        <p className="th-arrive-up mt-3.5 text-[15px] font-semibold text-ink">
          {extractedCount > 0
            ? `${extractedCount} Fields Extracted & Verified`
            : `${formLabel} PDF Loaded`}
        </p>

        {summaryLine && (
          <p
            className="th-arrive-up mt-1 text-[12.5px] font-medium text-accent"
            style={{ animationDelay: "80ms" }}
          >
            {summaryLine}
          </p>
        )}

        <div
          className="th-arrive-up mt-3 flex items-center gap-2"
          style={{ animationDelay: "140ms" }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onReplaceClick?.();
            }}
            className="inline-flex items-center rounded-[8px] border border-line bg-card px-3.5 py-1.5 text-[12.5px] font-medium text-muted shadow-[0_1px_2px_rgba(20,20,19,0.04)] transition hover:border-ink/25 hover:text-ink"
          >
            Upload a different PDF
          </button>
        </div>
      </div>
    );
  }

  return null;
}
