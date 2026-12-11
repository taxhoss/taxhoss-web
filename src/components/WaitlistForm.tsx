"use client";

import { FormEvent, useState } from "react";

const ENTITY_OPTIONS = [
  { value: "developer", label: "AI agent / MCP developer" },
  { value: "1065", label: "Partnership / Multi-Member LLC (Form 1065)" },
  { value: "1120-S", label: "S-Corporation (Form 1120-S)" },
  { value: "1120", label: "C-Corporation (Form 1120)" },
  { value: "pro", label: "CPA / Bookkeeper / Tax Pro" },
];

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [entityType, setEntityType] = useState("developer");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus("submitting");
    setMessage("");

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          entityType,
          source: "landing-cta",
        }),
      });

      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };

      if (!res.ok || !data.ok) {
        setStatus("error");
        setMessage(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setStatus("success");
      setMessage(
        data.message ??
          "You're on the early access list. We'll email you once IRS MeF certification is live."
      );
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again in a moment.");
    }
  }

  const submitting = status === "submitting";

  return (
    <div id="waitlist" className="mx-auto w-full max-w-[520px] scroll-mt-28">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 rounded-2xl border border-line bg-canvas p-1.5 sm:flex-row sm:items-center sm:rounded-full">
          <label htmlFor="waitlist-email" className="sr-only">
            Email address
          </label>
          <input
            id="waitlist-email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={submitting}
            className="min-h-11 flex-1 bg-transparent px-4 text-[15px] text-ink placeholder:text-muted/60 focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-ink px-6 text-[14px] font-medium text-canvas transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Joining..." : "Get early access"}
          </button>
        </div>

        <div className="flex flex-col items-center justify-center gap-2 sm:flex-row">
          <label htmlFor="waitlist-entity" className="text-[13px] text-muted">
            I&apos;m a
          </label>
          <select
            id="waitlist-entity"
            value={entityType}
            onChange={(e) => setEntityType(e.target.value)}
            disabled={submitting}
            className="rounded-full border border-line bg-canvas px-3.5 py-1.5 text-[13px] text-ink transition-colors focus:border-muted focus:outline-none"
          >
            {ENTITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </form>

      <p aria-live="polite" className="mt-4 min-h-5 text-center text-[13px]">
        {status === "success" && <span className="text-accent">{message}</span>}
        {status === "error" && <span className="text-ink">{message}</span>}
      </p>
    </div>
  );
}
