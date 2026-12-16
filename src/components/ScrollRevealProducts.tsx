"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/config";

const PROMISE_LINES = [
  "No Accounts Required.",
  "No Upselling.",
  "No Nonsense.",
];

export function ScrollRevealProducts() {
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
      { threshold: 0.18 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="file-now"
      ref={sectionRef}
      className="scroll-mt-8 border-t border-line bg-surface/40 px-6 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[860px]">
        {/* Staggered Floating-Up Promise Statements */}
        <div className="space-y-3 text-center sm:space-y-4">
          {PROMISE_LINES.map((line, index) => (
            <p
              key={line}
              className="font-serif text-[clamp(30px,4.6vw,50px)] font-medium leading-[1.1] tracking-[-0.025em] text-ink transition-all duration-700 ease-out"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0px)" : "translateY(28px)",
                transitionDelay: `${index * 180}ms`,
              }}
            >
              {index === 2 ? (
                <span className="text-accent">{line}</span>
              ) : (
                line
              )}
            </p>
          ))}
        </div>

        {/* Simple Product & Pricing Table */}
        <div
          className="mt-12 overflow-x-auto rounded-[14px] border border-line bg-card shadow-[0_2px_10px_rgba(20,20,19,0.04)] transition-all duration-700 ease-out"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0px)" : "translateY(28px)",
            transitionDelay: "540ms",
          }}
        >
          <table className="w-full min-w-[580px] border-collapse text-left text-[14.5px]">
            <thead>
              <tr className="border-b border-line bg-surface/80 text-[12px] font-medium text-muted">
                <th className="px-6 py-3.5">IRS Form</th>
                <th className="px-6 py-3.5">Who It&apos;s For</th>
                <th className="px-6 py-3.5 text-right">Flat Price</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr className="transition hover:bg-surface/45">
                <td className="whitespace-nowrap px-6 py-4 font-semibold text-ink">
                  IRS Form 7004
                </td>
                <td className="px-6 py-4 text-muted">
                  S-Corps, C-Corps, Partnerships &amp; Multi-Member LLCs
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-right font-serif text-[26px] font-semibold text-accent">
                  {SITE_CONFIG.priceDisplay}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-right">
                  <Link
                    href="/7004"
                    className="inline-flex items-center gap-1.5 rounded-[9px] bg-ink px-4 py-2 text-[13.5px] font-medium text-card transition hover:bg-ink/90"
                  >
                    File Now &rarr;
                  </Link>
                </td>
              </tr>

              <tr className="transition hover:bg-surface/45">
                <td className="whitespace-nowrap px-6 py-4 font-semibold text-ink">
                  IRS Form 4868
                </td>
                <td className="px-6 py-4 text-muted">
                  Individuals, Sole Proprietors &amp; Single-Member LLCs
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-right font-serif text-[26px] font-semibold text-accent">
                  $5
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-right">
                  <Link
                    href="/4868"
                    className="inline-flex items-center gap-1.5 rounded-[9px] border border-line bg-surface px-4 py-2 text-[13.5px] font-medium text-ink transition hover:border-ink/25 hover:bg-card"
                  >
                    File Now &rarr;
                  </Link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p
          className="mt-4 text-center text-[12px] text-muted transition-opacity duration-700"
          style={{
            opacity: visible ? 1 : 0,
            transitionDelay: "680ms",
          }}
        >
          Pre-launch preview pending IRS MeF ATS certification (IRS Pub. 3112).
          Free live validation &amp; sandbox active today; $0 charged until
          Production approval.
        </p>
      </div>
    </section>
  );
}
