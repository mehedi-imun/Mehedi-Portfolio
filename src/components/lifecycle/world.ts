import * as THREE from "three";
import { STAGES } from "@/lib/lifecycle";

export const BRAND = "#ff914d";
/* Silver with a trace of blue: the orange is the only colour that speaks. */
export const COOL = "#9fb2d4";
export const LAST = STAGES.length - 1;

export const NODES = STAGES.map(
  (_, i) =>
    new THREE.Vector3(
      Math.sin(i * 1.7) * 2.2,
      Math.cos(i * 1.15) * 1.3,
      -i * 7,
    ),
);
export const PATH = new THREE.CatmullRomCurve3(NODES, false, "centripetal");

/* Scroll position round the cycle, smoothed once a frame and read by all. */
export const live = { progress: 0, speed: 0 };

/* 0 over the hero, 1 once the first section is on its way. */
export function shown() {
  const t = Math.min(1, Math.max(0, (live.progress - 0.02) / 0.6));
  return t * t * (3 - 2 * t);
}

/* Seeded, so the scene is the same on every visit and render stays pure. */
export function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}
