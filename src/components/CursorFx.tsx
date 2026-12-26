"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const TARGETS = "a, button, [role=option], summary";
const MAGNETS = "[data-slot=button], [data-magnetic]";

/*
 * A ring that trails the pointer and swells over anything clickable, plus a
 * slight magnetic pull on buttons. The system cursor stays. Mouse only, and off
 * entirely with reduced motion.
 */
export default function CursorFx() {
  const ring = useRef<HTMLDivElement>(null);
  // The blog is for reading: no ring or magnetic pull there.
  const reading = usePathname().startsWith("/blog");

  useEffect(() => {
    const element = ring.current;
    const allowed = window.matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!element || !allowed.matches || reading) return;

    const goal = { x: -100, y: -100 };
    const at = { x: -100, y: -100 };
    let frame = 0;
    let magnet: HTMLElement | null = null;

    const release = () => {
      if (magnet) magnet.style.translate = "";
      magnet = null;
    };

    const tick = () => {
      at.x += (goal.x - at.x) * 0.2;
      at.y += (goal.y - at.y) * 0.2;
      element.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`;
      frame =
        Math.abs(goal.x - at.x) + Math.abs(goal.y - at.y) > 0.2
          ? requestAnimationFrame(tick)
          : 0;
    };

    const move = (event: PointerEvent) => {
      goal.x = event.clientX;
      goal.y = event.clientY;
      element.style.opacity = "1";
      frame ||= requestAnimationFrame(tick);

      const target = event.target as Element;
      element.toggleAttribute("data-over", Boolean(target.closest(TARGETS)));

      const next = target.closest<HTMLElement>(MAGNETS);
      if (next !== magnet) release();
      magnet = next;
      if (magnet) {
        const box = magnet.getBoundingClientRect();
        const dx = event.clientX - (box.left + box.width / 2);
        const dy = event.clientY - (box.top + box.height / 2);
        magnet.style.translate = `${dx * 0.12}px ${dy * 0.2}px`;
      }
    };
    const leave = () => {
      element.style.opacity = "0";
      release();
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      release();
      element.style.opacity = "0";
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [reading]);

  return (
    <div
      ref={ring}
      aria-hidden
      className="group pointer-events-none fixed left-0 top-0 z-[100] opacity-0"
    >
      <span className="absolute -left-4 -top-4 h-8 w-8 rounded-full border border-brand/70 transition-[scale,background-color] duration-200 group-data-[over]:scale-150 group-data-[over]:bg-brand/10" />
    </div>
  );
}
