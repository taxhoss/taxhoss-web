"use client";

import { useEffect, useState } from "react";

interface HeroSlide {
  id: string;
  audience: "business" | "personal";
  highlight: string;
  price: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: "biz-ext",
    audience: "business",
    highlight: "tax extension",
    price: "$9.",
  },
  {
    id: "biz-7004",
    audience: "business",
    highlight: "Form 7004",
    price: "$9.",
  },
  {
    id: "ind-ext",
    audience: "personal",
    highlight: "tax extension",
    price: "$5.",
  },
  {
    id: "ind-4868",
    audience: "personal",
    highlight: "Form 4868",
    price: "$5.",
  },
];

const INTERVAL_MS = 3600;

export function MidnightHeroHeadline() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, []);

  const current = SLIDES[index];

  return (
    <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-6xl">
      {/* Line 1: File your [business | personal] */}
      <span className="block">
        File your{" "}
        <span className="relative inline-grid align-bottom">
          {(["business", "personal"] as const).map((word) => {
            const active = current.audience === word;
            return (
              <span
                key={word}
                aria-hidden={!active}
                className={`col-start-1 row-start-1 inline-block text-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  active
                    ? "translate-y-0 opacity-100 blur-0"
                    : "-translate-y-2.5 opacity-0 blur-[2px]"
                }`}
              >
                {word}
              </span>
            );
          })}
        </span>
      </span>

      {/* Line 2: [tax extension | Form 7004 | Form 4868] for [$9. | $5.] */}
      <span className="relative mt-1 grid justify-items-center">
        {SLIDES.map((slide, i) => {
          const active = i === index;
          return (
            <span
              key={slide.id}
              aria-hidden={!active}
              className={`col-start-1 row-start-1 inline-block whitespace-nowrap transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                active
                  ? "translate-y-0 opacity-100 blur-0"
                  : "pointer-events-none translate-y-3 opacity-0 blur-[3px]"
              }`}
            >
              <span className="text-amber-400">{slide.highlight}</span> for{" "}
              {slide.price}
            </span>
          );
        })}
      </span>
    </h1>
  );
}
