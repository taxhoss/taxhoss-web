"use client";

import { useEffect, useState } from "react";

const STATIC_WORDS = ["Tax", "Transmission", "Hub", "for"];

const AUDIENCE_PHRASES = [
  { text: "AI Agents", dwellMs: 2400, highlight: false },
  { text: "Humans", dwellMs: 2400, highlight: false },
  { text: "Humans and AI Agents", dwellMs: 4200, highlight: true },
] as const;

export function HeroRotatingHeadline() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReducedMotion(media.matches);
      if (media.matches) {
        setActiveIndex(2);
      }
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const currentDwell = AUDIENCE_PHRASES[activeIndex].dwellMs;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % AUDIENCE_PHRASES.length);
    }, currentDwell);

    return () => window.clearTimeout(timer);
  }, [activeIndex, reducedMotion]);

  return (
    <h1 className="font-serif text-center text-[clamp(24px,6.6vw,60px)] font-medium leading-[1.15] tracking-[-0.025em] text-ink sm:text-[clamp(30px,5.2vw,60px)] sm:leading-[1.1]">
      <span className="sr-only">
        Tax Transmission Hub for Humans and AI Agents
      </span>

      <span aria-hidden="true" className="block">
        {STATIC_WORDS.map((word, idx) => (
          <span key={word}>
            <span
              className="th-hero-word inline-block"
              style={{ animationDelay: `${140 + idx * 80}ms` }}
            >
              <span
                className="th-hero-word-ink inline-block"
                style={{ animationDelay: `${900 + idx * 110}ms` }}
              >
                {word}
              </span>
            </span>
            {idx < STATIC_WORDS.length - 1 ? " " : null}
          </span>
        ))}
      </span>

      {/* Fixed-footprint grid stack prevents any box width/height jump while switching */}
      <span
        aria-hidden="true"
        className="th-hero-word relative mt-1 inline-grid w-full grid-cols-1 grid-rows-1 place-items-center overflow-hidden py-[0.06em] sm:w-auto"
        style={{ animationDelay: "460ms" }}
      >
        {/* Invisible sizer locked to widest phrase */}
        <span className="invisible select-none [grid-area:1/1]">
          Humans and AI Agents
        </span>

        {AUDIENCE_PHRASES.map((phrase, idx) => {
          const isActive = idx === activeIndex;
          const isPrevious =
            idx ===
            (activeIndex - 1 + AUDIENCE_PHRASES.length) %
              AUDIENCE_PHRASES.length;

          let stateClass = "translate-y-[45%] opacity-0 blur-[4px]";
          if (isActive) {
            stateClass = "translate-y-0 opacity-100 blur-0";
          } else if (isPrevious) {
            stateClass = "-translate-y-[45%] opacity-0 blur-[4px]";
          }

          const transitionClass =
            isActive || isPrevious
              ? "transition-[transform,opacity,filter] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
              : "transition-none";

          return (
            <span
              key={phrase.text}
              className={`[grid-area:1/1] ${transitionClass} ${stateClass} ${
                phrase.highlight ? "text-accent" : "text-ink"
              }`}
            >
              {phrase.text}
            </span>
          );
        })}
      </span>
    </h1>
  );
}
