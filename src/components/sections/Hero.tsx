"use client";

import { MotionConfig, motion } from "motion/react";
import Link from "next/link";
import LifecycleRing from "@/components/LifecycleRing";
import PixelPortrait from "@/components/portrait/PixelPortrait";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { siteConfig } from "@/lib/site";

/* Each fact here is also on the About page. */
const PROOF = [
  { value: "Since 2022", label: "Shipping to production" },
  { value: "Web · iOS · Android", label: "One engineer, three platforms" },
  { value: "Agents · RAG", label: "AI built into the product" },
];

const HEADLINE = ["I build the", "whole software", "lifecycle."];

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
            <span className="mt-6 block text-[clamp(2.5rem,6vw,5.25rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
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
            className="animate-rise-in mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground"
            style={{ animationDelay: "520ms" }}
          >
            Software engineer at{" "}
            <span className="text-foreground">EARLY</span>, a London company,
            working remotely from {siteConfig.location.city}. I take web and
            mobile products from the first idea to running in production.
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

          <dl
            className="animate-rise-in mt-10 grid max-w-xl gap-4 border-t border-border pt-6 sm:grid-cols-3"
            style={{ animationDelay: "760ms" }}
          >
            {PROOF.map(({ value, label }) => (
              <div key={label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-xs leading-snug text-muted-foreground">{label}</dt>
                <dd className="text-base font-semibold tracking-tight">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <motion.div
          className="relative order-first mx-auto mt-10 w-full max-w-[220px] sm:max-w-[320px] lg:order-none lg:mt-0 lg:max-w-[340px] xl:ml-auto xl:mr-20 xl:max-w-[380px] lg:[@media(max-height:800px)]:max-w-[310px]"
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          <LifecycleRing>
            <PixelPortrait
              src="/mehedi-imun-profile.png"
              alt={`${siteConfig.name}, ${siteConfig.jobTitle}`}
            />
          </LifecycleRing>
        </motion.div>
      </Container>
    </section>
    </MotionConfig>
  );
}
