import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SUPPORTED_FORMS, getNavSection } from "@/lib/config";

const section = getNavSection("forms");

export const metadata: Metadata = {
  title: "Forms — Form 1065, Form 1120-S & Form 1120",
  description: section.description,
  alternates: {
    canonical: "/forms",
  },
};

function toFormAnchor(formNumber: string): string {
  return formNumber.toLowerCase().replace(/\s+/g, "-");
}

export default function FormsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[720px] flex-1 px-6 pt-14 sm:pt-20">
        <header className="border-b border-line pb-8">
          <h1 className="text-[clamp(32px,4.5vw,44px)] font-semibold leading-[1.08] tracking-[-0.035em] text-ink">
            {section.label}
          </h1>
          <p className="mt-3 text-[16px] leading-[1.6] text-muted">
            {section.description}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href="/7004"
              className="inline-flex items-center gap-2 rounded-[10px] bg-ink px-4 py-2.5 text-[14px] font-medium text-canvas transition hover:bg-ink/90"
            >
              <span>Upload Form 7004 ($9)</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
            <Link
              href="/4868"
              className="inline-flex items-center gap-2 rounded-[10px] border border-line bg-canvas px-4 py-2.5 text-[14px] font-medium text-ink transition hover:border-ink/30 hover:bg-surface"
            >
              <span>Upload Form 4868 ($5)</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </header>

        <section className="mt-12">
          <h2 className="text-[13px] font-medium text-muted">
            Supported V1 forms (Form 7004 federal $0 balance due)
          </h2>

          <ul className="mt-4 divide-y divide-line border-t border-line">
            {SUPPORTED_FORMS.map((form) => {
              const anchorId = toFormAnchor(form.formNumber);

              return (
                <li
                  key={form.formNumber}
                  id={anchorId}
                  className="scroll-mt-24 rounded-[10px] px-3 py-5 transition-colors duration-300 target:bg-surface"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="text-[17px] font-medium text-ink">
                      {form.formNumber}
                    </h3>
                    <span className="font-mono text-[13px] text-accent">
                      Form 7004 Code {form.irsFormCode}
                    </span>
                  </div>
                  <p className="mt-1 text-[14.5px] text-muted">
                    {form.entityType}
                  </p>
                  <p className="mt-2 font-mono text-[12.5px] text-muted">
                    Calendar-year extension: {form.standardDeadline} &rarr;{" "}
                    {form.extendedDeadline} ({form.extensionMonths} months)
                  </p>
                </li>
              );
            })}
          </ul>

          <p className="mt-6 text-[13.5px] text-muted">
            Planned next: <span className="text-ink">Form 4868</span>{" "}
            (Individual / Single-Member LLC Schedule C extensions). Looking for
            return codes, deadlines, or LLC extension comparisons? See{" "}
            <Link
              href="/articles"
              className="text-ink underline decoration-line underline-offset-4 transition hover:decoration-ink"
            >
              Articles
            </Link>
            .
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
