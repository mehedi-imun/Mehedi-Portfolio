import { STAGES } from "@/lib/lifecycle";

/*
 * A short boot sequence each time the home page is loaded: the eight agents
 * coming online, in a small corner pill. It sits beside the page and never over it,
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
        className="boot items-center gap-3 rounded-full border border-border bg-card/90 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground shadow-2xl backdrop-blur-md"
      >
        <span className="text-brand">Agents online</span>
        <span className="flex gap-1">
          {STAGES.map(({ stage }, i) => (
            <span
              key={stage}
              className="boot-line h-1.5 w-1.5 rounded-full bg-brand"
              style={{ animationDelay: `${150 + i * 150}ms` }}
            />
          ))}
        </span>
      </div>
    </>
  );
}
