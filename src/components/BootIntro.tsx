import { STAGES } from "@/lib/lifecycle";

/*
 * A two second boot sequence, on the first visit to the home page only. It is
 * server rendered and hidden by default; this script, run before first paint,
 * turns it on. So a return visit never flashes it, and without JavaScript it
 * does not exist. CSS alone takes it away; any key or tap skips it.
 */
const SCRIPT = `try{var d=document.documentElement;
if(location.pathname==="/"&&!localStorage.getItem("booted")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
localStorage.setItem("booted","1");d.setAttribute("data-boot","");
var done=function(){d.removeAttribute("data-boot")};
addEventListener("keydown",done,{once:true});addEventListener("pointerdown",done,{once:true});
setTimeout(done,2200)}}catch(e){}`;

export default function BootIntro() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
      <div aria-hidden className="boot">
        <div className="w-[min(22rem,80vw)] font-mono text-xs uppercase tracking-[0.24em]">
          <p className="text-brand">Booting the lifecycle</p>
          <ul className="mt-5 space-y-1.5">
            {STAGES.map(({ stage, agent }, i) => (
              <li
                key={stage}
                className="boot-line flex justify-between gap-4 text-muted-foreground"
                style={{ animationDelay: `${120 + i * 140}ms` }}
              >
                <span>{stage}</span>
                <span className="text-foreground/80">{agent.name} ✓</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 h-px w-full bg-border">
            <div className="boot-bar h-px bg-brand" />
          </div>
          <p className="mt-3 text-[10px] text-muted-foreground">Press any key to skip</p>
        </div>
      </div>
    </>
  );
}
