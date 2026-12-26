import { Container } from "@/components/ui/section";

/* The opening of an inner page: same voice as the home hero, on a faint grid. */
export default function PageHero({
  eyebrow,
  title,
  accent,
  lead,
  children,
}: {
  eyebrow: string;
  title: string;
  /** Last words of the heading, set in the brand gradient. */
  accent: string;
  lead: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="relative overflow-hidden pt-36 pb-14 md:pt-44 md:pb-20">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:56px_56px] opacity-40 [mask-image:radial-gradient(ellipse_70%_80%_at_30%_0%,black,transparent)]"
      />
      <Container>
        <p className="animate-rise-in font-mono text-xs uppercase tracking-[0.28em] text-brand">
          {eyebrow}
        </p>
        <h1
          className="animate-rise-in mt-6 max-w-5xl text-[clamp(2.5rem,7vw,5.5rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-balance"
          style={{ animationDelay: "100ms" }}
        >
          {title}{" "}
          <span className="bg-gradient-to-r from-brand via-[#ffc99c] to-brand bg-clip-text text-transparent">
            {accent}
          </span>
        </h1>
        <p
          className="animate-rise-in mt-7 max-w-2xl text-lg leading-relaxed text-muted-foreground"
          style={{ animationDelay: "200ms" }}
        >
          {lead}
        </p>
        {children}
      </Container>
    </header>
  );
}
