/*
 * One small drawing per service, showing the thing it does. Decorative: the
 * card text says it in words. Motion is set in globals.css (.demo).
 */
const line = "stroke-foreground/25";
const faint = "fill-foreground/10";
const text = "fill-muted-foreground font-mono text-[9px] uppercase tracking-[0.12em]";
const delay = (seconds: number) => ({ animationDelay: `${seconds}s` });

function Node({ x, label }: { x: number; label: string }) {
  return (
    <g>
      <rect x={x} y={22} width={56} height={26} rx={7} className={`${line} fill-background`} />
      <text x={x + 28} y={38} textAnchor="middle" className={text}>
        {label}
      </text>
    </g>
  );
}

/* A dot running along the wire behind the nodes. */
function Flow({ labels }: { labels: [string, string, string] }) {
  return (
    <>
      <path d="M36 35H244" className={line} strokeDasharray="3 4" />
      {[0, 0.6, 1.2].map((d) => (
        <circle key={d} cx={38} cy={35} r={3} className="demo-travel fill-brand" style={delay(-d)} />
      ))}
      {labels.map((label, i) => (
        <Node key={label} x={8 + i * 104} label={label} />
      ))}
    </>
  );
}

const DEMOS: Record<string, React.ReactNode> = {
  // Full stack: a browser window building itself, block by block.
  "01": (
    <>
      <rect x={60} y={4} width={160} height={62} rx={7} className={line} />
      <path d="M60 16H220" className={line} />
      {[70, 78, 86].map((x) => (
        <circle key={x} cx={x} cy={10} r={2} className={faint} />
      ))}
      <rect x={68} y={23} width={40} height={36} rx={4} className={`demo-blink ${faint}`} />
      <rect x={116} y={23} width={96} height={10} rx={4} className="demo-blink fill-brand" style={delay(0.25)} />
      <rect x={116} y={38} width={96} height={8} rx={4} className={`demo-blink ${faint}`} style={delay(0.5)} />
      <rect x={116} y={51} width={60} height={8} rx={4} className={`demo-blink ${faint}`} style={delay(0.75)} />
    </>
  ),
  // Apps: two phones, screens swiping inside them.
  "02": (
    <>
      {[84, 148].map((x, phone) => (
        <g key={x}>
          <clipPath id={`phone-${phone}`}>
            <rect x={x + 4} y={8} width={40} height={54} rx={4} />
          </clipPath>
          <rect x={x} y={2} width={48} height={66} rx={10} className={line} />
          <g clipPath={`url(#phone-${phone})`}>
            <g className="demo-slide" style={delay(phone * 0.3)}>
              {[0, 48].map((page) => (
                <g key={page} transform={`translate(${page} 0)`}>
                  <rect x={x + 8} y={12} width={32} height={18} rx={4} className={page ? faint : "fill-brand"} />
                  <rect x={x + 8} y={35} width={32} height={6} rx={3} className={faint} />
                  <rect x={x + 8} y={45} width={22} height={6} rx={3} className={faint} />
                </g>
              ))}
            </g>
          </g>
        </g>
      ))}
    </>
  ),
  // APIs: a request travelling from client to database.
  "03": <Flow labels={["client", "api", "db"]} />,
  // RAG: a question pulls the relevant documents, which become the answer.
  "04": (
    <>
      <circle cx={34} cy={35} r={13} className={line} />
      <text x={34} y={39} textAnchor="middle" className="fill-brand text-sm font-semibold">
        ?
      </text>
      <path d="M50 35H100M178 35H218" className={line} strokeDasharray="3 4" />
      {[8, 28, 48].map((y, i) => (
        <rect
          key={y}
          x={106}
          y={y}
          width={66}
          height={14}
          rx={4}
          className={`demo-blink ${i === 1 ? "fill-brand" : "fill-brand/40"}`}
          style={delay(i * 0.3)}
        />
      ))}
      <rect x={222} y={19} width={50} height={32} rx={8} className={`${line} fill-background`} />
      {[28, 36, 44].map((y, i) => (
        <rect key={y} x={230} y={y - 2} width={i === 2 ? 20 : 34} height={3} rx={1.5} className="demo-blink fill-foreground/50" style={delay(0.9 + i * 0.2)} />
      ))}
    </>
  ),
  // Deployment: a push moving through the pipeline.
  "05": <Flow labels={["build", "test", "ship"]} />,
};

export default function ServiceDemo({ index }: { index: string }) {
  return (
    <svg aria-hidden viewBox="0 0 280 70" fill="none" className="demo mt-6 h-[70px] w-full max-w-[280px]">
      {DEMOS[index]}
    </svg>
  );
}
