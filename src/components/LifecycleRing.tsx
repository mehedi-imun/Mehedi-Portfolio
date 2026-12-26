import { STAGES } from "@/lib/lifecycle";

/*
 * The whole cycle as one instrument round the portrait. The dial sits behind the
 * photo, so no line ever crosses it; the labels run down the two sides,
 * clockwise from the top right. Decorative; the hero text says the same.
 *
 * Coordinates are percentages of the portrait's width, with the box 47:56.
 */
const RADIUS = 58;
const CENTRE_Y = 47;
const HEIGHT = (56 / 47) * 100;

// Four a side, none at the top or bottom where the head and arms are.
const NODES = [36, 72, 108, 144, 216, 252, 288, 324].map((degrees) => {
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

function Dial() {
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
      {/* The signal that goes round the cycle. */}
      <circle
        {...circle(RADIUS)}
        pathLength={100}
        stroke="var(--brand)"
        strokeWidth="0.7"
        strokeLinecap="round"
        strokeDasharray="14 86"
        className="animate-[cycle-run_9s_linear_infinite] motion-reduce:animate-none"
      />
      {NODES.map((node) => (
        <g key={`${node.x}-${node.y}`}>
          <circle cx={node.x} cy={node.y} r="1.7" fill="var(--background)" stroke="var(--brand)" strokeWidth="0.3" />
          <circle cx={node.x} cy={node.y} r="0.6" fill="var(--brand)" />
        </g>
      ))}
    </svg>
  );
}

function Labels() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden sm:block lg:hidden xl:block">
      {STAGES.map(({ stage }, i) => {
        const node = NODES[i];
        return (
          <span
            key={stage}
            className={`absolute z-10 flex -translate-y-1/2 items-center gap-2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground ${node.right ? "" : "-translate-x-full flex-row-reverse"}`}
            style={{
              left: `${node.x + (node.right ? 4 : -4)}%`,
              top: `${(node.y / HEIGHT) * 100}%`,
            }}
          >
            <span className="text-brand">{String(i + 1).padStart(2, "0")}</span>
            {stage}
          </span>
        );
      })}
    </div>
  );
}

const LifecycleRing = { Dial, Labels };
export default LifecycleRing;
