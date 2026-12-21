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
              className="th-amber-glow inline-flex transform items-center gap-2.5 rounded-full bg-amber-500 px-12 py-5 text-lg font-extrabold text-slate-950 transition hover:scale-[1.02] hover:bg-amber-400 sm:text-xl"
            >
              <span>File Now</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="th-arrow-nudge h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M8 3V13M4.5 9.5L8 13L11.5 9.5" />
              </svg>
            </a>
          </div>
        </div>

        {/* Bespoke Animated 3-Icon Trust Strip */}
        <div className="mx-auto mt-14 w-full max-w-4xl border-t border-slate-800/80 pt-8">
          <div className="grid grid-cols-1 gap-8 text-center sm:grid-cols-3">
            {/* 1. Self-drawing IRS MeF Verification Check */}
            <div className="flex flex-col items-center">
              <svg
                aria-hidden="true"
                className="mb-3 h-12 w-12"
                viewBox="0 0 48 48"
                fill="none"
              >
                <rect
                  x="11"
                  y="7"
                  width="26"
                  height="34"
                  rx="4"
                  fill="#0F172A"
                  stroke="#334155"
                  strokeWidth="1.8"
                />
                <line
                  x1="17"
                  y1="15"
                  x2="31"
                  y2="15"
                  stroke="#475569"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <line
                  x1="17"
                  y1="20"
                  x2="26"
                  y2="20"
                  stroke="#475569"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <circle
                  cx="24"
                  cy="31"
                  r="7"
                  fill="#F59E0B"
                  fillOpacity="0.15"
                  stroke="#F59E0B"
                  strokeWidth="1.6"
                />
                <path
                  d="M20.5 31.2 L23 33.7 L27.8 28.6"
                  stroke="#FBBF24"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="th-mef-check-draw"
                />
              </svg>
              <div className="text-sm font-bold text-white">
                IRS MeF ATS Approval
              </div>
              <span className="mt-2 inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
                Pending Certification
              </span>
            </div>

            {/* 2. Draining Amber Sand Hourglass */}
            <div className="flex flex-col items-center">
              <svg
                aria-hidden="true"
                className="mb-3 h-12 w-12"
                viewBox="0 0 48 48"
                fill="none"
              >
                <g className="th-hg-body">
                  <line
                    x1="13"
                    y1="8.5"
                    x2="35"
                    y2="8.5"
                    stroke="#94A3B8"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="13"
                    y1="39.5"
                    x2="35"
                    y2="39.5"
                    stroke="#94A3B8"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M16 9.5v4.5c0 4.5 5 7.5 8 10 3-2.5 8-5.5 8-10V9.5"
                    fill="#0F172A"
                    stroke="#CBD5E1"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M16 38.5V34c0-4.5 5-7.5 8-10 3 2.5 8 5.5 8 10v4.5"
                    fill="#0F172A"
                    stroke="#CBD5E1"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <polygon
                    points="18.2,13.5 29.8,13.5 24,22.2"
                    fill="#F59E0B"
                    className="th-hg-top"
                  />
                  <line
                    x1="24"
                    y1="24"
                    x2="24"
                    y2="36.5"
                    stroke="#FBBF24"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    className="th-hg-stream"
                  />
                  <path
                    d="M18 37.2 Q24 29.2 30 37.2 Z"
                    fill="#F59E0B"
                    className="th-hg-bot"
                  />
                </g>
              </svg>
              <div className="text-sm font-bold text-white">
                File in Under One Minute
              </div>
              <span className="mt-2 text-xs text-slate-400">
                No account or password required
              </span>
            </div>

            {/* 3. Sealed Amber Tax Envelope */}
            <div className="flex flex-col items-center">
              <svg
                aria-hidden="true"
                className="mb-3 h-12 w-12"
                viewBox="0 0 48 48"
                fill="none"
              >
                <rect
                  x="8"
                  y="15"
                  width="32"
                  height="22"
                  rx="3"
                  fill="#0F172A"
                  stroke="#CBD5E1"
                  strokeWidth="1.7"
                />
                <path
                  d="M8.5 16.5 L24 27 L39.5 16.5"
                  stroke="#94A3B8"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <g className="th-seal-pop">
                  <circle
                    cx="24"
                    cy="27"
                    r="6.5"
                    fill="#F59E0B"
                    stroke="#0B1120"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M21.2 27.1 L23.1 29 L27 25"
                    stroke="#0B1120"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              </svg>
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

      {/* SCREEN 2 (BELOW THE FOLD): NO ACCOUNTS / FLAT PRICE TABLE */}
      <section
        id="page-2"
        className="flex flex-col justify-center border-b border-slate-200 bg-white px-4 py-20 text-slate-900 sm:px-6 sm:py-24"
      >
        <div className="mx-auto max-w-3xl text-center">
          {/* Stacked Headline */}
          <h2 className="text-3xl font-extrabold leading-[1.15] tracking-tight text-[#0B1120] sm:text-5xl">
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
                <p className="font-serif text-base italic leading-relaxed text-slate-100 sm:text-lg">
                  &ldquo;Your AI Assistant can help draft a tax form in
                  seconds&mdash;it just can&rsquo;t file it. TaxHoss is built to
                  validate and transmit it to the IRS.&rdquo;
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
