import { ArrowUpRight } from "lucide-react";
import { FaFacebook, FaGithub, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import ContactForm from "@/components/contact/ContactForm";
import CopyEmail from "@/components/contact/CopyEmail";
import LocalTime from "@/components/footer/LocalTime";
import { Reveal } from "@/components/ui/reveal";
import { Section, SectionHeading } from "@/components/ui/section";
import { siteConfig } from "@/lib/site";

const socialLinks = [
  { href: siteConfig.socials.linkedin, label: "LinkedIn", Icon: FaLinkedinIn },
  { href: siteConfig.socials.github, label: "GitHub", Icon: FaGithub },
  { href: siteConfig.socials.x, label: "X", Icon: FaXTwitter },
  { href: siteConfig.socials.facebook, label: "Facebook", Icon: FaFacebook },
];

export default function ContactSection() {
  const [user, domain] = siteConfig.email.split("@");

  return (
    <Section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-border"
    >
      <Reveal>
        <SectionHeading
          id="contact-heading"
          index="08"
          eyebrow="Contact"
          title="Let’s start your next iteration."
          lead="Bring the idea, the half-built product or the thing that keeps breaking. I will tell you how I would ship it."
          className="mb-14"
        />
      </Reveal>

      <Reveal delay={0.1}>
        {/* A one pixel gradient frame: brand light at two corners. */}
        <div className="rounded-[2rem] bg-[linear-gradient(135deg,var(--brand),var(--border)_30%,var(--border)_70%,color-mix(in_oklab,var(--brand)_60%,transparent))] p-px shadow-[0_40px_120px_-50px_color-mix(in_oklab,var(--brand)_60%,transparent)]">
          <div className="grid overflow-hidden rounded-[calc(2rem-1px)] bg-card/95 backdrop-blur-xl max-lg:bg-card/85 max-lg:backdrop-blur-none lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
            <div className="relative flex flex-col gap-10 border-b border-border p-7 md:p-12 lg:border-b-0 lg:border-r">
              <div
                aria-hidden
                className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--brand)_28%,transparent),transparent)]"
              />
              <div className="relative @container">
                <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
                  Write directly
                </p>
                <a href={`mailto:${siteConfig.email}`} className="group mt-4 block">
                  {/* One line at every width: sized from the column, not the screen. */}
                  <span className="block whitespace-nowrap text-[min(7.8cqi,2.75rem)] font-semibold leading-tight tracking-[-0.03em] transition-colors group-hover:text-brand">
                    {user}
                    <span className="text-muted-foreground transition-colors group-hover:text-brand">
                      @{domain}
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="ml-[0.15em] inline h-[0.7em] w-[0.7em] text-brand transition-transform duration-300 group-hover:rotate-45"
                    />
                  </span>
                </a>
                <div className="mt-6">
                  <CopyEmail email={siteConfig.email} />
                </div>
              </div>

              <dl className="relative grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border">
                <div className="bg-card p-5 max-lg:bg-card/85">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                    My time now
                  </dt>
                  <dd className="mt-2 text-2xl font-semibold">
                    <LocalTime />
                  </dd>
                </div>
                <div className="bg-card p-5 max-lg:bg-card/85">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                    Based in
                  </dt>
                  <dd className="mt-2 text-2xl font-semibold">
                    {siteConfig.location.city}
                    <span className="ml-2 text-sm font-normal text-muted-foreground">
                      UTC+6
                    </span>
                  </dd>
                </div>
              </dl>

              <ul className="relative mt-auto">
                {socialLinks.map(({ href, label, Icon }) => (
                  <li key={label} className="border-t border-border">
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-4 py-4 transition-colors hover:text-brand"
                    >
                      <Icon aria-hidden className="h-5 w-5" />
                      <span className="transition-transform duration-300 group-hover:translate-x-1">
                        {label}
                      </span>
                      <ArrowUpRight
                        aria-hidden
                        className="ml-auto h-4 w-4 text-muted-foreground transition-transform duration-300 group-hover:rotate-45 group-hover:text-brand"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-7 md:p-12">
              <ContactForm />
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
