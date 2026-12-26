import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Geist,
  Geist_Mono,
  Hind_Siliguri,
  Literata,
  Tiro_Bangla,
} from "next/font/google";
import Script from "next/script";
import BootIntro from "@/components/BootIntro";
import CommandPalette, { type PaletteItem } from "@/components/CommandPalette";
import CursorFx from "@/components/CursorFx";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import SoundEffects from "@/components/SoundEffects";
import TopTicker from "@/components/TopTicker";
import { blogPostSummaries } from "@/lib/blog";
import { projects } from "@/lib/projects";
import { personSchema, websiteSchema } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

/* Headings only: more character than the UI face. */
const bricolage = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

/*
 * Literata is the reading face: it was engineered for Google Play Books, so it
 * is tuned for continuous long-form text rather than for headlines. Only .prose
 * consumes it, through --serif-stack in globals.css, which is the Medium model
 * -- sans headings over a serif body. Italic ships too because emphasis inside an article is
 * common and a synthesised oblique serif looks wrong.
 */
const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  display: "swap",
  /*
   * preload:false for the same reason as the Bengali faces below, but on a
   * route basis rather than a script one: only .prose consumes this, and .prose
   * exists on two routes. Preloading it (the next/font default) put four
   * render-blocking font preloads -- normal and italic, latin and latin-ext --
   * on the home page, which has no article text to render with them. The
   * size-adjusted fallback next/font generates keeps the swap from shifting
   * layout, so an article pays one extra round trip and nothing else does.
   */
  preload: false,
});

/*
 * Geist has no Bengali glyphs, so Bengali codepoints fall through to these
 * faces automatically, per character -- no per-post font switching. Latin stays
 * on Geist/Literata because they come first in --sans-stack / --serif-stack
 * (see globals.css).
 *
 * Two Bengali faces, mirroring the Latin split: Hind Siliguri is a digital-UI
 * Bangla face and backs the sans stack (chrome, headings, cards); Tiro Bangla
 * is a book serif from the Murty Classical Library lineage and backs the serif
 * stack, so Bangla article bodies read as typeset prose rather than as UI text.
 *
 * preload:false is deliberate on both: next/font emits @font-face with
 * unicode-range, so the browser only fetches these when Bengali characters are
 * actually on the page. An English-only page pays nothing. Preloading would
 * download them everywhere and undo that.
 */
const hindSiliguri = Hind_Siliguri({
  variable: "--font-bengali-sans",
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false,
});

const tiroBangla = Tiro_Bangla({
  variable: "--font-bengali-serif",
  subsets: ["bengali"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    // Child pages set only their own title; the brand suffix is appended here.
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.seoDescription,
  keywords: [...siteConfig.keywords],
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: "/",
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.seoDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.seoDescription,
    creator: "@mehediimun",
  },
  /*
   * icon.svg lives in public/, so Next's app/ file conventions do not pick it up
   * automatically -- these paths have to be declared explicitly. Declaring
   * `icons` also suppresses auto-detection of app/apple-icon.tsx, so the
   * generated PNG route is listed here by URL too.
   */
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-icon", type: "image/png", sizes: "180x180" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

const paletteItems: PaletteItem[] = [
  { group: "Pages", label: "Home", target: "/" },
  { group: "Pages", label: "About", target: "/about" },
  { group: "Pages", label: "Projects", target: "/projects" },
  { group: "Pages", label: "Blog", target: "/blog" },
  { group: "Pages", label: "Contact", target: "/contact" },
  ...projects.map((project) => ({
    group: "Work" as const,
    label: project.title,
    target: `/projects/${project.slug}`,
  })),
  { group: "Actions", label: "Open resume", target: siteConfig.resumeUrl },
  { group: "Actions", label: "Copy email address", target: `copy:${siteConfig.email}` },
  { group: "Actions", label: "GitHub profile", target: siteConfig.socials.github },
  { group: "Actions", label: "LinkedIn profile", target: siteConfig.socials.linkedin },
  ...blogPostSummaries.map((post) => ({
    group: "Writing" as const,
    label: post.title,
    target: `/blog/${post.slug}`,
  })),
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="dark"
      style={{ colorScheme: "dark" }}
      // BootIntro sets data-boot on this element before React loads.
      suppressHydrationWarning
    >
      {/*
       * Feed discovery. Deliberately a real element rather than
       * `alternates.types` in the metadata above: Next replaces the whole
       * `alternates` object when a child page sets its own `canonical`, and
       * every page here does, so metadata-declared types would reach no page.
       * React hoists this into <head> on every route.
       */}
      <link
        rel="alternate"
        type="application/rss+xml"
        title={`${siteConfig.name} - Blog`}
        href="/rss.xml"
      />
      {/* Extensions such as ColorZilla add attributes to body before React
          loads; this ignores those on this element only, not its children. */}
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${bricolage.variable} ${geistMono.variable} ${literata.variable} ${hindSiliguri.variable} ${tiroBangla.variable} antialiased`}
      >
        <BootIntro />
        <CursorFx />
        <SoundEffects />
        <CommandPalette items={paletteItems} />
        <TopTicker />
        <Header />
        {children}
        <JsonLd schema={[personSchema(), websiteSchema()]} />
        {/*
         * Site-wide view tracking via GoatCounter -- free, privacy-friendly,
         * no backend of ours. PostViews.tsx reads the per-path count this
         * records. Renders nothing unless NEXT_PUBLIC_GOATCOUNTER_CODE is set,
         * the same env-gated convention Comments.tsx uses for giscus.
         */}
        {process.env.NEXT_PUBLIC_GOATCOUNTER_CODE ? (
          <Script
            data-goatcounter={`https://${process.env.NEXT_PUBLIC_GOATCOUNTER_CODE}.goatcounter.com/count`}
            src="https://gc.zgo.at/count.js"
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  );
}
