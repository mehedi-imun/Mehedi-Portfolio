import { STAGES } from "@/lib/lifecycle";

/*
 * The whole cycle in one look, drawn round the portrait: eight stages and a
 * signal that keeps going round. Decorative; the hero text says the same.
 */
export default function LifecycleRing() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full overflow-visible"
        fill="none"
        stroke="var(--brand)"
      >
        <ellipse cx="50" cy="48" rx="47" ry="44" strokeOpacity="0.3" vectorEffect="non-scaling-stroke" strokeDasharray="3 5" />
        <ellipse
          cx="50"
          cy="48"
          rx="47"
          ry="44"
          pathLength="100"
          strokeWidth="0.6"
          strokeLinecap="round"
          strokeDasharray="12 88"
          className="animate-[cycle-run_9s_linear_infinite] motion-reduce:animate-none"
        />
      </svg>
      {STAGES.map(({ stage }, i) => {
        // Clockwise from the top.
        const angle = (i / STAGES.length) * Math.PI * 2 - Math.PI / 2;
        return (
          <span
            key={stage}
            className="absolute z-10 hidden -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-border bg-background/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] backdrop-blur-md sm:block"
            style={{
              left: `${50 + Math.cos(angle) * 47}%`,
              top: `${48 + Math.sin(angle) * 44}%`,
            }}
          >
            <span className="text-brand">{i + 1}</span> {stage}
          </span>
        );
      })}
    </div>
  );
}
