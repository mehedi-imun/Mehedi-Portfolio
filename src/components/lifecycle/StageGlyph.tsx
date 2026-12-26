"use client";

import { motion, useReducedMotion } from "motion/react";
import type { Stage } from "@/lib/lifecycle";
import { cn } from "@/lib/utils";
import { glyphFor } from "./glyphs";

/* The 3D drawing's segments, flattened into an SVG path. y flips for SVG. */
function toPath(segments: number[]) {
  let d = "";
  let pen = "";
  for (let i = 0; i < segments.length; i += 6) {
    const from = `${segments[i].toFixed(2)} ${(-segments[i + 1]).toFixed(2)}`;
    const to = `${segments[i + 3].toFixed(2)} ${(-segments[i + 4]).toFixed(2)}`;
    // Keep connected segments in one stroke so it draws like a pen.
    d += from === pen ? `L${to}` : `M${from}L${to}`;
    pen = to;
  }
  return d;
}

/*
 * The stage, drawn beside its heading: frame first, then the detail, each time
 * it scrolls into view, with a signal left running over the detail.
 */
export default function StageGlyph({
  stage,
  className,
}: {
  stage: Stage["stage"];
  className?: string;
}) {
  const still = useReducedMotion();
  const { base, accent } = glyphFor(stage);

  const draw = (delay: number) =>
    still
      ? {}
      : {
          initial: { pathLength: 0, opacity: 0 },
          whileInView: { pathLength: 1, opacity: 1 },
          viewport: { amount: 0.8 },
          transition: { duration: 1.4, delay, ease: "easeInOut" as const },
        };

  return (
    <svg
      aria-hidden
      viewBox="-2.3 -2.1 4.6 4.1"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("pointer-events-none overflow-visible", className)}
    >
      <motion.path
        d={toPath(base)}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.55"
        vectorEffect="non-scaling-stroke"
        {...draw(0)}
      />
      <motion.path
        d={toPath(accent)}
        stroke="var(--brand)"
        strokeWidth="0.045"
        {...draw(0.8)}
      />
      <path
        d={toPath(accent)}
        stroke="#ffe3cc"
        strokeWidth="0.07"
        pathLength={100}
        strokeDasharray="4 96"
        className="animate-[cycle-run_3.5s_linear_infinite] drop-shadow-[0_0_6px_var(--brand)] motion-reduce:hidden"
      />
    </svg>
  );
}
