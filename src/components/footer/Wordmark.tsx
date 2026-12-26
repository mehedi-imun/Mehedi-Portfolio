"use client";

import { useId, useRef } from "react";

/*
 * The name across the full width, in outline, lit from wherever the pointer is.
 * Drawn in SVG so it always fits exactly. Decorative: the name is in the text.
 */
export default function Wordmark({ text }: { text: string }) {
  const light = useRef<SVGRadialGradientElement>(null);
  const gradient = useId();

  const follow = (event: React.PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    light.current?.setAttribute(
      "cx",
      String(((event.clientX - box.left) / box.width) * 1000),
    );
  };

  const shared = {
    x: 500,
    y: 142,
    textAnchor: "middle" as const,
    textLength: 984,
    lengthAdjust: "spacingAndGlyphs" as const,
    fontSize: 172,
    fontWeight: 700,
    letterSpacing: "-0.04em",
  };

  return (
    <svg
      aria-hidden
      viewBox="0 0 1000 170"
      onPointerMove={follow}
      className="block w-full select-none font-sans"
    >
      <defs>
        <radialGradient
          ref={light}
          id={gradient}
          gradientUnits="userSpaceOnUse"
          cx="500"
          cy="90"
          r="300"
        >
          <stop offset="0" stopColor="#ffc99c" />
          <stop offset="0.35" stopColor="#ff914d" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ff914d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <text {...shared} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1">
        {text}
      </text>
      <text {...shared} fill={`url(#${gradient})`} fillOpacity="0.9">
        {text}
      </text>
    </svg>
  );
}
