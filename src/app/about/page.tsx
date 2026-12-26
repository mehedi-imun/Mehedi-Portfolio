import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import PageHero from "@/components/PageHero";
import Footer from "@/components/sections/Footer";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { Container } from "@/components/ui/section";
import { allExperience } from "@/lib/experience";
import { projects } from "@/lib/projects";
import { breadcrumbSchema, personId } from "@/lib/seo";
import { absoluteUrl, siteConfig } from "@/lib/site";
import { TOOL_COUNT } from "@/lib/tools";

const title = "About - Full Stack & AI Engineer in Dhaka";
const description =
  "About Mehedi Imun, a Bangladeshi full stack and AI software engineer at EARLY in Dhaka, working with Node.js, TypeScript, PostgreSQL and React Native.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/about" },
  openGraph: {
    type: "profile",
    url: "/about",
    title,
    description,
  },
};

const aboutPageSchema = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  url: absoluteUrl("/about"),
  name: `About ${siteConfig.name}`,
  description,
  inLanguage: "en",
  mainEntity: { "@id": personId },
};

const stats = [
  { value: "4", label: "Years building" },
  { value: "3", label: "Years teaching" },
  { value: String(projects.length), label: "Case studies" },
  { value: String(TOOL_COUNT), label: "Tools in the kit" },
];

const areas = [
  {
    title: "Backend & data",
    text: "I build the parts of an application that have to keep working when traffic is uneven and the data is messy: API design, database schemas, background jobs and the deployment pipeline around them.",
    tags: ["Node.js", "Express", "PostgreSQL", "TypeScript", "Docker", "CI"],
    wide: true,
  },
  {
    title: "Frontend",
    text: "React and Next.js, with a bias toward server rendering and shipping as little JavaScript as the interface actually needs.",
    tags: ["React", "Next.js"],
  },
  {
    title: "Mobile",
    text: "iOS and Android apps with React Native, Kotlin and Swift where the platform is needed directly, and in-app purchases alongside Stripe on the web.",
    tags: ["React Native", "Kotlin", "Swift"],
  },
  {
    title: "Agentic AI",
    text: "Agents and chatbots that call tools and answer from your own data, using retrieval-augmented generation over a vector database, with Redis for caching.",
    tags: ["RAG", "Vector DB", "Redis"],
    wide: true,
  },
];

const eyebrow =
  "font-mono text-xs uppercase tracking-[0.28em] text-brand";
const h2 = "mt-4 text-3xl font-semibold tracking-[-0.03em] md:text-5xl";

