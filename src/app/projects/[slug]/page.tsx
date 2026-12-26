import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import AutoVideo from "@/components/AutoVideo";
import BrowserFrame from "@/components/BrowserFrame";
import JsonLd from "@/components/JsonLd";
import { ContentImage, mdxComponents } from "@/components/mdx-components";
import { Button } from "@/components/ui/button";
import { coverGradient } from "@/lib/content";
import { mdxOptions } from "@/lib/mdx";
import {
  getProjectBySlug,
  getProjectNeighbours,
  projects,
} from "@/lib/projects";
import { breadcrumbSchema, projectSchema } from "@/lib/seo";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project Not Found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: project.title,
    description: project.description,
    keywords: project.tags,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: "article",
      url: `/projects/${project.slug}`,
      title: project.title,
      description: project.description,
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.description,
    },
    /*
     * og:image is left to opengraph-image.tsx, which is genuinely 1200x630.
     * Declaring those dimensions for the raw cover would be a lie now that
     * projectOgImage no longer appends crop params -- and an explicit `images`
     * here would override the generated card entirely. JSON-LD still points at
     * the real cover photo via projectSchema.
     */
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  // Walking the work in display order beats a category-only list: it reaches
  // every project rather than only those sharing this one's category.
  const { previous, next } = getProjectNeighbours(project.slug);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10 py-12 mt-20">
      <div className="max-w-5xl mx-auto">
        <Button
          variant="ghost"
          asChild
          className="mb-6 pl-0 hover:bg-transparent"
        >
          <Link href="/projects" className="flex items-center">
            <ArrowLeft size={16} className="mr-2" /> All projects
          </Link>
        </Button>

        <article>
          <header className="mx-auto mb-12 max-w-3xl text-center">
            <p className="animate-rise-in mb-4 font-mono text-xs uppercase tracking-[0.28em] text-brand">
              {project.category} &middot; {project.year}
            </p>
            <h1 className="animate-rise-in mb-5 text-5xl font-semibold tracking-[-0.04em] md:text-7xl">
              {project.title}
            </h1>
            <p className="animate-rise-in text-lg leading-relaxed text-muted-foreground normal-case md:text-xl">
              {project.description}
            </p>
          </header>

          <div className="relative mb-12">
            <div
              aria-hidden
              className="absolute -inset-x-4 -inset-y-8 -z-10 sm:-inset-x-6 bg-[radial-gradient(ellipse_at_center,color-mix(in_oklab,var(--brand)_22%,transparent),transparent_70%)] blur-2xl"
            />
            <ViewTransition name={`cover-${project.slug}`} share="morph" default="none">
              <BrowserFrame url={project.liveUrl}>
                {project.video ? (
                  <AutoVideo
                    src={project.video}
                    poster={project.video.replace(/\.webm$/, ".jpg")}
                    label={`Screen recording of an animation on the ${project.title} website`}
                  />
                ) : (
                  <div className="relative aspect-video">
                    {project.cover ? (
                      <Image
                        src={project.cover}
                        alt={project.coverAlt ?? ""}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 1024px"
                        className="object-cover object-top"
                      />
                    ) : (
                      // No screenshot yet; a tinted panel keeps the page composed.
                      <div
                        className="h-full w-full"
                        style={{ backgroundImage: coverGradient(project.slug) }}
                      />
                    )}
                  </div>
                )}
              </BrowserFrame>
            </ViewTransition>
          </div>

          {/*
           * The facts a reader wants before deciding to read on: what the work
           * was, when, and with what. These used to sit below the case study,
           * which meant scrolling the whole thing to learn the role.
           */}
          <section
            aria-labelledby="summary-heading"
            className="relative mb-14 overflow-hidden rounded-2xl border bg-card/70 p-6 backdrop-blur-sm before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-brand before:to-transparent md:p-8"
          >
            <h2 id="summary-heading" className="sr-only">
              Project summary
            </h2>

            <dl className="grid gap-6 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Role
                </dt>
                <dd className="mt-1 font-medium">{project.role}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Year
                </dt>
                <dd className="mt-1 font-medium">{project.year}</dd>
              </div>
              {project.timeline ? (
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Timeline
                  </dt>
                  <dd className="mt-1 font-medium">{project.timeline}</dd>
                </div>
              ) : null}
            </dl>

            <div className="mt-6 border-t pt-6">
              <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Built with
              </h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {project.stack.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-border px-3 py-1 font-mono text-xs text-muted-foreground"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {project.liveUrl || project.repoUrl ? (
              <div className="mt-6 flex flex-wrap gap-3">
                {project.liveUrl ? (
                  <Button asChild>
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View live site
                    </a>
                  </Button>
                ) : null}
                {project.repoUrl ? (
                  <Button variant="outline" asChild>
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View source
                    </a>
                  </Button>
                ) : null}
              </div>
            ) : null}
          </section>

          {/* Freeform case study, replacing the old fixed Overview/highlights template. */}
          <div className="prose dark:prose-invert mx-auto max-w-3xl mb-14 break-words [overflow-wrap:anywhere] [&_pre]:overflow-x-auto">
            <MDXRemote
              source={project.content}
              components={mdxComponents}
              options={mdxOptions}
            />
          </div>

          {project.outcomes?.length ? (
            <section aria-labelledby="outcomes-heading" className="mb-16">
              <h2 id="outcomes-heading" className="mb-6 text-3xl font-semibold tracking-tight">
                Outcomes
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {project.outcomes.map((outcome, index) => (
                  <li
                    key={outcome}
                    className="rounded-2xl border bg-card p-6 transition-colors hover:border-brand/60"
                  >
                    <span aria-hidden className="font-mono text-xs text-brand">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p className="mt-3 text-lg leading-snug normal-case">{outcome}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {project.gallery?.length ? (
            <section aria-labelledby="gallery-heading" className="mb-10">
              <h2 id="gallery-heading" className="mb-6 text-3xl font-semibold tracking-tight">
                Interface
              </h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {project.gallery.map((shot, index) => (
                  <figure
                    key={shot.src}
                    className={`group m-0 ${index === 0 && project.gallery!.length % 2 ? "sm:col-span-2" : ""}`}
                  >
                    <BrowserFrame
                      url={project.liveUrl}
                      className="transition-transform duration-500 ease-out motion-safe:group-hover:-translate-y-1"
                    >
                      <ContentImage
                        src={shot.src}
                        alt={shot.alt}
                        className="m-0 block h-auto w-full"
                      />
                    </BrowserFrame>
                    {shot.caption ? (
                      <figcaption className="mt-3 text-sm text-muted-foreground normal-case">
                        {shot.caption}
                      </figcaption>
                    ) : null}
                  </figure>
                ))}
              </div>
            </section>
          ) : null}
        </article>

        {previous || next ? (
          <nav
            aria-label="More projects"
            className="mt-16 grid gap-4 border-t pt-10 sm:grid-cols-2"
          >
            {previous ? (
              <Link
                href={`/projects/${previous.slug}`}
                className="group rounded-2xl border p-7 transition-colors hover:border-brand/60 hover:bg-card"
              >
                <span className="text-xs uppercase tracking-wide text-muted-foreground">
                  Previous
                </span>
                <span className="mt-1 block text-2xl font-semibold tracking-tight group-hover:text-brand">
                  {previous.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                href={`/projects/${next.slug}`}
                className="group rounded-2xl border p-7 transition-colors hover:border-brand/60 hover:bg-card sm:text-right"
              >
                <span className="text-xs uppercase tracking-wide text-muted-foreground">
                  Next
                </span>
                <span className="mt-1 block text-2xl font-semibold tracking-tight group-hover:text-brand">
                  {next.title}
                </span>
              </Link>
            ) : null}
          </nav>
        ) : null}

        <section className="mt-6 rounded-3xl border bg-[radial-gradient(120%_140%_at_50%_0%,color-mix(in_oklab,var(--brand)_16%,transparent),transparent_60%)] px-6 py-14 text-center">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Building something similar?</h2>
          <p className="mt-1 text-muted-foreground normal-case">
            Tell me what you are planning.
          </p>
          <Button asChild size="lg" className="mt-6 h-12 rounded-full px-8">
            <Link href="/contact">Get in touch</Link>
          </Button>
        </section>
      </div>

      <JsonLd
        schema={[
          projectSchema(project),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Projects", path: "/projects" },
            { name: project.title, path: `/projects/${project.slug}` },
          ]),
        ]}
      />
    </main>
  );
}
