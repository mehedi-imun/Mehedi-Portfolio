"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";

/* three.js is fetched only by visitors who will actually see it move. */
const LifecycleScene = dynamic(() => import("./LifecycleScene"), { ssr: false });

const QUERY = "(prefers-reduced-motion: reduce)";

/* Set once the page has loaded and the main thread is free, so the scene
 * never competes with the first paint. */
let idle = false;

function subscribe(onChange: () => void) {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onChange);

  let timer: number | undefined;
  const start = () => {
    idle = true;
    onChange();
  };
  /* Phones wait for the first touch or scroll: the first screen there is the
   * portrait, and the scene is heavy work for a small CPU. */
  const gestures = ["pointerdown", "scroll"] as const;
  const ready = () => {
    if (window.innerWidth >= 768 || window.scrollY > 0) {
      timer = window.setTimeout(start, 600);
      return;
    }
    for (const type of gestures) {
      window.addEventListener(type, start, { once: true, passive: true });
    }
  };
  if (document.readyState === "complete") ready();
  else window.addEventListener("load", ready, { once: true });

  return () => {
    query.removeEventListener("change", onChange);
    window.removeEventListener("load", ready);
    for (const type of gestures) window.removeEventListener(type, start);
    window.clearTimeout(timer);
  };
}

let webgl: boolean | undefined;
function canRender() {
  webgl ??= Boolean(document.createElement("canvas").getContext("webgl2"));
  return idle && webgl && !window.matchMedia(QUERY).matches;
}

export default function LifecycleBackdrop() {
  const enabled = useSyncExternalStore(subscribe, canRender, () => false);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 opacity-55 lg:opacity-100"
    >
      {enabled ? (
        <div className="absolute inset-0 animate-[portrait-fallback_1.6s_ease-out_both]">
          <LifecycleScene />
        </div>
      ) : null}
      {/* Keeps the text column readable over the scene. Phones have no side
          column, and the gradient only dimmed everything there. */}
      <div className="absolute inset-0 hidden bg-gradient-to-r lg:block from-background/80 via-background/35 to-transparent" />
      {/* Vignette, so the scene sinks into the page at its edges. */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_65%_50%,transparent_45%,var(--background)_100%)]" />
    </div>
  );
}
