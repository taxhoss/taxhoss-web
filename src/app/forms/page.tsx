import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import {
  SUPPORTED_FORMS,
  getGuidesBySection,
  getNavSection,
} from "@/lib/config";

const section = getNavSection("forms");

export const metadata: Metadata = {
  title: "Forms — Supported IRS Forms & Extension Rules",
  description: section.description,
  alternates: {
    canonical: "/forms",
  },
};

export default function FormsPage() {
  const guides = getGuidesBySection("forms");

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
        </header>

        <section className="mt-12">
          <h2 className="text-[13px] font-medium text-muted">
            Supported forms (V1 — Form 7004, federal $0 balance due)
          </h2>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-[14.5px]">
              <thead>
                <tr className="border-b border-line text-left text-[12.5px] text-muted">
                  <th className="py-3 pr-4 font-normal">Return</th>
                  <th className="py-3 pr-4 font-normal">Entity</th>
                  <th className="py-3 pr-4 font-normal">7004 Code</th>
                  <th className="py-3 text-right font-normal">Extension</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {SUPPORTED_FORMS.map((form) => (
                  <tr key={form.formNumber}>
                    <td className="py-3.5 pr-4 font-medium text-ink">
                      {form.formNumber}
                    </td>
                    <td className="py-3.5 pr-4 text-muted">
                      {form.entityType}
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-[13.5px] text-accent">
                      {form.irsFormCode}
                    </td>
                    <td className="py-3.5 text-right text-muted">
                      {form.standardDeadline} &rarr; {form.extendedDeadline}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-[13.5px] text-muted">
            Planned next: <span className="text-ink">Form 4868</span>{" "}
            (Individual / Single-Member LLC Schedule C extensions).
          </p>
        </section>

        <section className="mt-16">
          <h2 className="text-[13px] font-medium text-muted">
            Form reference articles
          </h2>

          <ul className="mt-4 divide-y divide-line border-t border-line">
            {guides.map((guide) => (
              <li key={guide.href}>
                <Link href={guide.href} className="group block py-5 transition">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[16px] font-medium text-ink group-hover:text-accent">
                      {guide.title}
                    </span>
                    <span className="shrink-0 font-mono text-[12.5px] text-muted group-hover:text-ink">
                      &rarr;
                    </span>
                  </div>
                  <p className="mt-1.5 text-[14.5px] leading-[1.6] text-muted">
                    {guide.description}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
