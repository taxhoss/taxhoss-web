import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

const HERO_WORDS = ["Tax", "Transmission", "Hub", "for", "AI", "Agents"];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader animateEntrance />

      <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6">
        <div
          aria-hidden="true"
          className="th-hero-backdrop pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="th-hero-aura pointer-events-none absolute inset-0"
        />

        <div className="relative z-10 flex flex-col items-center">
          <div
            aria-hidden="true"
            className="mb-8 flex w-[180px] items-center justify-center sm:w-[220px]"
          >
            <div className="th-signal-track relative flex h-[1px] w-full items-center justify-center overflow-visible bg-line">
              <div className="absolute inset-0 overflow-hidden">
                <span className="th-signal-packet absolute left-1/2 top-0 -ml-5 block h-[1px] w-10" />
              </div>
              <span className="th-hub-ring-initial absolute h-2 w-2 rounded-full border border-accent/60" />
              <span className="th-hub-ring absolute h-2 w-2 rounded-full border border-accent/60" />
              <span className="th-hub-node relative h-1.5 w-1.5 rounded-full bg-accent" />
            </div>
          </div>

          <h1 className="max-w-[780px] text-center text-balance text-[clamp(36px,6vw,64px)] font-semibold leading-[1.06] tracking-[-0.045em] text-ink">
            {HERO_WORDS.map((word, index) => (
              <span key={`${word}-${index}`}>
                <span
                  className="th-hero-word inline-block"
                  style={{ animationDelay: `${160 + index * 85}ms` }}
                >
                  <span
                    className="th-hero-word-ink inline-block py-[0.06em]"
                    style={{ animationDelay: `${940 + index * 110}ms` }}
                  >
                    {word}
                  </span>
                </span>
                {index < HERO_WORDS.length - 1 ? " " : null}
              </span>
            ))}
          </h1>
        </div>
      </main>

      <SiteFooter minimal animateEntrance />
    </div>
  );
}
