import { STAGES } from "@/lib/lifecycle";

/*
 * A short boot sequence each time the home page is loaded: the eight agents
 * coming online, in a corner card. It sits beside the page and never over it,
 * so nothing waits for it. Server rendered and hidden by default; this script,
 * run before first paint, turns it on.
 */
const SCRIPT = `try{var d=document.documentElement;
if(location.pathname==="/"&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
d.setAttribute("data-boot","");
setTimeout(function(){d.removeAttribute("data-boot")},3200)}}catch(e){}`;

export default function BootIntro() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
      <div
        aria-hidden
        className="boot w-[22rem] rounded-2xl border border-border bg-card/90 p-4 font-mono text-[10px] uppercase tracking-[0.18em] shadow-2xl backdrop-blur-md"
      >
        <p className="text-brand">Agents coming online</p>
        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
          {STAGES.map(({ stage, agent }, i) => (
            <li
              key={stage}
              className="boot-line truncate text-muted-foreground"
              style={{ animationDelay: `${150 + i * 150}ms` }}
            >
              <span className="text-brand">✓</span> {agent.name}
            </li>
          ))}
        </ul>
        <div className="mt-3 h-px w-full bg-border">
          <div className="boot-bar h-px bg-brand" />
        </div>
      </div>
    </>
  );
}
