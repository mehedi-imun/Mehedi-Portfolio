import ToolGrid from "@/components/ToolGrid";
import { Reveal } from "@/components/ui/reveal";
import { Section, SectionHeading } from "@/components/ui/section";

export default function Tools() {
  return (
    <Section id="tools" aria-labelledby="tools-heading">
      <Reveal>
        <SectionHeading
          id="tools-heading"
          index="05"
          eyebrow="Toolkit"
          title="Tools & Technologies"
          lead="What I reach for, layer by layer. Pick a project to see what it actually runs on."
          className="mb-12"
        />
      </Reveal>
      <Reveal delay={0.1}>
        <ToolGrid />
      </Reveal>
    </Section>
  );
}
