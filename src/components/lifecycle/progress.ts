import { STAGES } from "@/lib/lifecycle";

/*
 * Position round the cycle, 0 .. STAGES.length - 1. Measured from the real
 * section offsets rather than total page height, so the packet reaches a stage
 * exactly as its section reaches the reading line, however tall sections are.
 */
let tops: number[] = [];
let measuredAt = -Infinity;

/* The scene asks every frame; section offsets are only re-read twice a second. */
function sectionTops(): number[] {
  const now = performance.now();
  if (now - measuredAt > 500) {
    measuredAt = now;
    tops = STAGES.map(({ id }) => {
      const element = document.getElementById(id);
      return element ? element.getBoundingClientRect().top + window.scrollY : 0;
    });
  }
  return tops;
}

export function lifecycleProgress(): number {
  const offset = window.innerHeight * 0.45;
  const line = window.scrollY + offset;
  const tops = sectionTops();

  if (window.scrollY <= 0) return 0;
  const atEnd =
    window.innerHeight + window.scrollY >=
    document.documentElement.scrollHeight - 2;
  if (atEnd) return STAGES.length - 1;

  for (let i = tops.length - 1; i >= 0; i--) {
    if (line >= tops[i]) {
      if (i === tops.length - 1) return i;
      // The reading line is already part way down the hero before any scroll,
      // so the first stage is measured from there: it starts at exactly 0.
      const from = i === 0 ? offset : tops[i];
      const span = Math.max(1, tops[i + 1] - from);
      return i + Math.min(1, Math.max(0, line - from) / span);
    }
  }
  return 0;
}
