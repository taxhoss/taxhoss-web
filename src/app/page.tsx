import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import {
  MidnightHossMachine,
  MidnightPriceTable,
} from "@/components/MidnightHossMachine";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#0B1120] text-slate-900 antialiased">
      <SiteHeader theme="dark" />

      {/* SCREEN 1: FULL-VIEWPORT MIDNIGHT + AMBER HERO */}
      <section
        id="top"
        className="th-midnight-hero-bg flex min-h-[calc(100svh-4rem)] flex-col justify-center bg-[#0B1120] px-4 py-10 text-white sm:px-6"
      >
        {/* Top Hero Block */}
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-6xl">
            File your business
            <br />
            <span className="whitespace-nowrap text-amber-400">
              tax extension
            </span>{" "}
            for $9.
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Upload a completed PDF, paste JSON, or self-prep online.
          </p>

          <div className="mt-9 flex items-center justify-center">
            <a
              href="#hoss-machine"
              className="th-amber-glow transform rounded-full bg-amber-500 px-12 py-5 text-lg font-extrabold text-slate-950 transition hover:scale-[1.02] hover:bg-amber-400 sm:text-xl"
            >
              File Now &rarr;
            </a>
          </div>
        </div>

        {/* On-Theme Animated 3-Icon Trust Strip */}
        <div className="mx-auto mt-14 w-full max-w-4xl border-t border-slate-800/80 pt-8">
          <div className="grid grid-cols-1 gap-8 text-center sm:grid-cols-3">
            {/* 1. IRS MeF ATS Approval */}
            <div className="flex flex-col items-center">
              <div className="th-anim-pulse-ring mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-amber-500/35 bg-amber-500/10 text-amber-400">
                <svg
                  aria-hidden="true"
                  className="h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </div>
              <div className="text-sm font-bold text-white">
                IRS MeF ATS Approval
              </div>
              <span className="mt-2 inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
                Pending Certification
              </span>
            </div>

            {/* 2. File in Under One Minute */}
            <div className="flex flex-col items-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-amber-500/35 bg-amber-500/10 text-amber-400">
                <svg
                  aria-hidden="true"
                  className="th-anim-hourglass h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 22h14" />
                  <path d="M5 2h14" />
                  <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
                  <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
                </svg>
              </div>
              <div className="text-sm font-bold text-white">
                File in Under One Minute
              </div>
              <span className="mt-2 text-xs text-slate-400">
                No account or password required
              </span>
            </div>

            {/* 3. IRS-Grade Data Security */}
            <div className="flex flex-col items-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-amber-500/35 bg-amber-500/10 text-amber-400">
                <svg
                  aria-hidden="true"
                  className="th-anim-float h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <div className="text-sm font-bold text-white">
                IRS-Grade Data Security
              </div>
              <Link
                href="/mef-security-and-privacy"
                className="mt-2 inline-flex items-center rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-amber-300 transition hover:bg-slate-800"
              >
                Data Security Policy &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SCREEN 2 (BELOW THE FOLD): QUOTE + CPA FOUNDER + NO ACCOUNTS / FLAT PRICE TABLE */}
      <section
        id="page-2"
        className="flex min-h-[calc(100svh-4rem)] flex-col justify-center border-b border-slate-200 bg-white px-4 py-20 text-slate-900 sm:px-6"
      >
        <div className="mx-auto max-w-3xl text-center">
          {/* Editorial Quote */}
          <blockquote className="mx-auto max-w-2xl font-serif text-xl italic leading-relaxed text-slate-800 sm:text-2xl">
            &ldquo;Your AI Assistant can help draft a tax form in seconds&mdash;it
            just can&rsquo;t file it.
            <br className="hidden sm:inline" />
            TaxHoss is built to validate and transmit it to the IRS.&rdquo;
          </blockquote>

          {/* CPA Founder Pill */}
          <Link
            href="/about"
            className="mt-6 inline-flex items-center gap-3 rounded-full border border-slate-800 bg-[#0B1120] px-4 py-2 shadow-sm transition hover:bg-slate-900"
          >
            <Image
              src="/images/james-speroni.jpg"
              alt={SITE_CONFIG.reviewer.displayTitle}
              width={36}
              height={36}
              className="h-9 w-9 rounded-full border-2 border-amber-400 object-cover object-top"
            />
            <span className="text-sm font-semibold text-white">
              {SITE_CONFIG.reviewer.displayTitle}
            </span>
            <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
              Founder
            </span>
          </Link>

          {/* Stacked Headline */}
          <h2 className="mt-14 text-3xl font-extrabold leading-[1.15] tracking-tight text-[#0B1120] sm:text-5xl">
            No Accounts Required.
            <br />
            No Upselling.
            <br />
            <span className="text-amber-500">No Nonsense.</span>
          </h2>

          {/* Clean 2-Row Flat Price Table */}
          <MidnightPriceTable />

          <p className="mt-4 text-xs text-slate-500">
            Pre-launch preview pending IRS MeF ATS certification (IRS Pub.
            3112). Free live validation &amp; sandbox active today; $0 charged
            until Production approval.
          </p>
        </div>
      </section>

      {/* SCREEN 3 (BELOW PAGE 2): INTERACTIVE HOSS MACHINE WORKSPACE */}
      <main
        id="hoss-machine"
        className="relative z-10 flex-1 scroll-mt-16 bg-slate-50 pb-24"
      >
        <div className="mx-auto max-w-4xl px-4 pt-16 sm:px-6 sm:pt-20">
          <MidnightHossMachine />

          {/* PRICING COMPARISON */}
          <section id="pricing" className="mt-20 scroll-mt-20">
            <div className="mb-7 text-center">
              <h3 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Same IRS acceptance. Fraction of the cost.
              </h3>
              <p className="mt-1.5 text-sm text-slate-500">
                Published 2027 standalone federal Form 7004 e-file pricing
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
              <div className="rounded-2xl border-2 border-amber-500 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">TaxHoss</span>
                  <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-bold text-slate-950">
                    BEST VALUE
                  </span>
                </div>
                <div className="mt-2 text-3xl font-extrabold text-slate-900">
                  $9 <span className="text-xs font-normal text-slate-500">flat</span>
                </div>
                <ul className="mt-4 space-y-1.5 text-xs text-slate-700">
                  <li>&#10003; No account required</li>
                  <li>
                    &#10003; Upload completed PDF, paste JSON, or self-prep
                  </li>
                  <li>&#10003; Instant IRS Name Control check</li>
                </ul>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <span className="font-bold text-slate-900">Budget Portals</span>
                <div className="mt-2 text-3xl font-extrabold text-slate-900">
                  $9.95&ndash;$9.99
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  GrantExtension, EZExtension
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <li>&bull; Account signup required</li>
                  <li>&bull; Manual web form entry</li>
                  <li>&bull; No PDF upload or JSON handoff</li>
                </ul>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <span className="font-bold text-slate-900">Major Portals</span>
                <div className="mt-2 text-3xl font-extrabold text-slate-900">
                  $19.95&ndash;$34.95
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  TaxBandits, ExpressExtension, FileLater
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <li>&bull; Account signup + checkout upsells</li>
                  <li>&bull; Multi-step manual wizard</li>
                  <li>&bull; 2x&ndash;4x higher per-form cost</li>
                </ul>
              </div>
            </div>
          </section>

          {/* CPA FOUNDER TRUST BAR */}
          <section
            id="founder"
            className="mt-14 scroll-mt-20 rounded-2xl bg-[#0B1120] p-6 text-white sm:p-8"
          >
            <Link
              href="/about"
              className="group flex flex-col items-start gap-5 sm:flex-row sm:items-center"
            >
              <Image
                src="/images/james-speroni.jpg"
                alt={SITE_CONFIG.reviewer.displayTitle}
                width={56}
                height={56}
                className="h-14 w-14 shrink-0 rounded-full border-2 border-amber-400 object-cover object-top"
              />
              <div>
                <p className="text-sm font-medium leading-relaxed text-slate-100 sm:text-base">
                  &ldquo;I built TaxHoss so you don&rsquo;t have to pay
                  $20&ndash;$35 or create an account just to transmit a 1-page
                  IRS extension.&rdquo;
                </p>
                <p className="mt-1.5 text-xs font-semibold text-amber-400 group-hover:underline">
                  {SITE_CONFIG.reviewer.displayTitle} &bull; Founder (
                  {SITE_CONFIG.reviewer.jurisdiction} CPA #
                  {SITE_CONFIG.reviewer.licenseNumber}) &bull; Self-Directed IRS
                  e-File Utility (IRC &sect;7701(a)(36))
                </p>
              </div>
            </Link>
          </section>
        </div>
      </main>

      <div className="bg-white">
        <SiteFooter />
      </div>
    </div>
  );
}
