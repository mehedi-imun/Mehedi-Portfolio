"use client";

import { MotionConfig, motion } from "motion/react";
import Link from "next/link";
import PixelPortrait from "@/components/portrait/PixelPortrait";
import RoleCycler from "@/components/RoleCycler";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { siteConfig } from "@/lib/site";

const ROLES = [
  "WEB PLATFORMS",
  "IOS & ANDROID APPS",
  "AI AGENTS & RAG",
  "PRODUCTION APIS",
] as const;

const HEADLINE = ["I build the", "whole request", "path."];

/* What the portrait is surrounded by: the layers he actually works in. */
const ORBIT = [
  { label: "React Native", className: "left-0 top-[18%]" },
  { label: "Next.js", className: "right-0 top-[30%]" },
  { label: "RAG · Agents", className: "left-[2%] bottom-[24%]" },
  { label: "PostgreSQL", className: "right-[3%] bottom-[14%]" },
];

export default function Hero() {
  const scrollTo = (id: string) => (event: React.MouseEvent) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <MotionConfig reducedMotion="user">
    <section
      id="top"
      className="grain relative flex min-h-svh items-center overflow-hidden pt-32 pb-12"
    >
      <Container className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div>
          <h1>
            <span className="animate-rise-in block font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground sm:text-sm sm:tracking-[0.28em]">
              <span className="text-brand">{siteConfig.name}</span> ·{" "}
              {siteConfig.jobTitle}
            </span>
            <span className="mt-6 block text-[clamp(2.75rem,7.2vw,6.25rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
              {HEADLINE.map((line, i) => (
                <span
                  key={line}
                  className="animate-rise-in block"
                  style={{ animationDelay: `${120 + i * 120}ms` }}
                >
                  {i === HEADLINE.length - 1 ? (
                    <span className="bg-gradient-to-r from-brand via-[#ffc99c] to-brand bg-clip-text text-transparent">
                      {line}
                    </span>
                  ) : (
                    line
                  )}
                </span>
              ))}
            </span>
          </h1>

          <p
            className="animate-rise-in mt-7 font-mono text-sm tracking-[0.18em] text-muted-foreground"
            style={{ animationDelay: "520ms" }}
          >
            I SHIP{" "}
            <RoleCycler
              roles={ROLES}
              srLabel={siteConfig.jobTitle}
              className="text-brand"
            />
          </p>
          <p
            className="animate-rise-in mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground"
            style={{ animationDelay: "600ms" }}
          >
            From the tap on a phone to the row in the database: interfaces, APIs,
            mobile apps and the AI layer in between.
          </p>
          <p
            className="animate-rise-in mt-4 font-mono text-xs leading-relaxed tracking-[0.12em] text-muted-foreground"
            style={{ animationDelay: "640ms" }}
          >
            <span aria-hidden className="text-brand">● </span>
            Scroll to follow one request: client → API → database → response.
          </p>

          <div
            className="animate-rise-in mt-8 flex flex-wrap items-center gap-3"
            style={{ animationDelay: "680ms" }}
          >
            <Button asChild size="lg" className="h-12 rounded-full px-8">
              <Link href="#projects" onClick={scrollTo("projects")}>
                See the work
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 rounded-full px-8"
            >
              <Link href="#contact" onClick={scrollTo("contact")}>
                Get in touch
              </Link>
            </Button>
          </div>

          <p
            className="animate-rise-in mt-8 inline-flex items-center gap-3 rounded-full border border-border bg-background/60 px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground"
            style={{ animationDelay: "760ms" }}
          >
            <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-brand" />
            Available · {siteConfig.location.city} · UTC+6
          </p>
        </div>

        <motion.div
          className="relative order-first mx-auto aspect-[47/56] w-full max-w-[220px] sm:max-w-[320px] lg:order-none lg:max-w-[440px]"
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Lit from behind, so a dark shirt still separates from the page. */}
          <div
            aria-hidden
            className="absolute inset-x-[6%] bottom-[8%] top-[10%] rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--brand)_55%,transparent),transparent_68%)] blur-2xl"
          />
          <div
            aria-hidden
            className="absolute left-1/2 top-[46%] aspect-square w-[92%] -translate-x-1/2 -translate-y-1/2 animate-[spin_28s_linear_infinite] rounded-full border border-dashed border-brand/35 motion-reduce:animate-none"
          />
          <PixelPortrait
            src="/mehedi-imun-cutout.png"
            alt={`${siteConfig.name}, ${siteConfig.jobTitle}`}
          />
          {ORBIT.map((chip, i) => (
            <motion.span
              key={chip.label}
              className={`absolute hidden rounded-full border sm:block border-border bg-background/75 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] shadow-lg backdrop-blur-md ${chip.className}`}
              animate={{ y: [0, -8, 0] }}
              transition={{
                duration: 4 + i * 0.6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              {chip.label}
            </motion.span>
          ))}
        </motion.div>
      </Container>
    </section>
    </MotionConfig>
  );
}
