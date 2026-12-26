"use client";

import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState, ViewTransition } from "react";
import { Button } from "@/components/ui/button";
import { coverGradient } from "@/lib/content";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

/**
 * Category filter and project showcase. Client-only so app/projects/page.tsx
 * can stay a server component and export metadata.
 *
 * `categories` arrives as a prop rather than an import: @/lib/projects now reads
 * the filesystem, so importing a runtime value from it would pull node:fs into
 * the client bundle and fail the build. The Project import must stay type-only
 * for the same reason.
 */
export default function ProjectsGrid({
  projects,
  categories,
}: {
  projects: Project[];
  categories: string[];
}) {
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const inCategory = (category: string) =>
    category === "All"
      ? projects
      : projects.filter((project) => project.category === category);
  const filtered = inCategory(activeCategory);

  return (
    <MotionConfig reducedMotion="user">
      <div className="mb-12 flex flex-wrap gap-2 border-y border-border py-4">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={activeCategory === category}
            onClick={() => setActiveCategory(category)}
            className={cn(
              "rounded-full border px-5 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-brand",
              activeCategory === category
                ? "border-brand bg-brand text-black"
                : "border-border hover:border-brand/60",
            )}
          >
            {category}
            <span className="ml-2 font-mono text-xs opacity-60">
              {inCategory(category).length}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="py-12 text-center text-xl text-muted-foreground">
          {projects.length === 0
            ? "No projects published yet."
            : "No projects in this category yet."}
        </p>
      ) : (
        <ol className="space-y-24 md:space-y-32">
          <AnimatePresence mode="popLayout" initial={false}>
            {filtered.map((project, i) => (
              <motion.li
                key={project.slug}
                layout
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                <article className="group grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
                  {/* Decorative duplicate of the case study link beside it. */}
                  <Link
                    href={`/projects/${project.slug}`}
                    tabIndex={-1}
                    aria-hidden
                    className={cn(
                      "relative block lg:col-span-7",
                      i % 2 === 1 && "lg:order-last",
                    )}
                  >
                    <span className="absolute -inset-4 rounded-[3rem] sm:-inset-6 bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--brand)_30%,transparent),transparent)] opacity-40 transition-opacity duration-500 group-hover:opacity-100" />
                    <span className="relative block overflow-hidden rounded-2xl border border-border bg-card shadow-2xl transition-transform duration-500 ease-out group-hover:-translate-y-2">
                      <span className="flex items-center gap-1.5 border-b border-border px-4 py-3">
                        {[0, 1, 2].map((dot) => (
                          <span key={dot} className="h-2.5 w-2.5 rounded-full bg-border" />
                        ))}
                        {project.liveUrl ? (
                          <span className="ml-3 truncate font-mono text-[11px] text-muted-foreground">
                            {new URL(project.liveUrl).host}
                          </span>
                        ) : null}
                      </span>
                      <ViewTransition name={`cover-${project.slug}`} share="morph" default="none">
                      <span className="relative block aspect-[16/10] overflow-hidden">
                        {project.cover ? (
                          <Image
                            src={project.cover}
                            alt=""
                            fill
                            sizes="(min-width: 1024px) 720px, 100vw"
                            className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                          />
                        ) : (
                          <span
                            className="absolute inset-0"
                            style={{ backgroundImage: coverGradient(project.slug) }}
                          />
                        )}
                      </span>
                      </ViewTransition>
                    </span>
                  </Link>

                  <div className="lg:col-span-5">
                    <p className="flex items-center gap-4 font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
                      <span className="text-brand">{String(i + 1).padStart(2, "0")}</span>
                      <span aria-hidden className="h-px w-10 bg-border" />
                      {project.category} · {project.year}
                    </p>
                    <h2 className="mt-5 text-4xl font-semibold tracking-[-0.035em] md:text-6xl">
                      {project.title}
                    </h2>
                    <p className="mt-5 text-lg text-muted-foreground">{project.excerpt}</p>
                    {project.outcomes ? (
                      <ul className="mt-6 divide-y divide-border border-y border-border text-sm">
                        {project.outcomes.slice(0, 3).map((outcome) => (
                          <li key={outcome} className="flex gap-3 py-3">
                            <span aria-hidden className="text-brand">→</span>
                            {outcome}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <ul className="mt-6 flex flex-wrap gap-2">
                      {project.tags.map((tag) => (
                        <li key={tag} className="rounded-full border border-border px-3 py-1 font-mono text-xs text-muted-foreground">
                          {tag}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-8 flex flex-wrap gap-3">
                      <Button asChild size="lg" className="h-12 rounded-full px-7">
                        <Link href={`/projects/${project.slug}`}>
                          Read case study
                          <span className="sr-only">: {project.title}</span>
                        </Link>
                      </Button>
                      {project.liveUrl ? (
                        <Button asChild size="lg" variant="outline" className="h-12 rounded-full px-7">
                          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                            Visit live
                            <ArrowUpRight aria-hidden className="h-4 w-4" />
                          </a>
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </article>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      )}
    </MotionConfig>
  );
}
