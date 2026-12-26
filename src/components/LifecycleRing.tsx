"use client";

import { useEffect, useState, type ReactNode } from "react";
import { STAGES } from "@/lib/lifecycle";
import { play } from "@/lib/sound";

/*
 * The whole cycle as one instrument round the portrait. The dial sits behind the
 * photo, so no line ever crosses it; the labels run down the two sides,
 * clockwise from the top right. It steps round on its own, saying under the
 * portrait what each stage takes; hovering holds it, and any stage can be picked.
 *
 * Coordinates are percentages of the portrait's width, with the box 47:56.
 */
const RADIUS = 58;
const CENTRE_Y = 47;
const HEIGHT = (56 / 47) * 100;

// Four a side, none at the top or bottom where the head and arms are.
const ANGLES = [36, 72, 108, 144, 216, 252, 288, 324];

const NODES = ANGLES.map((degrees) => {
  const angle = ((degrees - 90) * Math.PI) / 180;
  return {
    x: 50 + Math.cos(angle) * RADIUS,
    y: CENTRE_Y + Math.sin(angle) * RADIUS,
    right: degrees < 180,
  };
});

function circle(r: number) {
  return { cx: 50, cy: CENTRE_Y, r };
}

const spin =
  "origin-[50px_47px] motion-reduce:animate-none animate-[spin_90s_linear_infinite]";

/* step only ever grows, so the signal always travels forwards. */
function Dial({ step }: { step: number }) {
  const active = step % STAGES.length;
  // A circle starts at 3 o'clock; the 10% arc is centred on the node.
  const turn = ANGLES[active] - 108 + Math.floor(step / STAGES.length) * 360;
  return (
    <svg
      aria-hidden
      viewBox={`0 0 100 ${HEIGHT}`}
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      fill="none"
    >
      {/* Tick scale, turning slowly. */}
      <circle
        {...circle(RADIUS + 5)}
        pathLength={120}
        stroke="var(--foreground)"
        strokeOpacity="0.22"
        strokeWidth="1.6"
        strokeDasharray="0.12 0.88"
        className={spin}
      />
      <circle {...circle(RADIUS)} stroke="var(--foreground)" strokeOpacity="0.14" strokeWidth="0.25" />
      <circle
        {...circle(RADIUS - 8)}
        stroke="var(--brand)"
        strokeOpacity="0.28"
        strokeWidth="0.25"
        strokeDasharray="0.6 1.8"
        className={`${spin} [animation-direction:reverse]`}
      />
      {/* The signal, travelling to the stage in focus. */}
      <circle
        {...circle(RADIUS)}
        pathLength={100}
        stroke="var(--brand)"
        strokeWidth="0.8"
        strokeLinecap="round"
        strokeDasharray="10 90"
        className="origin-[50px_47px] transition-transform duration-1000 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
        style={{ transform: `rotate(${turn}deg)` }}
      />
      {NODES.map((node, i) => (
        <g key={STAGES[i].id}>
          <circle
            cx={node.x}
            cy={node.y}
            r="4"
            fill="var(--brand)"
            className={`transition-opacity duration-700 ${i === active ? "opacity-25" : "opacity-0"}`}
          />
          <circle cx={node.x} cy={node.y} r="1.7" fill="var(--background)" stroke="var(--brand)" strokeWidth="0.3" />
          <circle cx={node.x} cy={node.y} r={i === active ? 1.1 : 0.6} fill="var(--brand)" />
        </g>
      ))}
    </svg>
  );
}

function Labels({ active, pick }: { active: number; pick: (i: number) => void }) {
  return (
    // A mouse shortcut only: the buttons under the portrait are the real control.
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden sm:block lg:hidden xl:block">
      {STAGES.map(({ stage }, i) => {
        const node = NODES[i];
        return (
          <button
            key={stage}
            type="button"
            tabIndex={-1}
            data-sound="none"
            onClick={() => pick(i)}
            className={`pointer-events-auto absolute z-10 flex -translate-y-1/2 items-center gap-2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.2em] transition-colors duration-500 hover:text-foreground ${i === active ? "text-foreground" : "text-muted-foreground"} ${node.right ? "" : "-translate-x-full flex-row-reverse"}`}
            style={{
              left: `${node.x + (node.right ? 4 : -4)}%`,
              top: `${(node.y / HEIGHT) * 100}%`,
            }}
          >
            <span className="text-brand">{String(i + 1).padStart(2, "0")}</span>
            {stage}
          </button>
        );
      })}
    </div>
  );
}

export default function LifecycleRing({ children }: { children: ReactNode }) {
  const [step, setStep] = useState(0);
  const [held, setHeld] = useState(false);
  const active = step % STAGES.length;
  const { stage, meaning, craft } = STAGES[active];
  const pick = (i: number) => {
    play("stage", { step: i, pan: 0.35 });
    setStep((now) => now + ((i - (now % STAGES.length) + STAGES.length) % STAGES.length));
  };

  useEffect(() => {
    if (held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setStep((now) => now + 1), 3200);
    return () => window.clearInterval(timer);
  }, [held]);

  return (
    <div
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div className="relative aspect-[47/56] w-full">
        {/* Lit from behind, so a dark shirt still separates from the page. */}
        <div
          aria-hidden
          className="absolute inset-x-[6%] bottom-[8%] top-[10%] rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--brand)_55%,transparent),transparent_68%)] blur-2xl"
        />
        <Dial step={step} />
        {children}
        <Labels active={active} pick={pick} />
      </div>

      <div className="relative mt-5 text-center">
        <p
          key={stage}
          className="animate-rise-in font-mono text-[11px] uppercase tracking-[0.2em]"
        >
          <span className="text-brand">
            {String(active + 1).padStart(2, "0")} {stage}
          </span>
          <span className="mt-1.5 block font-sans text-base normal-case tracking-normal text-foreground">
            {meaning}
          </span>
          <span className="mt-1 block normal-case tracking-[0.06em] text-muted-foreground">
            {craft}
          </span>
        </p>
        <div role="group" aria-label="Life cycle stages" className="mt-2 flex justify-center">
          {STAGES.map((item, i) => (
            <button
              key={item.id}
              type="button"
              data-sound="none"
              aria-label={item.stage}
              aria-pressed={i === active}
              onClick={() => pick(i)}
              className="group flex h-6 min-w-6 items-center justify-center"
            >
              <span className={`h-1 rounded-full transition-all duration-500 ${i === active ? "w-5 bg-brand" : "w-1.5 bg-foreground/25 group-hover:bg-foreground/60"}`} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
