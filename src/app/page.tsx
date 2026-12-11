import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HeroTransmissionBox } from "@/components/HeroTransmissionBox";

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

        <div className="relative z-10 flex w-full max-w-[880px] flex-col items-center">
          <HeroTransmissionBox>
            <h1 className="max-w-[760px] text-center text-balance text-[clamp(34px,5.8vw,64px)] font-semibold leading-[1.06] tracking-[-0.045em] text-ink">
              {HERO_WORDS.map((word, index) => (
                <span key={`${word}-${index}`}>
                  <span
                    className="th-hero-word inline-block"
                    style={{ animationDelay: `${160 + index * 85}ms` }}
                  >
                    <span
                      className="th-hero-word-ink inline-block py-[0.06em]"
                      style={{ animationDelay: `${900 + index * 110}ms` }}
                    >
                      {word}
                    </span>
                  </span>
                  {index < HERO_WORDS.length - 1 ? " " : null}
                </span>
              ))}
            </h1>
          </HeroTransmissionBox>
        </div>
      </main>

      <SiteFooter minimal animateEntrance />
    </div>
  );
}
