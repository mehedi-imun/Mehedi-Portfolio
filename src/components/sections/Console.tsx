import Terminal from "@/components/Terminal";
import { Reveal } from "@/components/ui/reveal";
import { Section, SectionHeading } from "@/components/ui/section";
import type { TerminalContext } from "@/lib/terminal-commands";

export default function Console({ context }: { context: TerminalContext }) {
  return (
    <Section aria-labelledby="console-heading">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <Reveal>
          <SectionHeading
            id="console-heading"
            eyebrow="Console"
            title="Query me directly"
            lead="This is a real shell over this site's content. Try whoami, ls projects, or help."
          />
        </Reveal>
        <Reveal delay={0.1}>
          <Terminal context={context} />
        </Reveal>
      </div>
    </Section>
  );
}
