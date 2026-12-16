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
              className="font-serif text-[clamp(30px,4.6vw,50px)] font-medium leading-[1.1] tracking-[-0.025em] text-ink transition-all duration-1000 ease-out"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0px)" : "translateY(32px)",
                transitionDelay: `${index * 320}ms`,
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
          className="mx-auto mt-12 max-w-[580px] overflow-x-auto rounded-[14px] border border-line bg-card shadow-[0_2px_10px_rgba(20,20,19,0.04)] transition-all duration-1000 ease-out"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0px)" : "translateY(32px)",
            transitionDelay: "960ms",
          }}
        >
          <table className="w-full table-fixed border-collapse text-left text-[15px]">
            <thead>
              <tr className="border-b border-line bg-surface/80 text-[12px] font-medium text-muted">
                <th className="w-1/3 px-6 py-3.5 text-center">IRS Form</th>
                <th className="w-1/3 px-6 py-3.5 text-center">Flat Price</th>
                <th className="w-1/3 px-6 py-3.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr className="transition hover:bg-surface/45">
                <td className="whitespace-nowrap px-6 py-4 text-center font-semibold text-ink">
                  IRS Form 7004
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-center font-serif text-[28px] font-semibold leading-none text-accent">
                  <sup className="mr-0.5 align-super text-[14px] font-medium">
                    $
                  </sup>
                  {SITE_CONFIG.priceUsd}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-center">
                  <Link
                    href="/7004"
                    className="inline-flex items-center gap-1.5 rounded-[9px] bg-ink px-4 py-2 text-[13.5px] font-medium text-card transition hover:bg-ink/90"
                  >
                    File Now &rarr;
                  </Link>
                </td>
              </tr>

              <tr className="transition hover:bg-surface/45">
                <td className="whitespace-nowrap px-6 py-4 text-center font-semibold text-ink">
                  IRS Form 4868
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-center font-serif text-[28px] font-semibold leading-none text-accent">
                  <sup className="mr-0.5 align-super text-[14px] font-medium">
                    $
                  </sup>
                  5
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-center">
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
          className="mt-4 text-center text-[12px] text-muted transition-opacity duration-1000"
          style={{
            opacity: visible ? 1 : 0,
            transitionDelay: "1150ms",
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
