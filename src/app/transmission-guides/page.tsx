import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getGuidesBySection, getNavSection } from "@/lib/config";

const section = getNavSection("transmission-guides");

export const metadata: Metadata = {
  title: "Transmission Guides — IRS MeF Deadlines & Name Control Rules",
  description: section.description,
  alternates: {
    canonical: "/transmission-guides",
  },
};

export default function TransmissionGuidesPage() {
  const guides = getGuidesBySection("transmission-guides");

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
            Guides &amp; tools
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
