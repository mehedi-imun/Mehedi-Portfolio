import { ArrowUp, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { FaFacebook, FaGithub, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import LocalTime from "@/components/footer/LocalTime";
import Wordmark from "@/components/footer/Wordmark";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { STAGES } from "@/lib/lifecycle";
import { featuredProjects } from "@/lib/projects";
import { siteConfig } from "@/lib/site";

const pageLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

const socialLinks = [
  { href: siteConfig.socials.github, label: "GitHub", Icon: FaGithub },
  { href: siteConfig.socials.linkedin, label: "LinkedIn", Icon: FaLinkedinIn },
  { href: siteConfig.socials.x, label: "X", Icon: FaXTwitter },
  { href: siteConfig.socials.facebook, label: "Facebook", Icon: FaFacebook },
];

const heading =
  "mb-5 font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground";
const link =
  "group inline-flex items-center gap-2 text-foreground/80 transition-colors hover:text-brand";
const arrow =
  "h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-border bg-background">
      {/* A lit horizon along the top edge. */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-96 w-[60rem] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--brand)_24%,transparent),transparent)]"
      />

      <Container className="relative pt-20 md:pt-28">
        <div className="flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-brand">
              Next iteration
            </p>
            <p className="mt-5 max-w-3xl text-[clamp(2.25rem,5.5vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-balance">
              Have an idea? Let&rsquo;s take it to production.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-14 rounded-full px-8 text-base">
              <a href={`mailto:${siteConfig.email}`}>
                Start a conversation
                <ArrowUpRight aria-hidden className="h-4 w-4" />
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-14 rounded-full px-8 text-base"
            >
              <a href={siteConfig.resumeUrl} target="_blank" rel="noopener noreferrer">
                Resume
              </a>
            </Button>
          </div>
        </div>

        {/* The cycle, closed once more. */}
        <ol
          aria-label="Software life cycle"
          className="mt-16 grid grid-cols-4 gap-px overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-8"
        >
          {STAGES.map(({ stage }, i) => (
            <li
              key={stage}
              className="group bg-background px-2 py-4 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:bg-card hover:text-foreground sm:text-[11px]"
            >
              <span className="mb-1 block text-brand">
                {String(i + 1).padStart(2, "0")}
              </span>
              {stage}
            </li>
          ))}
        </ol>

        <div className="mt-16 grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <Logo className="mb-5" />
            <p className="max-w-[40ch] text-muted-foreground">
              {siteConfig.jobTitle} building web platforms, mobile apps, APIs
              and the AI layer between them.
            </p>
            <p className="mt-6 inline-flex items-center gap-3 rounded-full border border-border px-4 py-2 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-brand" />
              {siteConfig.location.city} <LocalTime /> · UTC+6
            </p>
          </div>

          <nav aria-label="Footer">
            <h2 className={heading}>Navigate</h2>
            <ul className="space-y-3">
              {pageLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={link}>
                    {item.label}
                    <ArrowUpRight aria-hidden className={arrow} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className={heading}>Selected work</h2>
            <ul className="space-y-3">
              {featuredProjects.map((project) => (
                <li key={project.slug}>
                  <Link href={`/projects/${project.slug}`} className={link}>
                    {project.title}
                    <ArrowUpRight aria-hidden className={arrow} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className={heading}>Elsewhere</h2>
            <ul className="space-y-3">
              {socialLinks.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a href={href} className={link} target="_blank" rel="noopener noreferrer">
                    <Icon aria-hidden className="h-4 w-4" />
                    {label}
                    <ArrowUpRight aria-hidden className={arrow} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16">
          <Wordmark text={siteConfig.name.toUpperCase()} />
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-border py-6 text-sm text-muted-foreground sm:flex-row">
          <p>
            © {currentYear} {siteConfig.name}. All rights reserved.
          </p>
          <a href="#" className="group inline-flex items-center gap-2 transition-colors hover:text-brand">
            Back to top
            <ArrowUp aria-hidden className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" />
          </a>
        </div>
      </Container>
    </footer>
  );
}
