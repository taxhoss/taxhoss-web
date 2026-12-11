"use client";

import { FormEvent, useState } from "react";
import { SITE_CONFIG } from "@/lib/config";

type WaitlistTrack = "filer" | "agent_builder";

const FILER_OPTIONS = [
  { value: "1065", label: "Partnership / Multi-Member LLC (Form 1065)" },
  { value: "1120-S", label: "S-Corporation (Form 1120-S)" },
  { value: "1120", label: "C-Corporation (Form 1120)" },
  { value: "pro", label: "CPA / Bookkeeper / Tax Pro" },
];

interface WaitlistFormProps {
  defaultTrack?: WaitlistTrack;
  sourcePrefix?: string;
}

export function WaitlistForm({
  defaultTrack = "filer",
  sourcePrefix = "landing",
}: WaitlistFormProps) {
  const [track, setTrack] = useState<WaitlistTrack>(defaultTrack);
  const [email, setEmail] = useState("");
  const [entityType, setEntityType] = useState("1065");
  const [platformNote, setPlatformNote] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus("submitting");
    setMessage("");

    const resolvedEntityType =
      track === "agent_builder" ? "ai_agent_builder" : entityType;
    const resolvedSource =
      track === "agent_builder"
        ? `${sourcePrefix}-agent-builder`
        : `${sourcePrefix}-filer`;

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          entityType: resolvedEntityType,
          source: resolvedSource,
          platformNote:
            track === "agent_builder" ? platformNote.trim() : undefined,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setStatus("error");
        setMessage(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setStatus("success");
      setMessage(
        data.message ??
          "You're on the early access waitlist. We'll email you once IRS MeF certification is live."
      );
      setEmail("");
      setPlatformNote("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again in a moment.");
    }
  }

  return (
    <div
      id="waitlist"
      className="rounded-[14px] border border-line bg-surface p-5 sm:p-6"
    >
      {/* Dual-Track Switcher */}
      <div
        role="tablist"
        aria-label="Waitlist track"
        className="flex flex-wrap gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={track === "filer"}
          onClick={() => {
            setTrack("filer");
            setStatus("idle");
            setMessage("");
          }}
          className={`rounded-full border px-3.5 py-1.5 text-[13px] transition ${
            track === "filer"
              ? "border-ink bg-ink font-medium text-white"
              : "border-line bg-canvas text-muted hover:border-ink/40 hover:text-ink"
          }`}
        >
          Filing for a business ({SITE_CONFIG.priceDisplay} flat)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={track === "agent_builder"}
          onClick={() => {
            setTrack("agent_builder");
            setStatus("idle");
            setMessage("");
          }}
          className={`rounded-full border px-3.5 py-1.5 text-[13px] transition ${
            track === "agent_builder"
              ? "border-ink bg-ink font-medium text-white"
              : "border-line bg-canvas text-muted hover:border-ink/40 hover:text-ink"
          }`}
        >
          Building an AI accounting / tax agent?
        </button>
      </div>

      <p className="mt-3.5 text-[14px] leading-[1.6] text-muted">
        {track === "agent_builder" ? (
          <>
            Get early access to{" "}
            <strong className="font-medium text-ink">
              self-serve prepaid API keys, Remote MCP, wholesale MeF pricing
            </strong>
            , and production webhooks once IRS MeF certification completes.
          </>
        ) : (
          <>
            Get one email when live IRS MeF e-filing opens ahead of the March 15
            deadline &mdash;{" "}
            <strong className="font-medium text-ink">
              {SITE_CONFIG.priceDisplay} flat
            </strong>
            , zero account required.
          </>
        )}
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <label htmlFor="waitlist-email" className="sr-only">
            Email address
          </label>
          <input
            id="waitlist-email"
            type="email"
            required
            autoComplete="email"
            placeholder={
              track === "agent_builder"
                ? "founder@your-agent.com"
                : "you@company.com"
            }
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={status === "submitting"}
            className="h-11 flex-1 rounded-[10px] border border-line bg-canvas px-3.5 text-[14px] text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={status === "submitting"}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-[10px] bg-ink px-5 text-[14px] font-medium text-white transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "submitting"
              ? "Joining..."
              : track === "agent_builder"
                ? "Request API Access"
                : "Join Early Access"}
          </button>
        </div>

        {track === "filer" ? (
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="waitlist-entity"
              className="text-[12.5px] text-muted"
            >
              Entity type:
            </label>
            <select
              id="waitlist-entity"
              value={entityType}
              onChange={(e) => setEntityType(e.target.value)}
              disabled={status === "submitting"}
              className="rounded-[8px] border border-line bg-canvas px-3 py-1.5 text-[12.5px] text-ink focus:border-ink focus:outline-none"
            >
              {FILER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div>
            <label
              htmlFor="waitlist-platform-note"
              className="block text-[12.5px] text-muted"
            >
              Platform or agent name (optional)
            </label>
            <input
              id="waitlist-platform-note"
              type="text"
              maxLength={36}
              placeholder="e.g., AI bookkeeper, CPA copilot, ~500 filings/yr"
              value={platformNote}
              onChange={(e) => setPlatformNote(e.target.value)}
              disabled={status === "submitting"}
              className="mt-1.5 h-10 w-full rounded-[10px] border border-line bg-canvas px-3.5 text-[13.5px] text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none disabled:opacity-60"
            />
          </div>
        )}
      </form>

      {status === "success" && (
        <p className="mt-3 rounded-[10px] border border-accent/25 bg-accent/10 px-3.5 py-2.5 text-[13.5px] text-accent">
          {message}
        </p>
      )}

      {status === "error" && (
        <p className="mt-3 rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13.5px] text-red-700">
          {message}
        </p>
      )}

      <p className="mt-3 text-[12px] text-muted">
        Pre-launch pending IRS MeF certification. No spam, never sold.
      </p>
    </div>
  );
}