export default function AboutPage() {
  return (
    <>
      <main>
        <PageHero
          eyebrow={`About ${siteConfig.name}`}
          title="I build software, then I explain it"
          accent="clearly."
          lead={description}
        >
          <div
            className="animate-rise-in mt-9 flex flex-wrap gap-3"
            style={{ animationDelay: "300ms" }}
          >
            <Button asChild size="lg" className="h-12 rounded-full px-8">
              <Link href="/projects">See my projects</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 rounded-full px-8">
              <Link href="/contact">Contact me</Link>
            </Button>
          </div>
        </PageHero>

        <Container className="grid gap-10 pb-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-stretch">
          <Reveal>
            <figure className="relative h-full min-h-[26rem] overflow-hidden rounded-3xl border border-border bg-card">
              <div
                aria-hidden
                className="absolute inset-x-[5%] top-[10%] h-3/4 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--brand)_45%,transparent),transparent)]"
              />
              <Image
                src="/mehedi-imun-profile.png"
                alt="Mehedi Imun, software engineer based in Dhaka, Bangladesh"
                fill
                sizes="(min-width: 1024px) 520px, 100vw"
                className="object-contain object-bottom pt-8"
              />
              <figcaption className="absolute inset-x-4 bottom-4 flex flex-wrap justify-between gap-2 rounded-2xl border border-border bg-background/80 px-5 py-4 font-mono text-xs uppercase tracking-[0.18em] backdrop-blur-md">
                <span>{siteConfig.jobTitle} · EARLY</span>
                <span className="text-muted-foreground">
                  {siteConfig.location.city}, {siteConfig.location.country}
                </span>
              </figcaption>
            </figure>
          </Reveal>

          <Reveal delay={0.1}>
            <dl className="grid h-full grid-cols-2 gap-px overflow-hidden rounded-3xl border border-border bg-border">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col justify-end bg-card p-6 md:p-9">
                  <dt className="order-last mt-2 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                    {stat.label}
                  </dt>
                  <dd className="bg-gradient-to-b from-foreground to-foreground/50 bg-clip-text text-6xl font-semibold tracking-[-0.05em] text-transparent md:text-8xl">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </Container>

        <section aria-labelledby="work-heading" className="border-t border-border py-20 md:py-28">
          <Container>
            <Reveal>
              <p className={eyebrow}>Focus</p>
              <h2 id="work-heading" className={h2}>
                What I work on
              </h2>
            </Reveal>
            <ul className="mt-12 grid gap-4 md:grid-cols-3">
              {areas.map((area, i) => (
                <li key={area.title} className={area.wide ? "md:col-span-2" : undefined}>
                  <Reveal delay={(i % 2) * 0.08} className="h-full">
                    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card p-7 transition-colors hover:border-brand/60 md:p-9">
                      <div
                        aria-hidden
                        className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--brand)_30%,transparent),transparent)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                      />
                      <span aria-hidden className="font-mono text-xs text-brand">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <h3 className="mt-6 text-2xl font-semibold tracking-tight">
                        {area.title}
                      </h3>
                      <p className="mt-3 max-w-[58ch] text-muted-foreground">
                        {area.text}
                      </p>
                      <ul className="mt-auto flex flex-wrap gap-2 pt-7">
                        {area.tags.map((tag) => (
                          <li key={tag} className="rounded-full border border-border px-3 py-1 font-mono text-xs text-muted-foreground">
                            {tag}
                          </li>
                        ))}
                      </ul>
                    </article>
                  </Reveal>
                </li>
              ))}
            </ul>
          </Container>
        </section>

        <section aria-labelledby="teaching-heading" className="border-t border-border py-20 md:py-28">
          <Container>
            <Reveal>
              <h2 id="teaching-heading" className={eyebrow}>
                Teaching
              </h2>
              <blockquote className="mt-8 max-w-5xl text-[clamp(1.75rem,4vw,3.25rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-balance">
                Explaining a system to someone learning it is the fastest way to
                find the parts you{" "}
                <span className="text-brand">only thought you understood.</span>
              </blockquote>
              <p className="mt-8 max-w-2xl text-muted-foreground">
                For three years I taught web development at Programming Hero,
                running deep-dive sessions on backend and frontend topics and
                supporting the instructor team. It changed how I write code and
                documentation.
              </p>
            </Reveal>
          </Container>
        </section>

        <section aria-labelledby="experience-heading" className="border-t border-border py-20 md:py-28">
          <Container>
            <Reveal>
              <p className={eyebrow}>Career</p>
              <h2 id="experience-heading" className={h2}>
                Experience
              </h2>
            </Reveal>
            <ol className="mt-12">
              {allExperience.map((role) => (
                <li key={role.id} className="group border-t border-border">
                  <Reveal>
                    <div className="grid gap-3 py-9 transition-colors lg:grid-cols-[14rem_20rem_1fr] lg:gap-10">
                      <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground transition-colors group-hover:text-brand lg:pt-2">
                        {role.duration}
                      </p>
                      <div>
                        <h3 className="text-2xl font-semibold tracking-tight">
                          {role.title}
                        </h3>
                        <p className="mt-1 font-medium text-brand">{role.company}</p>
                      </div>
                      <p className="max-w-[60ch] text-muted-foreground">
                        {role.description}
                      </p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </Container>
        </section>

        <JsonLd
          schema={[
            aboutPageSchema,
            breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "About", path: "/about" },
            ]),
          ]}
        />
      </main>
      <Footer />
    </>
  );
}
