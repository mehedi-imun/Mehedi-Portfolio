"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/* Eases wheel scrolling so the 3D camera moves with weight. Off when the
 * visitor asks for reduced motion; touch scrolling stays native. */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.1, anchors: true });
    return () => lenis.destroy();
  }, []);

  return null;
}
