"use client";

import { FormEvent, useState } from "react";

const ENTITY_OPTIONS = [
  { value: "1065", label: "Partnership / Multi-Member LLC (Form 1065)" },
  { value: "1120-S", label: "S-Corporation (Form 1120-S)" },
  { value: "1120", label: "C-Corporation (Form 1120)" },
  { value: "developer", label: "AI Agent / MCP Developer" },
  { value: "pro", label: "CPA / Bookkeeper / Tax Pro" },
];

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [entityType, setEntityType] = useState("1065");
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
          source: "landing-hero",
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
        data.message ?? "You're on the early access waitlist. We'll email you once IRS MeF certification is live."
      );
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again in a moment.");
    }
  }

  return (
    <div className="w-full max-w-xl">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-2xl shadow-emerald-950/20 backdrop-blur"
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor="waitlist-email" className="sr-only">
            Work or personal email
          </label>
          <input
            id="waitlist-email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={status === "submitting"}
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={status === "submitting"}
            className="inline-flex items-center justify-center rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "submitting" ? "Joining..." : "Join Early Access"}
          </button>
        </div>

        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
          <label htmlFor="waitlist-entity" className="text-xs text-slate-400">
            Primary filing type:
          </label>
          <select
            id="waitlist-entity"
            value={entityType}
            onChange={(e) => setEntityType(e.target.value)}
            disabled={status === "submitting"}
            className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            {ENTITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </form>

      {status === "success" && (
        <p className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300">
          {message}
        </p>
      )}

      {status === "error" && (
        <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">
          {message}
        </p>
      )}

      <p className="mt-2.5 text-xs text-slate-500">
        One launch notification ahead of the March 15 deadline. No spam. Never sold.
      </p>
    </div>
  );
}
