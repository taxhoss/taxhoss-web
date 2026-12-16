"use client";

import { useState } from "react";
import { Form7004IngestFlow } from "@/components/Form7004IngestFlow";
import { Form4868IngestFlow } from "@/components/Form4868IngestFlow";
import { SITE_CONFIG } from "@/lib/config";
import { FORM_4868_PRICE_DISPLAY } from "@/lib/form4868";

type ActiveForm = "7004" | "4868";

export function HomeFilingMachine() {
  const [activeForm, setActiveForm] = useState<ActiveForm>("7004");

  return (
    <section
      id="file-now"
      className="scroll-mt-10 border-t border-line bg-surface/40 px-6 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[820px]">
        <div className="mb-8 flex flex-col items-center text-center">
          <div
            role="tablist"
            aria-label="Select IRS extension form"
            className="inline-flex rounded-full border border-line bg-card p-1 text-[13.5px] font-medium shadow-[0_1px_2px_rgba(20,20,19,0.04)]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeForm === "7004"}
              onClick={() => setActiveForm("7004")}
              className={`rounded-full px-5 py-1.5 transition ${
                activeForm === "7004"
                  ? "bg-accent text-card shadow-2xs"
                  : "text-muted hover:text-ink"
              }`}
            >
              Form 7004 ({SITE_CONFIG.priceDisplay})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeForm === "4868"}
              onClick={() => setActiveForm("4868")}
              className={`rounded-full px-5 py-1.5 transition ${
                activeForm === "4868"
                  ? "bg-accent text-card shadow-2xs"
                  : "text-muted hover:text-ink"
              }`}
            >
              Form 4868 ({FORM_4868_PRICE_DISPLAY})
            </button>
          </div>

          <h2 className="mt-5 font-serif text-[clamp(28px,4vw,40px)] font-medium leading-[1.12] tracking-[-0.025em] text-ink">
            {activeForm === "7004"
              ? `IRS Form 7004 — ${SITE_CONFIG.priceDisplay} Flat`
              : `IRS Form 4868 — ${FORM_4868_PRICE_DISPLAY} Flat`}
          </h2>
          <p className="mt-2 max-w-[580px] text-[15px] leading-[1.6] text-muted">
            {activeForm === "7004"
              ? "S-Corps, C-Corps, Partnerships & Multi-Member LLCs. Upload a completed PDF or JSON without re-typing, or self-prep below."
              : "Individuals, Schedule C Sole Proprietors & Single-Member LLCs. Upload your PDF or JSON without pasting your SSN into AI chat."}
          </p>
        </div>

        {activeForm === "7004" ? <Form7004IngestFlow /> : <Form4868IngestFlow />}
      </div>
    </section>
  );
}
