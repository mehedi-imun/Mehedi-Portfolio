"use client";

import { useEffect, useState } from "react";
import { STAGES } from "@/lib/lifecycle";
import { cn } from "@/lib/utils";
import { lifecycleProgress } from "./progress";

/*
 * The life cycle, as navigation. It shows which stage you are in and jumps to
 * any of them. Only on screens wide enough to have a margin for it.
 */
export default function StageRail() {
  const [active, setActive] = useState(0);
  // The hero has its own ring, so the rail waits until it is scrolled past.
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const sync = () => {
      setActive(Math.floor(lifecycleProgress() + 0.02));
      setShown(window.scrollY > window.innerHeight * 0.5);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  return (
    <nav
      aria-label="Page sections"
      className={cn(
        "fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 transition-[opacity,visibility] duration-500 min-[1400px]:block",
        !shown && "invisible opacity-0",
      )}
    >
      <ol className="flex flex-col items-end">
        {STAGES.map((span, i) => (
          <li key={span.id}>
            <a
              href={`#${span.id}`}
              aria-current={i === active ? "location" : undefined}
              className="group flex items-center gap-3 py-2 focus-visible:outline-2 focus-visible:outline-brand"
            >
              <span className="pointer-events-none whitespace-nowrap rounded-md border border-border bg-background/90 px-2 py-1 font-mono text-[11px] uppercase tracking-[0.18em] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {span.label} <span className="text-brand">· {span.stage}</span>
              </span>
              <span
                aria-hidden
                className={cn(
                  "h-px transition-all duration-300",
                  i === active
                    ? "w-8 bg-brand shadow-[0_0_10px_var(--brand)]"
                    : i < active
                      ? "w-4 bg-brand/50"
                      : "w-4 bg-foreground/30",
                )}
              />
              <span className="sr-only">{span.label}</span>
            </a>
          </li>
        ))}
      </ol>
      <p
        aria-hidden
        className="mt-6 text-right font-mono text-[10px] uppercase leading-relaxed tracking-[0.18em] text-muted-foreground"
      >
        <span className="text-brand">{String(active + 1).padStart(2, "0")}</span>
        /{String(STAGES.length).padStart(2, "0")}
        <br />
        {STAGES[active]?.stage}
      </p>
      {/* What the scene behind the page is showing right now. */}
      <p className="ml-auto mt-3 w-20 text-right text-[11px] leading-snug text-muted-foreground">
        {STAGES[active]?.meaning}
      </p>
    </nav>
  );
}
