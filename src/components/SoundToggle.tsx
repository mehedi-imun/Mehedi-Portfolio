"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";
import { play, setSound, soundOn, subscribeSound } from "@/lib/sound";
import { lifecycleProgress } from "@/components/lifecycle/progress";

export default function SoundToggle() {
  const on = useSyncExternalStore(subscribeSound, soundOn, () => false);

  useEffect(() => {
    if (!on) return;
    let last: Element | null = null;
    let stage = Math.floor(lifecycleProgress());
    const target = (event: Event) =>
      (event.target as Element).closest?.("a, button, summary") ?? null;
    const over = (event: PointerEvent) => {
      const element = target(event);
      if (element && element !== last && event.pointerType === "mouse") play("hover");
      last = element;
    };
    const click = (event: MouseEvent) => {
      if (target(event)) play("click");
    };
    // A soft note on reaching the next stage of the life cycle.
    const scroll = () => {
      if (!document.getElementById("services")) return;
      const next = Math.floor(lifecycleProgress() + 0.02);
      if (next !== stage) play("stage");
      stage = next;
    };
    document.addEventListener("pointerover", over);
    document.addEventListener("click", click);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      document.removeEventListener("pointerover", over);
      document.removeEventListener("click", click);
      window.removeEventListener("scroll", scroll);
    };
  }, [on]);

  const Icon = on ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label="Interface sounds"
      title={on ? "Turn sounds off" : "Turn sounds on"}
      onClick={() => setSound(!on)}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-brand hover:text-brand aria-pressed:border-brand aria-pressed:text-brand"
    >
      <Icon aria-hidden className="h-4 w-4" />
    </button>
  );
}
