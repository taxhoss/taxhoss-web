"use client";

export type PdfScanPhase = "idle" | "scanning" | "complete";

interface PdfUploadScannerStageProps {
  formLabel: "Form 7004" | "Form 4868";
  phase: PdfScanPhase;
  scanStep?: 0 | 1 | 2;
  fileName: string | null;
  extractedCount: number;
  entityLabel?: string | null;
  detailLabel?: string | null;
  onReplaceClick?: () => void;
}

export function PdfUploadScannerStage({
  formLabel,
  phase,
  fileName,
  extractedCount,
  entityLabel,
  detailLabel,
  onReplaceClick,
}: PdfUploadScannerStageProps) {
  if (phase === "scanning") {
    return (
      <div className="flex flex-col items-center py-6">
        <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-accent">
          Processing IRS {formLabel}
        </p>
        <p className="mt-1.5 font-serif text-[18px] font-medium text-ink">
          Extracting form fields&hellip;
        </p>
        {fileName && (
          <p className="mt-1 max-w-[280px] truncate font-mono text-[11.5px] text-muted">
            {fileName}
          </p>
        )}

        {/* Clean, Formal Loading Bar */}
        <div className="mt-5 h-[4px] w-full max-w-[300px] overflow-hidden rounded-full bg-line">
          <div className="th-pdf-progress h-full w-full rounded-full bg-accent" />
        </div>
      </div>
    );
  }

  if (phase === "complete") {
    return (
      <div className="flex flex-col items-center py-1">
        {/* Formal Double-Ring Embossed Verification Seal */}
        <div className="relative flex h-14 w-14 items-center justify-center">
          <span
            aria-hidden="true"
            className="th-pdf-ring-burst absolute inset-0 rounded-full border-[1.5px] border-accent"
          />
          <span
            aria-hidden="true"
            className="th-pdf-ring-burst absolute inset-0 rounded-full border border-[#D4A13E]/70"
            style={{ animationDelay: "180ms" }}
          />
          <div className="th-pdf-stamp-pop relative flex h-12 w-12 items-center justify-center rounded-full bg-accent text-card ring-4 ring-accent/15 shadow-[0_6px_18px_-4px_rgba(31,107,78,0.45)]">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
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

        {/* Formal Monospace Verification Stamp & Serif Headline */}
        <p className="th-arrive-up mt-3.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-accent">
          {extractedCount > 0
            ? `Document Verified · ${extractedCount} Fields Extracted`
            : `${formLabel} Document Verified`}
        </p>

        <p
          className="th-arrive-up mt-1 font-serif text-[21px] font-medium leading-snug tracking-[-0.015em] text-ink"
          style={{ animationDelay: "60ms" }}
        >
          {entityLabel || `IRS ${formLabel} Ready for Review`}
        </p>

        {(detailLabel || fileName) && (
          <div
            className="th-arrive-up mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-line/80 pt-2.5 text-[12px] text-muted"
            style={{ animationDelay: "110ms" }}
          >
            {detailLabel && (
              <span className="font-mono font-medium text-ink/85">
                {detailLabel}
              </span>
            )}
            {detailLabel && fileName && (
              <span aria-hidden="true" className="text-line">
                &middot;
              </span>
            )}
            {fileName && <span className="font-mono">{fileName}</span>}
          </div>
        )}

        <div
          className="th-arrive-up mt-3.5"
          style={{ animationDelay: "160ms" }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onReplaceClick?.();
            }}
            className="text-[12px] font-medium text-muted underline decoration-line underline-offset-4 transition hover:text-ink hover:decoration-ink"
          >
            Replace PDF document
          </button>
        </div>
      </div>
    );
  }

  return null;
}
