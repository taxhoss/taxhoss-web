"use client";

import { FormEvent, useState } from "react";

const ENTITY_OPTIONS = [
  { value: "1065", label: "Partnership / Multi-Member LLC (Form 1065)" },
  { value: "1120-S", label: "S-Corporation (Form 1120-S)" },
  { value: "1120", label: "C-Corporation (Form 1120)" },
  { value: "developer", label: "AI Agent / MCP Developer" },
  { value: "pro", label: "CPA / Bookkeeper / Tax Pro" },
];

interface WaitlistFormProps {
  variant?: "dark" | "light";
}

export function WaitlistForm({ variant = "dark" }: WaitlistFormProps) {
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
        data.message ??
          "You're on the early access waitlist. We'll email you once IRS MeF certification is live."
      );
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again in a moment.");
    }
  }

  const isDark = variant === "dark";

  return (
    <div id="waitlist" className="mx-auto w-full max-w-xl">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div
          className={`flex flex-col gap-2 rounded-2xl p-1.5 sm:flex-row sm:items-center sm:rounded-full ${
            isDark
              ? "border border-white/20 bg-white/[0.06] backdrop-blur-md"
              : "border border-stone60 bg-white shadow-sm"
          }`}
        >
          <label htmlFor="waitlist-email" className="sr-only">
            Work or personal email
          </label>
          <input
            id="waitlist-email"
            type="email"
            required
            autoComplete="email"
            placeholder="Enter your email for early access"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={status === "submitting"}
            className={`min-h-[44px] flex-1 bg-transparent px-4 text-sm focus:outline-none disabled:opacity-60 ${
              isDark
                ? "text-white placeholder:text-white/45"
                : "text-night placeholder:text-inkMuted"
            }`}
          />
          <button
            type="submit"
            disabled={status === "submitting"}
            className={`inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-full px-6 text-sm font-medium transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
              isDark
                ? "bg-white text-night hover:bg-volt"
                : "bg-night text-white hover:bg-midnight"
            }`}
          >
            {status === "submitting" ? "Joining..." : "Join Early Access"}
          </button>
        </div>

        <div className="flex flex-col items-center justify-center gap-2 sm:flex-row">
          <label
            htmlFor="waitlist-entity"
            className={`text-xs ${isDark ? "text-white/55" : "text-inkMuted"}`}
          >
            Primary filing type:
          </label>
          <select
            id="waitlist-entity"
            value={entityType}
            onChange={(e) => setEntityType(e.target.value)}
            disabled={status === "submitting"}
            className={`rounded-full px-3.5 py-1.5 text-xs transition focus:outline-none ${
              isDark
                ? "border border-white/15 bg-midnight text-white/85 focus:border-volt/60"
                : "border border-borderGrey bg-stone20 text-night focus:border-night"
            }`}
          >
            {ENTITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-night text-white">
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </form>

      {status === "success" && (
        <p
          className={`mt-3 rounded-xl px-4 py-2.5 text-center text-sm ${
            isDark
              ? "border border-volt/30 bg-volt/10 text-volt"
              : "border border-forest/20 bg-mint text-night"
          }`}
        >
          {message}
        </p>
      )}

      {status === "error" && (
        <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-center text-sm text-rose-300">
          {message}
        </p>
      )}

      <p
        className={`mt-2.5 text-center text-xs ${
          isDark ? "text-white/65" : "text-inkMuted"
        }`}
      >
        One launch notification ahead of the March 15 deadline. No spam. Never sold.
      </p>
    </div>
  );
}
