"use client";

import { useMemo, useState } from "react";
import {
  MEF_7004_ATS_SCENARIOS,
  generateForm7004MefXml,
} from "@/lib/mef7004Xml";

export function MefXmlInspector() {
  const [selectedId, setSelectedId] = useState(MEF_7004_ATS_SCENARIOS[0].id);
  const [activeFile, setActiveFile] = useState<"submission" | "manifest">(
    "submission"
  );
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const scenario =
    MEF_7004_ATS_SCENARIOS.find((s) => s.id === selectedId) ??
    MEF_7004_ATS_SCENARIOS[0];

  const pkg = useMemo(() => {
    return generateForm7004MefXml(scenario.input, {
      sequenceHint: scenario.id.toLowerCase().replace(/[^a-z0-9]/g, ""),
      timestampIso: "2027-03-10T15:00:00Z",
    });
  }, [scenario]);

  async function handleDownloadZip() {
    setDownloadError(null);
    setIsDownloading(true);
    try {
      const res = await fetch("/api/v1/7004/xml?format=zip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(scenario.input),
      });
      if (!res.ok) {
        setDownloadError("Could not package ATS ZIP archive.");
        return;
      }
      const blob = await res.blob();
      const subId = res.headers.get("X-IRS-Submission-Id") || scenario.id;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${subId}.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setDownloadError("Network error while packaging ATS ZIP.");
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <section
      aria-label="IRS MeF Form 7004 XML Generator & ATS Harness"
      className="overflow-hidden rounded-[14px] border border-line bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-accent" />
          <h3 className="text-[15px] font-semibold tracking-[-0.02em] text-ink">
            IRS MeF Form 7004 XML &amp; ATS Test Suite
          </h3>
        </div>
        <span className="font-mono text-[11.5px] text-accent">
          Pub. 4164 manifest.xml + submission.xml &middot; XSD validated
        </span>
      </div>

      <div className="space-y-4 p-5">
        {/* Scenario Picker */}
        <div className="flex flex-wrap gap-2">
          {MEF_7004_ATS_SCENARIOS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`rounded-full border px-3 py-1 font-mono text-[12px] transition ${
                item.id === selectedId
                  ? "border-ink bg-ink text-canvas"
                  : "border-line bg-canvas text-ink hover:border-ink/40"
              }`}
            >
              {item.id}
            </button>
          ))}
        </div>

        <div className="rounded-[10px] border border-line bg-canvas p-4">
          <p className="text-[14px] font-medium text-ink">{scenario.title}</p>
          <p className="mt-1 text-[13px] text-muted">{scenario.description}</p>
        </div>

        {pkg.ok && (
          <>
            {/* Validation Summary Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-line bg-canvas px-4 py-3 text-[12.5px]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 font-mono font-medium text-accent">
                  <span className="h-2 w-2 rounded-full bg-accent" />
                  {pkg.xsd_validation.valid
                    ? `XSD VALID (${pkg.xsd_validation.checks_passed} checks passed)`
                    : `${pkg.xsd_validation.errors.length} XSD errors`}
                </span>
                <span className="font-mono text-muted">
                  SubmissionId: <span className="text-ink">{pkg.submission_id}</span>
                </span>
              </div>

              <button
                type="button"
                onClick={() => void handleDownloadZip()}
                disabled={isDownloading}
                className="rounded-[8px] bg-ink px-3.5 py-1.5 font-mono text-[12px] font-medium text-canvas transition hover:bg-ink/90 disabled:opacity-60"
              >
                {isDownloading ? "Packaging ZIP..." : "Download ATS .zip"}
              </button>
            </div>

            {downloadError && (
              <p className="text-[12.5px] text-red-700">{downloadError}</p>
            )}

            {/* Sanitization Notes */}
            {pkg.sanitizations.length > 0 && (
              <div className="rounded-[10px] border border-line bg-canvas p-3.5 text-[12.5px]">
                <p className="font-mono text-[11.5px] font-medium text-ink">
                  Automatic IRS MeF SimpleType Sanitizations Applied
                </p>
                <ul className="mt-2 space-y-1 text-muted">
                  {pkg.sanitizations.map((note) => (
                    <li key={`${note.field}-${note.original}`}>
                      <code className="font-mono text-[11.5px] text-ink">
                        {note.original}
                      </code>{" "}
                      &rarr;{" "}
                      <code className="font-mono text-[11.5px] text-accent">
                        {note.sanitized}
                      </code>{" "}
                      <span className="text-[11.5px]">({note.reason})</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* XML File Switcher */}
            <div>
              <div className="flex items-center gap-2 border-b border-line pb-2 font-mono text-[12px]">
                <button
                  type="button"
                  onClick={() => setActiveFile("submission")}
                  className={`rounded-[7px] px-3 py-1 transition ${
                    activeFile === "submission"
                      ? "bg-ink text-canvas"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  xml/submission.xml
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFile("manifest")}
                  className={`rounded-[7px] px-3 py-1 transition ${
                    activeFile === "manifest"
                      ? "bg-ink text-canvas"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  manifest/manifest.xml
                </button>
              </div>

              <pre className="mt-3 overflow-x-auto rounded-[10px] border border-line bg-canvas p-4 font-mono text-[11.5px] leading-[1.55] text-ink">
                <code>
                  {activeFile === "submission"
                    ? pkg.submission_xml
                    : pkg.manifest_xml}
                </code>
              </pre>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
