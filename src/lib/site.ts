/**
 * Single source of truth for site-wide SEO values.
 *
 * Canonical URLs, the sitemap, robots.txt and all OpenGraph image URLs are
 * derived from `url`. Set NEXT_PUBLIC_SITE_URL to override it for a preview or
 * staging origin; production falls back to the real domain below.
 */
export const siteConfig = {
  url: "https://mehediimun.com".replace(/\/$/, ""),
  name: "Mehedi Imun",
  jobTitle: "Software Engineer",
  /** Search and share title. Seen in the tab and in results, not on the page. */
  title: "Mehedi Imun | Full Stack & AI Engineer in Bangladesh",
  /** Search and share description (120-160 characters). */
  seoDescription:
    "Mehedi Imun is a Bangladeshi software engineer in Dhaka building full stack web and mobile apps and AI products with RAG, agents, Next.js and Node.",
  /** Shown on the page (footer, author bio). */
  description:
    "Software engineer at EARLY, based in Dhaka, building web, iOS and Android products with Next.js, React Native, Kotlin, Node and PostgreSQL.",
  locale: "en_US",
  email: "mehediimun@gmail.com",
  location: {
    city: "Dhaka",
    country: "Bangladesh",
  },
  keywords: [
    "Mehedi Imun",
    "best software engineer in Bangladesh",
    "Bangladeshi software engineer",
    "software engineer in Dhaka",
    "AI engineer in Bangladesh",
    "AI engineer",
    "full stack engineer",
    "full stack developer Bangladesh",
    "AI agent developer",
    "RAG and chatbot developer",
    "Next.js developer",
    "Node.js developer",
    "TypeScript developer",
    "React Native developer",
    "iOS and Android developer",
    "PostgreSQL",
    "API design",
    "web developer Bangladesh",
    "hire software engineer Bangladesh",
    "remote software engineer",
  ],
  socials: {
    github: "https://github.com/mehedi-imun",
    linkedin: "https://www.linkedin.com/in/mehedi-imun/",
    x: "https://x.com/mehediimun",
    facebook: "https://www.facebook.com/mehediimun",
  },
  resumeUrl:
    "https://drive.google.com/file/d/1WzqGN9kf2jtiDm-mzn8VYQKuMSJSFySq/view?usp=sharing",
} as const;

export const socialProfiles = Object.values(siteConfig.socials);

/** Build an absolute URL for canonicals, sitemap entries and OG images. */
export function absoluteUrl(path = "/"): string {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}
