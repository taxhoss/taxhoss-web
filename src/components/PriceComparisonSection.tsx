"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/config";

interface ComparisonBar {
  label: string;
  examples: string;
  price: string;
  note: string;
  widthPercent: number;
  highlight?: boolean;
}

const BARS: ComparisonBar[] = [
  {
    label: "TaxHoss",
    examples: "IRS Form 7004",
    price: `${SITE_CONFIG.priceDisplay} flat`,
    note: "No account · Upload PDF or AI handoff",
    widthPercent: 14,
    highlight: true,
  },
  {
    label: "Budget Web Portals",
    examples: "GrantExtension, EZExtension",
    price: "$9.95 – $9.99",
    note: "Account required · Manual web form",
    widthPercent: 22,
  },
  {
    label: "Major Extension Portals",
    examples: "TaxBandits, ExpressExtension, FileLater",
    price: "$19.95 – $39.95",
    note: "Account required · Manual wizard",
    widthPercent: 52,
  },
  {
    label: "Tax Suites & CPA Firms",
    examples: "TurboTax Business, traditional CPAs",
    price: "$100+",
    note: "Full software suite or engagement",
    widthPercent: 100,
  },
];

export function PriceComparisonSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="border-t border-line bg-surface/40 px-4 py-20 sm:px-6 sm:py-24"
    >
      <div className="mx-auto max-w-[780px]">
        <div className="text-center">
          <h2 className="font-serif text-[clamp(28px,4.4vw,44px)] font-medium leading-[1.12] tracking-[-0.025em] text-ink">
            Same IRS acceptance. Fraction of the cost.
          </h2>
          <p className="mt-3 text-[15px] text-muted sm:text-[16px]">
            Published 2027 standalone Form 7004 pricing (Form 4868 planned at $5
            flat).
          </p>
        </div>

        <div className="mt-10 space-y-5 rounded-[16px] border border-line bg-card p-6 shadow-[0_2px_10px_rgba(20,20,19,0.04)] sm:p-8">
          {BARS.map((bar, index) => (
            <div key={bar.label} className="space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span
                    className={`text-[15px] font-semibold ${
                      bar.highlight ? "text-accent" : "text-ink"
                    }`}
                  >
                    {bar.label}
                  </span>
                  <span className="text-[12.5px] text-muted">
                    {bar.examples}
                  </span>
                </div>
                <span
                  className={`font-serif text-[20px] font-semibold leading-none ${
                    bar.highlight ? "text-accent" : "text-ink/80"
                  }`}
                >
                  {bar.price}
                </span>
              </div>

              <div className="h-3 w-full overflow-hidden rounded-full bg-surface">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ease-out ${
                    bar.highlight ? "bg-accent" : "bg-ink/20"
                  }`}
                  style={{
                    width: visible ? `${bar.widthPercent}%` : "0%",
                    transitionDelay: `${index * 140}ms`,
                  }}
                />
              </div>

              <p className="text-[12px] text-muted">{bar.note}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <p className="text-[12px] text-muted">
            Pre-launch pending IRS MeF ATS certification (IRS Pub. 3112).
            Competitor prices reflect published retail rates.
          </p>
          <Link
            href="/form-7004-cost-comparison"
            className="shrink-0 text-[13.5px] font-medium text-accent underline-offset-4 hover:underline"
          >
            Full 2027 cost comparison &rarr;
          </Link>
        </div>
      </div>
    </section>
  );
}
