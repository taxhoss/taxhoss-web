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
      className="scroll-mt-8 border-t border-line bg-surface/40 px-4 py-14 sm:px-6 sm:py-28"
    >
      <div className="mx-auto max-w-[860px]">
        {/* Staggered Floating-Up Promise Statements */}
        <div className="space-y-2 text-center sm:space-y-4">
          {PROMISE_LINES.map((line, index) => (
            <p
              key={line}
              className="font-serif text-[clamp(26px,7vw,50px)] font-medium leading-[1.12] tracking-[-0.025em] text-ink transition-all duration-1000 ease-out sm:text-[clamp(30px,4.6vw,50px)] sm:leading-[1.1]"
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

        {/* Mobile Stacked Product Cards (< 640px) */}
        <div
          className="mx-auto mt-9 grid max-w-[440px] gap-3.5 transition-all duration-1000 ease-out sm:hidden"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0px)" : "translateY(32px)",
            transitionDelay: "960ms",
          }}
        >
          <div className="rounded-[14px] border border-accent/35 bg-card p-4 shadow-[0_2px_10px_rgba(20,20,19,0.04)] ring-1 ring-accent/10">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <p className="text-[16px] font-semibold text-ink">
                  IRS Form 7004
                </p>
                <p className="mt-0.5 text-[12.5px] text-muted">
                  Business extensions (1065, 1120-S, 1120)
                </p>
              </div>
              <span className="shrink-0 font-serif text-[28px] font-semibold leading-none text-accent">
                <sup className="mr-0.5 align-super text-[14px] font-medium">
                  $
                </sup>
                {SITE_CONFIG.priceUsd}
                <span className="ml-1 font-sans text-[12px] font-normal text-muted">
                  flat
                </span>
              </span>
            </div>
            <Link
              href="/7004"
              className="group relative mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 overflow-hidden rounded-[10px] bg-ink px-4 py-2.5 text-[14px] font-medium text-card shadow-[0_2px_6px_rgba(20,20,19,0.14)] transition-all duration-200 hover:-translate-y-[1.5px] hover:bg-accent hover:shadow-[0_6px_18px_rgba(31,107,78,0.28)] active:translate-y-0 active:scale-[0.97]"
            >
              <span
                aria-hidden="true"
                className="th-cta-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />
              <span className="relative">File Form 7004</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="th-arrow-nudge-x relative h-3.5 w-3.5 transition-transform duration-200"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 8h10M9.5 4.5L13 8l-3.5 3.5" />
              </svg>
            </Link>
          </div>

          <div className="rounded-[14px] border border-line bg-card p-4 shadow-[0_2px_10px_rgba(20,20,19,0.04)]">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <p className="text-[16px] font-semibold text-ink">
                  IRS Form 4868
                </p>
                <p className="mt-0.5 text-[12.5px] text-muted">
                  Individual, Sole Prop &amp; Single-Member LLC
                </p>
              </div>
              <span className="shrink-0 font-serif text-[28px] font-semibold leading-none text-accent">
                <sup className="mr-0.5 align-super text-[14px] font-medium">
                  $
                </sup>
                5
                <span className="ml-1 font-sans text-[12px] font-normal text-muted">
                  flat
                </span>
              </span>
            </div>
            <Link
              href="/4868"
              className="group relative mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 overflow-hidden rounded-[10px] border border-line bg-surface px-4 py-2.5 text-[14px] font-medium text-ink transition-all duration-200 hover:-translate-y-[1.5px] hover:border-accent hover:bg-accent hover:text-card hover:shadow-[0_6px_18px_rgba(31,107,78,0.22)] active:translate-y-0 active:scale-[0.97]"
            >
              <span
                aria-hidden="true"
                className="th-cta-sheen-delayed pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-accent/15 to-transparent"
              />
              <span className="relative">File Form 4868</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="th-arrow-nudge-x relative h-3.5 w-3.5 transition-transform duration-200"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 8h10M9.5 4.5L13 8l-3.5 3.5" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Desktop Product & Pricing Table (>= 640px) */}
        <div
          className="mx-auto mt-12 hidden max-w-[580px] overflow-x-auto rounded-[14px] border border-line bg-card shadow-[0_2px_10px_rgba(20,20,19,0.04)] transition-all duration-1000 ease-out sm:block"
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
                    className="group relative inline-flex items-center gap-1.5 overflow-hidden rounded-[9px] bg-ink px-4 py-2 text-[13.5px] font-medium text-card shadow-[0_2px_6px_rgba(20,20,19,0.14)] transition-all duration-200 hover:-translate-y-[1.5px] hover:bg-accent hover:shadow-[0_6px_18px_rgba(31,107,78,0.28)] active:translate-y-0 active:scale-[0.97]"
                  >
                    <span
                      aria-hidden="true"
                      className="th-cta-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    />
                    <span className="relative">File Now</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      className="th-arrow-nudge-x relative h-3.5 w-3.5 transition-transform duration-200"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 8h10M9.5 4.5L13 8l-3.5 3.5" />
                    </svg>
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
                    className="group relative inline-flex items-center gap-1.5 overflow-hidden rounded-[9px] border border-line bg-surface px-4 py-2 text-[13.5px] font-medium text-ink transition-all duration-200 hover:-translate-y-[1.5px] hover:border-accent hover:bg-accent hover:text-card hover:shadow-[0_6px_18px_rgba(31,107,78,0.22)] active:translate-y-0 active:scale-[0.97]"
                  >
                    <span
                      aria-hidden="true"
                      className="th-cta-sheen-delayed pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-accent/15 to-transparent"
                    />
                    <span className="relative">File Now</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      className="th-arrow-nudge-x relative h-3.5 w-3.5 transition-transform duration-200"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 8h10M9.5 4.5L13 8l-3.5 3.5" />
                    </svg>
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
