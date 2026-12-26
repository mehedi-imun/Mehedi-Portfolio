import type { Stage } from "@/lib/lifecycle";

/*
 * One line drawing per life cycle stage, as segment pairs. Order matters: the
 * scene reveals segments in the order they are listed, so each glyph draws
 * itself the way the work would happen.
 */
type Point = [number, number, number?];

export interface Glyph {
  base: number[];
  accent: number[];
}

function path(into: number[], points: Point[]) {
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay, az = 0] = points[i];
    const [bx, by, bz = 0] = points[i + 1];
    into.push(ax, ay, az, bx, by, bz);
  }
}

function rect(into: number[], x: number, y: number, w: number, h: number, z = 0) {
  path(into, [
    [x, y, z],
    [x + w, y, z],
    [x + w, y + h, z],
    [x, y + h, z],
    [x, y, z],
  ]);
}

function arc(into: number[], x: number, y: number, r: number, from = 0, to = Math.PI * 2, z = 0) {
  const steps = Math.max(6, Math.ceil(Math.abs(to - from) * 10));
  path(
    into,
    Array.from({ length: steps + 1 }, (_, i): Point => {
      const a = from + ((to - from) * i) / steps;
      return [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
    }),
  );
}

const DRAW: Record<Stage["stage"], (base: number[], accent: number[]) => void> = {
  // A light bulb with rays.
  idea(base, accent) {
    arc(base, 0, 0.35, 0.95, -0.95, Math.PI + 0.95);
    path(base, [[-0.55, -0.42], [-0.45, -0.95], [0.45, -0.95], [0.55, -0.42]]);
    for (const y of [-1.15, -1.35]) path(base, [[-0.38, y], [0.38, y]]);
    path(accent, [[-0.35, 0.2], [-0.15, 0.55], [0, 0.2], [0.15, 0.55], [0.35, 0.2]]);
    for (let i = 0; i < 7; i++) {
      const a = (i / 6) * Math.PI;
      path(accent, [
        [Math.cos(a) * 1.25, 0.35 + Math.sin(a) * 1.25],
        [Math.cos(a) * 1.65, 0.35 + Math.sin(a) * 1.65],
      ]);
    }
  },
  // A planning board: three columns of cards.
  plan(base, accent) {
    [-2, -0.6, 0.8].forEach((x, column) => {
      rect(base, x, -1.4, 1.2, 2.8);
      path(base, [[x, 0.95], [x + 1.2, 0.95]]);
      for (let card = 0; card < 3 - column; card++) {
        rect(accent, x + 0.12, 0.35 - card * 0.6, 0.96, 0.42, 0.25);
      }
    });
  },
  // A browser wireframe and a phone beside it.
  design(base, accent) {
    rect(base, -2.1, -1.1, 3, 2.3);
    path(base, [[-2.1, 0.8], [0.9, 0.8]]);
    for (const x of [-1.9, -1.7, -1.5]) arc(base, x, 1, 0.05);
    rect(accent, -1.9, -0.1, 1.1, 0.7, 0.2);
    for (const y of [0.5, 0.25, 0]) path(accent, [[-0.55, y, 0.2], [0.65, y, 0.2]]);
    for (const x of [-1.9, -0.95, 0]) rect(accent, x, -0.9, 0.8, 0.55, 0.2);
    rect(base, 1.15, -1.4, 1, 2, 0.5);
    rect(accent, 1.3, -0.15, 0.7, 0.55, 0.6);
    for (const y of [-0.5, -0.75, -1]) path(accent, [[1.3, y, 0.6], [2, y, 0.6]]);
  },
  // An editor filling with indented code.
  build(base, accent) {
    rect(base, -2.1, -1.5, 4.2, 3);
    path(base, [[-2.1, 1.1], [2.1, 1.1]]);
    path(base, [[-1.6, 1.1], [-1.6, -1.5]]);
    const lines = [[0, 1.3], [1, 1.9], [2, 1.2], [2, 2.1], [1, 0.8], [1, 1.6], [0, 0.6]];
    lines.forEach(([indent, length], i) => {
      const y = 0.75 - i * 0.33;
      const x = -1.4 + indent * 0.35;
      path(base, [[-1.95, y], [-1.78, y]]);
      path(accent, [[x, y, 0.15], [x + length * 0.45, y, 0.15]]);
      path(accent, [[x + length * 0.45 + 0.15, y, 0.15], [x + length, y, 0.15]]);
    });
  },
  // A test run: every row ends up ticked.
  test(base, accent) {
    rect(base, -1.8, -1.6, 3.6, 3.2);
    for (let i = 0; i < 5; i++) {
      const y = 1.05 - i * 0.55;
      rect(base, -1.45, y - 0.17, 0.34, 0.34);
      path(base, [[-0.85, y], [1.4 - (i % 2) * 0.5, y]]);
      path(accent, [[-1.4, y, 0.2], [-1.3, y - 0.12, 0.2], [-1.02, y + 0.22, 0.2]]);
    }
  },
  // A rocket leaving the pad.
  deploy(base, accent) {
    path(base, [[-0.5, -0.7], [-0.5, 0.6], [-0.35, 1.2], [0, 1.75], [0.35, 1.2], [0.5, 0.6], [0.5, -0.7], [-0.5, -0.7]]);
    arc(base, 0, 0.45, 0.24);
    path(base, [[-0.5, 0], [-1.05, -0.75], [-1.05, -1.05], [-0.5, -0.7]]);
    path(base, [[0.5, 0], [1.05, -0.75], [1.05, -1.05], [0.5, -0.7]]);
    path(accent, [[-0.35, -0.8], [-0.18, -1.55], [0, -1.05], [0.18, -1.55], [0.35, -0.8]]);
    for (const x of [-1.6, -1.35, 1.35, 1.6]) path(accent, [[x, -1.6], [x, -0.6]]);
  },
  // A dashboard with a live signal.
  monitor(base, accent) {
    rect(base, -2.1, -1.3, 4.2, 2.6);
    for (const y of [-0.65, 0, 0.65]) path(base, [[-2.1, y], [2.1, y]]);
    path(base, [[-0.4, -1.3], [-0.55, -1.75], [0.55, -1.75], [0.4, -1.3]]);
    path(accent, [
      [-2, 0, 0.25], [-1.3, 0, 0.25], [-1.1, 0.35, 0.25], [-0.85, -0.55, 0.25],
      [-0.55, 0.95, 0.25], [-0.25, -0.15, 0.25], [0, 0, 0.25], [0.6, 0, 0.25],
      [0.8, 0.3, 0.25], [1.05, -0.35, 0.25], [1.25, 0, 0.25], [2, 0, 0.25],
    ]);
  },
  // Two arrows chasing each other: round again.
  iterate(base, accent) {
    for (const [from, into] of [[0.35, base], [Math.PI + 0.35, accent]] as const) {
      const to = from + Math.PI - 0.6;
      arc(into, 0, 0, 1.45, from, to);
      arc(into, 0, 0, 1.15, from, to);
      const tip: Point = [Math.cos(to + 0.35) * 1.3, Math.sin(to + 0.35) * 1.3];
      path(into, [
        [Math.cos(to) * 1.7, Math.sin(to) * 1.7],
        tip,
        [Math.cos(to) * 0.9, Math.sin(to) * 0.9],
        [Math.cos(to) * 1.7, Math.sin(to) * 1.7],
      ]);
    }
  },
};

export function glyphFor(stage: Stage["stage"]): Glyph {
  const glyph: Glyph = { base: [], accent: [] };
  DRAW[stage](glyph.base, glyph.accent);
  return glyph;
}
