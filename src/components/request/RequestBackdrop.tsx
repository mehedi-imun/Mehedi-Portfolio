"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";

/* three.js is fetched only by visitors who will actually see it move. */
const RequestScene = dynamic(() => import("./RequestScene"), { ssr: false });

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

let webgl: boolean | undefined;
function canRender() {
  webgl ??= Boolean(document.createElement("canvas").getContext("webgl2"));
  return webgl && !window.matchMedia(QUERY).matches;
}

export default function RequestBackdrop() {
  const enabled = useSyncExternalStore(subscribe, canRender, () => false);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 opacity-55 lg:opacity-100"
    >
      {enabled ? <RequestScene /> : null}
      {/* Keeps the text column readable over the scene. */}
      <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/35 to-transparent" />
    </div>
  );
}
