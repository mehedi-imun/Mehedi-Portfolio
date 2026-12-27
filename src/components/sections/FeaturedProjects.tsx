import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { Section, SectionHeading } from "@/components/ui/section";
import { coverGradient } from "@/lib/content";
import { featuredProjects } from "@/lib/projects";

export default function FeaturedProjects() {
  // An empty grid under a heading reads as broken, so omit the whole section.
  if (featuredProjects.length === 0) return null;

  return (
    <Section id="projects" aria-labelledby="projects-heading">
      <Reveal>
        <div className="mb-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            id="projects-heading"
            index="03"
            eyebrow="Selected work"
            title="Featured Projects"
            lead="Products in production, each with a full case study."
          />
          <Button variant="outline" asChild className="shrink-0">
            <Link href="/projects">View All Projects</Link>
          </Button>
        </div>
      </Reveal>

      {/* Each case pins a little lower than the last, so they stack like a
          deck as you scroll. Pinning only where a whole card fits on screen. */}
      <ol className="space-y-8 lg:space-y-16">
        {featuredProjects.map((project, index) => (
          <li
            key={project.slug}
            className="scroll-card lg:[@media(min-height:720px)]:sticky"
            style={{ top: `${9 + index * 1.25}rem` }}
          >
            <article className="group grid overflow-hidden rounded-2xl border border-border bg-card max-lg:bg-card/88 shadow-[0_-20px_60px_-30px_rgb(0_0_0/0.9)] lg:min-h-[26rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
              <div className="flex flex-col p-7 md:p-10">
                <p className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
                  <span className="text-brand">{project.category}</span>
                  <span aria-hidden>
                    {String(index + 1).padStart(2, "0")} /{" "}
                    {String(featuredProjects.length).padStart(2, "0")}
                  </span>
                </p>
                <h3 className="mt-6 text-3xl font-semibold tracking-tight md:text-5xl">
                  {project.title}
                </h3>
                <p className="mt-4 text-muted-foreground">{project.excerpt}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-border px-3 py-1 font-mono text-xs text-muted-foreground"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-wrap gap-3 pt-8">
                  <Button asChild className="rounded-full px-6">
                    <Link href={`/projects/${project.slug}`}>
                      Read case study
                    </Link>
                  </Button>
                  {project.liveUrl ? (
                    <Button
                      variant="outline"
                      asChild
                      className="rounded-full px-6"
                    >
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Visit live
                      </a>
                    </Button>
                  ) : null}
                </div>
              </div>
              {/* Decorative duplicate of the case study link above. */}
              <Link
                href={`/projects/${project.slug}`}
                tabIndex={-1}
                aria-hidden
                className="relative order-first min-h-72 overflow-hidden lg:order-last"
              >
                {/* Browser chrome, so the scrolling page reads as a live site. */}
                <span className="absolute inset-x-0 top-0 flex h-8 items-center gap-1.5 border-b border-border bg-muted px-3">
                  {[0, 1, 2].map((dot) => (
                    <span key={dot} className="h-2 w-2 rounded-full bg-foreground/25" />
                  ))}
                  {project.liveUrl ? (
                    <span className="ml-3 truncate font-mono text-[10px] text-muted-foreground">
                      {new URL(project.liveUrl).host}
                    </span>
                  ) : null}
                </span>
                <ViewTransition name={`cover-${project.slug}`} share="morph" default="none">
                  <span className="absolute inset-x-0 bottom-0 top-8 overflow-hidden">
                {project.cover ? (
                  <Image
                    src={project.scrollShot ?? project.cover}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 55vw, 100vw"
                    className={
                      project.scrollShot
                        ? "scroll-shot object-cover object-top"
                        : "object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    }
                  />
                ) : (
                  <span
                    className="absolute inset-0"
                    style={{ backgroundImage: coverGradient(project.slug) }}
                  />
                )}
                  </span>
                </ViewTransition>
              </Link>
            </article>
          </li>
        ))}
      </ol>
    </Section>
  );
}
