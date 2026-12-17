"use client";

import type { CSSProperties } from "react";

interface SparkSpec {
  id: string;
  /** Starting anchor along the outer perimeter of the Hoss Machine card */
  top: string;
  left: string;
  /** Trajectory vector shooting outward outside the card */
  dx: number;
  dy: number;
  /** Subtle gravity drop */
  gravity: number;
  /** Initial streak rotation in degrees */
  angle: number;
  /** Slight downward tilt over flight */
  tilt: number;
  /** Streak length in px */
  length: number;
  /** Delay after green checkmark appears (ms) */
  delayMs: number;
  /** Flight duration (ms) */
  durationMs: number;
  tone: "gold" | "emerald" | "champagne";
}

const SPARKS: SparkSpec[] = [
  // Left outer edge — shooting left & slightly up/out
  { id: "l1", top: "18%", left: "-1px", dx: -96, dy: -46, gravity: 34, angle: 205, tilt: -14, length: 16, delayMs: 240, durationMs: 920, tone: "gold" },
  { id: "l2", top: "28%", left: "-1px", dx: -118, dy: -18, gravity: 42, angle: 188, tilt: -18, length: 20, delayMs: 280, durationMs: 980, tone: "emerald" },
  { id: "l3", top: "40%", left: "-1px", dx: -84, dy: -32, gravity: 38, angle: 198, tilt: -15, length: 13, delayMs: 320, durationMs: 880, tone: "champagne" },
  { id: "l4", top: "52%", left: "-1px", dx: -110, dy: 8, gravity: 46, angle: 174, tilt: -16, length: 18, delayMs: 260, durationMs: 960, tone: "gold" },
  { id: "l5", top: "64%", left: "-1px", dx: -92, dy: 24, gravity: 44, angle: 162, tilt: -14, length: 14, delayMs: 340, durationMs: 900, tone: "emerald" },
  { id: "l6", top: "76%", left: "-1px", dx: -76, dy: 38, gravity: 36, angle: 152, tilt: -12, length: 12, delayMs: 300, durationMs: 860, tone: "gold" },

  // Right outer edge — shooting right & slightly up/out
  { id: "r1", top: "18%", left: "calc(100% + 1px)", dx: 96, dy: -46, gravity: 34, angle: -25, tilt: 14, length: 16, delayMs: 250, durationMs: 920, tone: "gold" },
  { id: "r2", top: "28%", left: "calc(100% + 1px)", dx: 118, dy: -18, gravity: 42, angle: -8, tilt: 18, length: 20, delayMs: 290, durationMs: 980, tone: "emerald" },
  { id: "r3", top: "40%", left: "calc(100% + 1px)", dx: 84, dy: -32, gravity: 38, angle: -18, tilt: 15, length: 13, delayMs: 330, durationMs: 880, tone: "champagne" },
  { id: "r4", top: "52%", left: "calc(100% + 1px)", dx: 110, dy: 8, gravity: 46, angle: 6, tilt: 16, length: 18, delayMs: 270, durationMs: 960, tone: "gold" },
  { id: "r5", top: "64%", left: "calc(100% + 1px)", dx: 92, dy: 24, gravity: 44, angle: 18, tilt: 14, length: 14, delayMs: 350, durationMs: 900, tone: "emerald" },
  { id: "r6", top: "76%", left: "calc(100% + 1px)", dx: 76, dy: 38, gravity: 36, angle: 28, tilt: 12, length: 12, delayMs: 310, durationMs: 860, tone: "gold" },

  // Top corners & upper rim — arcing cleanly upward outside the card
  { id: "t1", top: "2%", left: "8%", dx: -64, dy: -74, gravity: 32, angle: 228, tilt: -12, length: 15, delayMs: 260, durationMs: 920, tone: "champagne" },
  { id: "t2", top: "0%", left: "26%", dx: -32, dy: -82, gravity: 30, angle: 248, tilt: -10, length: 14, delayMs: 300, durationMs: 900, tone: "gold" },
  { id: "t3", top: "0%", left: "50%", dx: 6, dy: -86, gravity: 28, angle: -86, tilt: 8, length: 16, delayMs: 270, durationMs: 940, tone: "emerald" },
  { id: "t4", top: "0%", left: "74%", dx: 32, dy: -82, gravity: 30, angle: -68, tilt: 10, length: 14, delayMs: 310, durationMs: 900, tone: "gold" },
  { id: "t5", top: "2%", left: "92%", dx: 64, dy: -74, gravity: 32, angle: -48, tilt: 12, length: 15, delayMs: 260, durationMs: 920, tone: "champagne" },

  // Bottom corners — subtle outward discharge sparks
  { id: "b1", top: "96%", left: "12%", dx: -58, dy: 52, gravity: 24, angle: 138, tilt: -10, length: 13, delayMs: 330, durationMs: 860, tone: "gold" },
  { id: "b2", top: "96%", left: "88%", dx: 58, dy: 52, gravity: 24, angle: 42, tilt: 10, length: 13, delayMs: 330, durationMs: 860, tone: "gold" },
  { id: "b3", top: "99%", left: "34%", dx: -24, dy: 58, gravity: 20, angle: 112, tilt: -8, length: 11, delayMs: 360, durationMs: 820, tone: "emerald" },
  { id: "b4", top: "99%", left: "66%", dx: 24, dy: 58, gravity: 20, angle: 68, tilt: 8, length: 11, delayMs: 360, durationMs: 820, tone: "emerald" },
];

const TONE_STYLES: Record<SparkSpec["tone"], string> = {
  gold: "bg-gradient-to-r from-[#D4A13E]/0 via-[#D4A13E] to-[#F7DE9C] shadow-[0_0_8px_1px_rgba(212,161,62,0.75)]",
  emerald:
    "bg-gradient-to-r from-[#1F6B4E]/0 via-[#2B8A66] to-[#6EE7B7] shadow-[0_0_8px_1px_rgba(31,107,78,0.65)]",
  champagne:
    "bg-gradient-to-r from-[#E5B85C]/0 via-[#F2D28B] to-[#FFFBEB] shadow-[0_0_9px_1px_rgba(242,210,139,0.85)]",
};

interface MachineSparkBurstProps {
  /** Incremented each time a PDF finishes verification to replay the burst */
  burstKey: number;
}

export function MachineSparkBurst({ burstKey }: MachineSparkBurstProps) {
  if (burstKey <= 0) return null;

  return (
    <div
      key={burstKey}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-visible"
    >
      {SPARKS.map((s) => {
        const style = {
          top: s.top,
          left: s.left,
          width: `${s.length}px`,
          "--sx": `${s.dx}px`,
          "--sy": `${s.dy}px`,
          "--sg": `${s.gravity}px`,
          "--sr": `${s.angle}deg`,
          "--st": `${s.tilt}deg`,
          "--sd": `${s.durationMs}ms`,
          "--sdelay": `${s.delayMs}ms`,
        } as CSSProperties;

        return (
          <span
            key={s.id}
            style={style}
            className={`th-spark-particle absolute block h-[2.5px] rounded-full ${TONE_STYLES[s.tone]}`}
          />
        );
      })}
    </div>
  );
}
