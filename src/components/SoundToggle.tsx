"use client";

import { Volume2, VolumeX } from "lucide-react";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { setSound, soundOn, subscribeSound } from "@/lib/sound";

export default function SoundToggle() {
  const on = useSyncExternalStore(subscribeSound, soundOn, () => false);
  const Icon = on ? Volume2 : VolumeX;
  // No sound on the blog, so no button for it there.
  if (usePathname().startsWith("/blog")) return null;

  return (
    <button
      type="button"
      data-sound="none"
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
