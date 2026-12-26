import * as THREE from "three";
import { STAGES } from "@/lib/lifecycle";

export const BRAND = "#ff914d";
export const COOL = "#6ea8ff";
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
export const live = { progress: 0 };

/* Seeded, so the scene is the same on every visit and render stays pure. */
export function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}
