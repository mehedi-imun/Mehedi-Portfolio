"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { STAGES } from "@/lib/lifecycle";
import { audible, play, soundOn, subscribeSound, unlock } from "@/lib/sound";

/* When each section was last heard, so going back and forth stays quiet. */
const heard = new Map<number, number>();
const COOLDOWN = 4_000;

/* Ties the sounds to what happens on screen. Mounted once, in the layout: the
 * header renders its button twice, so the listeners cannot live there.
 * The blog is for reading and stays silent. A section sounds as its heading
 * comes on screen, the same moment its words start to rise. */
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
    const click = (event: MouseEvent) => {
      const element = (event.target as Element).closest?.("a, button, summary");
      if (!element || element.closest("[data-sound=none]")) return;
      // Left of the screen sounds left, right sounds right.
      play("click", { pan: (event.clientX / window.innerWidth) * 1.2 - 0.6 });
    };
    // Same edge as SplitWords uses, so sound and motion start together.
    const seen = new WeakSet<Element>();
    const stages = new Map<Element, number>();
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          // The first report is where the page already was, not an arrival.
          const first = !seen.has(target);
          seen.add(target);
          const stage = stages.get(target)!;
          const now = performance.now();
          if (first || !isIntersecting || !audible()) continue;
          if (now - (heard.get(stage) ?? -COOLDOWN) < COOLDOWN) continue;
          heard.set(stage, now);
          play("stage", { step: stage, pan: 0.2 });
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    STAGES.forEach(({ id }, stage) => {
      const heading = stage > 0 && document.querySelector(`#${id} h2`);
      if (!heading) return;
      stages.set(heading, stage);
      watcher.observe(heading);
    });

    document.addEventListener("pointerdown", unlock);
    document.addEventListener("keydown", unlock);
    document.addEventListener("click", click);
    return () => {
      watcher.disconnect();
      document.removeEventListener("pointerdown", unlock);
      document.removeEventListener("keydown", unlock);
      document.removeEventListener("click", click);
    };
  }, [on, quiet, pathname]);

  return null;
}
