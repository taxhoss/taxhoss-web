"use client";

import { useEffect, useState } from "react";

interface HeadlineSlide {
  id: string;
  prefix: string;
  highlight: string;
  line2Prefix: string;
  line2Emphasis?: string;
  dwellMs: number;
}

const HEADLINE_SLIDES: readonly HeadlineSlide[] = [
  {
    id: "business-extension",
    prefix: "File Your Business ",
    highlight: "Tax Extension",
    line2Prefix: "with TaxHoss",
    dwellMs: 3400,
  },
  {
    id: "form-7004",
    prefix: "File Your ",
    highlight: "Form 7004",
    line2Prefix: "for ",
    line2Emphasis: "$9",
    dwellMs: 2800,
  },
  {
    id: "form-4868",
    prefix: "File Your ",
    highlight: "Form 4868",
    line2Prefix: "for ",
    line2Emphasis: "$5",
    dwellMs: 2800,
  },
] as const;

export function HeroRotatingHeadline() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReducedMotion(media.matches);
      if (media.matches) {
        setActiveIndex(0);
      }
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const currentDwell = HEADLINE_SLIDES[activeIndex].dwellMs;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % HEADLINE_SLIDES.length);
    }, currentDwell);

    return () => window.clearTimeout(timer);
  }, [activeIndex, reducedMotion]);

  return (
    <h1 className="font-serif text-center text-[clamp(24px,6.2vw,54px)] font-medium leading-[1.15] tracking-[-0.025em] text-ink sm:text-[clamp(30px,4.6vw,54px)] sm:leading-[1.12]">
      <span className="sr-only">
        File Your Business Tax Extension with TaxHoss — Form 7004 for $9 and
        Form 4868 for $5
      </span>

      {/* Fixed-footprint grid stack prevents any box width/height jump while rotating */}
      <span
        aria-hidden="true"
        className="relative inline-grid w-full grid-cols-1 grid-rows-1 place-items-center overflow-hidden py-[0.06em] sm:w-auto"
      >
        {/* Invisible sizer locked to widest 2-line slide */}
        <span className="invisible select-none [grid-area:1/1]">
          <span className="block">
            File Your Business{" "}
            <strong className="font-semibold">Tax Extension</strong>
          </span>
          <span className="mt-1 block">with TaxHoss</span>
        </span>

        {HEADLINE_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const isPrevious =
            idx ===
            (activeIndex - 1 + HEADLINE_SLIDES.length) % HEADLINE_SLIDES.length;

          let stateClass = "translate-y-[40%] opacity-0 blur-[4px]";
          if (isActive) {
            stateClass = "translate-y-0 opacity-100 blur-0";
          } else if (isPrevious) {
            stateClass = "-translate-y-[40%] opacity-0 blur-[4px]";
          }

          const transitionClass =
            isActive || isPrevious
              ? "transition-[transform,opacity,filter] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
              : "transition-none";

          return (
            <span
              key={slide.id}
              className={`block w-full [grid-area:1/1] ${transitionClass} ${stateClass}`}
            >
              <span className="block">
                <span>{slide.prefix}</span>
                <strong className="font-semibold text-accent">
                  {slide.highlight}
                </strong>
              </span>
              <span className="mt-1 block text-ink">
                <span>{slide.line2Prefix}</span>
                {slide.line2Emphasis ? (
                  <strong className="font-semibold text-ink">
                    {slide.line2Emphasis}
                  </strong>
                ) : null}
              </span>
            </span>
          );
        })}
      </span>
    </h1>
  );
}
