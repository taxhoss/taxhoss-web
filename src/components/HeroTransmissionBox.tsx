"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface HeroTransmissionBoxProps {
  children: ReactNode;
}

interface BoxDimensions {
  width: number;
  height: number;
}

const CORNER_RADIUS = 16;
const STROKE_INSET = 0.5;

function buildPaths(width: number, height: number) {
  const o = STROKE_INSET;
  const r = Math.min(CORNER_RADIUS, (width - 2 * o) / 2, (height - 2 * o) / 2);
  const cx = width / 2;

  const orbitPath = [
    `M ${cx} ${o}`,
    `H ${width - o - r}`,
    `A ${r} ${r} 0 0 1 ${width - o} ${o + r}`,
    `V ${height - o - r}`,
    `A ${r} ${r} 0 0 1 ${width - o - r} ${height - o}`,
    `H ${o + r}`,
    `A ${r} ${r} 0 0 1 ${o} ${height - o - r}`,
    `V ${o + r}`,
    `A ${r} ${r} 0 0 1 ${o + r} ${o}`,
    "Z",
  ].join(" ");

  const rightHalfPath = [
    `M ${cx} ${o}`,
    `H ${width - o - r}`,
    `A ${r} ${r} 0 0 1 ${width - o} ${o + r}`,
    `V ${height - o - r}`,
    `A ${r} ${r} 0 0 1 ${width - o - r} ${height - o}`,
    `H ${cx}`,
  ].join(" ");

  const leftHalfPath = [
    `M ${cx} ${o}`,
    `H ${o + r}`,
    `A ${r} ${r} 0 0 0 ${o} ${o + r}`,
    `V ${height - o - r}`,
    `A ${r} ${r} 0 0 0 ${o + r} ${height - o}`,
    `H ${cx}`,
  ].join(" ");

  return { orbitPath, rightHalfPath, leftHalfPath };
}

export function HeroTransmissionBox({ children }: HeroTransmissionBoxProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<BoxDimensions | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);
      if (width > 0 && height > 0) {
        setSize((prev) =>
          prev && prev.width === width && prev.height === height
            ? prev
            : { width, height }
        );
      }
    };

    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const paths = size ? buildPaths(size.width, size.height) : null;

  return (
    <div
      ref={containerRef}
      className="th-hero-box group relative w-full max-w-[380px] rounded-[16px] bg-card/90 px-4 py-5 shadow-[0_2px_12px_-4px_rgba(20,20,19,0.05)] backdrop-blur-[2px] sm:w-auto sm:max-w-none sm:px-14 sm:py-9 md:px-16 md:py-10"
    >
      {paths && size && (
        <>
          <svg
            aria-hidden="true"
            width={size.width}
            height={size.height}
            viewBox={`0 0 ${size.width} ${size.height}`}
            fill="none"
            className="pointer-events-none absolute inset-0 overflow-visible"
          >
            <path
              d={paths.rightHalfPath}
              pathLength={100}
              strokeWidth="1"
              className="th-box-draw stroke-[#E2E2DC] transition-colors duration-300 group-hover:stroke-[#C9D8D1]"
            />
            <path
              d={paths.leftHalfPath}
              pathLength={100}
              strokeWidth="1"
              className="th-box-draw stroke-[#E2E2DC] transition-colors duration-300 group-hover:stroke-[#C9D8D1]"
            />
            <path
              d={paths.orbitPath}
              pathLength={100}
              stroke="#1F6B4E"
              strokeOpacity="0.26"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray="11 89"
              className="th-box-trail-outer"
            />
            <path
              d={paths.orbitPath}
              pathLength={100}
              stroke="#2B8A66"
              strokeOpacity="0.76"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray="4 96"
              className="th-box-trail-inner"
            />
          </svg>

          {/* Subtle architectural corner ticks */}
          <span
            aria-hidden="true"
            className="th-corner-tick pointer-events-none absolute -left-[3px] -top-[3px] h-1.5 w-1.5 text-[#D2D2CA] transition-colors duration-300 group-hover:text-accent/50"
          >
            <svg viewBox="0 0 6 6" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M3 0V6M0 3H6" />
            </svg>
          </span>
          <span
            aria-hidden="true"
            className="th-corner-tick pointer-events-none absolute -right-[3px] -top-[3px] h-1.5 w-1.5 text-[#D2D2CA] transition-colors duration-300 group-hover:text-accent/50"
          >
            <svg viewBox="0 0 6 6" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M3 0V6M0 3H6" />
            </svg>
          </span>
          <span
            aria-hidden="true"
            className="th-corner-tick pointer-events-none absolute -bottom-[3px] -left-[3px] h-1.5 w-1.5 text-[#D2D2CA] transition-colors duration-300 group-hover:text-accent/50"
          >
            <svg viewBox="0 0 6 6" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M3 0V6M0 3H6" />
            </svg>
          </span>
          <span
            aria-hidden="true"
            className="th-corner-tick pointer-events-none absolute -bottom-[3px] -right-[3px] h-1.5 w-1.5 text-[#D2D2CA] transition-colors duration-300 group-hover:text-accent/50"
          >
            <svg viewBox="0 0 6 6" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M3 0V6M0 3H6" />
            </svg>
          </span>

          <span
            aria-hidden="true"
            className="th-orbit-runner pointer-events-none absolute left-0 top-0 flex h-2 w-2 items-center justify-center"
            style={{ offsetPath: `path("${paths.orbitPath}")` }}
          >
            <span className="th-hub-ring-initial absolute h-2.5 w-2.5 rounded-full border border-accent/60" />
            <span className="th-hub-node block h-2 w-2 rounded-full bg-accent shadow-[0_0_0_3px_rgba(31,107,78,0.16)] transition-shadow duration-300 group-hover:shadow-[0_0_0_5px_rgba(31,107,78,0.24)]" />
          </span>
        </>
      )}

      {!paths && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent opacity-0"
        />
      )}

      <div className="relative z-10">{children}</div>
    </div>
  );
}
