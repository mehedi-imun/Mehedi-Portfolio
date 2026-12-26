import { TRACE } from "@/lib/trace";

/*
 * Position along the trace, 0 .. TRACE.length - 1. Measured from the real
 * section offsets rather than total page height, so the packet reaches a node
 * exactly as its section reaches the reading line, however tall sections are.
 */
let tops: number[] = [];
let measuredAt = -Infinity;

/* The scene asks every frame; section offsets are only re-read twice a second. */
function sectionTops(): number[] {
  const now = performance.now();
  if (now - measuredAt > 500) {
    measuredAt = now;
    tops = TRACE.map(({ id }) => {
      const element = document.getElementById(id);
      return element ? element.getBoundingClientRect().top + window.scrollY : 0;
    });
  }
  return tops;
}

export function traceProgress(): number {
  const line = window.scrollY + window.innerHeight * 0.45;
  const tops = sectionTops();

  if (window.scrollY <= 0) return 0;
  const atEnd =
    window.innerHeight + window.scrollY >=
    document.documentElement.scrollHeight - 2;
  if (atEnd) return TRACE.length - 1;

  for (let i = tops.length - 1; i >= 0; i--) {
    if (line >= tops[i]) {
      if (i === tops.length - 1) return i;
      const span = Math.max(1, tops[i + 1] - tops[i]);
      return i + Math.min(1, (line - tops[i]) / span);
    }
  }
  return 0;
}
