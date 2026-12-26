"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { lifecycleProgress } from "@/components/lifecycle/progress";
import { play, soundOn, subscribeSound } from "@/lib/sound";

/* Sections already heard on this visit; the hero is where everyone starts. */
const heard = new Set<number>([0]);

/* Ties the sounds to what happens on screen. Mounted once, in the layout: the
 * header renders its button twice, so the listeners cannot live there.
 * The blog is for reading and stays silent. A section is heard once per visit,
 * and only when the visitor stops on it, not while scrolling past. */
export default function SoundEffects() {
  const on = useSyncExternalStore(subscribeSound, soundOn, () => false);
  const pathname = usePathname();
  const previous = useRef(pathname);
  const quiet = pathname.startsWith("/blog");

  useEffect(() => {
    if (previous.current !== pathname && !quiet) play("page");
    previous.current = pathname;
  }, [pathname, quiet]);

  useEffect(() => {
    if (!on || quiet) return;
    let settle = 0;

    const click = (event: MouseEvent) => {
      const element = (event.target as Element).closest?.("a, button, summary");
      if (!element || element.closest("[data-sound=none]")) return;
      // Left of the screen sounds left, right sounds right.
      play("click", { pan: (event.clientX / window.innerWidth) * 1.2 - 0.6 });
    };
    const scroll = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        if (!document.getElementById("services")) return;
        const stage = Math.floor(lifecycleProgress() + 0.02);
        if (heard.has(stage)) return;
        heard.add(stage);
        play("stage", { step: stage, pan: 0.25 });
      }, 260);
    };

    document.addEventListener("click", click);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.clearTimeout(settle);
      document.removeEventListener("click", click);
      window.removeEventListener("scroll", scroll);
    };
  }, [on, quiet]);

  return null;
}
