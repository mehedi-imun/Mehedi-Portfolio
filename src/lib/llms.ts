import type { BlogPost } from "./blog";
import { blogPosts } from "./blog";
import { allExperience } from "./experience";
import type { Project } from "./projects";
import { projects } from "./projects";
import { absoluteUrl, siteConfig, socialProfiles } from "./site";

/**
 * Plain-markdown views of the site for AI tools: /llms.txt (the index, see
 * https://llmstxt.org), /llms-full.txt and a .md twin of every post and
 * project. All of it is derived from the same data the pages render, so it
 * cannot drift from them. Drafts are excluded throughout.
 */

export const postMarkdownPath = (slug: string) => `/blog/${slug}/index.md`;
export const projectMarkdownPath = (slug: string) =>
  `/projects/${slug}/index.md`;

/** Site-relative links and images mean nothing once the text leaves the site. */
function absolutiseLinks(markdown: string): string {
  return markdown.replace(
    /(\]\(|(?:src|href)=")\/(?!\/)/g,
    `$1${siteConfig.url}/`,
  );
}

export function postMarkdown(post: BlogPost): string {
  const meta = [
    `- Author: ${siteConfig.name}`,
    `- Published: ${post.dateISO}`,
    post.updated ? `- Updated: ${post.updated}` : null,
    `- Language: ${post.lang}`,
    `- Tags: ${post.tags.join(", ")}`,
    `- Canonical URL: ${absoluteUrl(`/blog/${post.slug}`)}`,
  ].filter(Boolean);

  return `# ${post.title}

> ${post.description}

${meta.join("\n")}

${absolutiseLinks(post.content.trim())}
`;
}

export function projectMarkdown(project: Project): string {
  const meta = [
    `- Role: ${project.role}`,
    `- Year: ${project.year}`,
    project.timeline ? `- Timeline: ${project.timeline}` : null,
    `- Stack: ${project.stack.join(", ")}`,
    project.liveUrl ? `- Live: ${project.liveUrl}` : null,
    project.repoUrl ? `- Source: ${project.repoUrl}` : null,
    `- Canonical URL: ${absoluteUrl(`/projects/${project.slug}`)}`,
  ].filter(Boolean);

  const outcomes = project.outcomes
    ? `\n\n## Outcomes\n\n${project.outcomes.map((item) => `- ${item}`).join("\n")}`
    : "";

  return `# ${project.title}

> ${project.description}

${meta.join("\n")}

${absolutiseLinks(project.content.trim())}${outcomes}
`;
}

/** Who this is, stated outright so an assistant does not have to infer it. */
function profile(): string {
  const experience = allExperience
    .map(
      (role) =>
        `- ${role.title}, ${role.company} (${role.duration}): ${role.description}`,
    )
    .join("\n");

  return `# ${siteConfig.name}

> ${siteConfig.seoDescription}

${siteConfig.description}

- Role: ${siteConfig.jobTitle}
- Location: ${siteConfig.location.city}, ${siteConfig.location.country}
- Website: ${absoluteUrl("/")}
- Email: ${siteConfig.email}
- Resume: ${siteConfig.resumeUrl}
- Profiles: ${socialProfiles.join(", ")}

## Experience

${experience}`;
}

export function llmsIndex(): string {
  const work = projects.map(
    (project) =>
      `- [${project.title}](${absoluteUrl(projectMarkdownPath(project.slug))}): ${project.description}`,
  );
  const writing = blogPosts.map(
    (post) =>
      `- [${post.title}](${absoluteUrl(postMarkdownPath(post.slug))}): ${post.description}`,
  );

  return `${profile()}

## Projects

${work.join("\n")}

## Blog

${writing.join("\n")}

## Pages

- [About](${absoluteUrl("/about")}): background, focus areas and experience
- [Projects](${absoluteUrl("/projects")}): all case studies
- [Blog](${absoluteUrl("/blog")}): all articles
- [Contact](${absoluteUrl("/contact")}): how to get in touch

## Optional

- [Full text](${absoluteUrl("/llms-full.txt")}): every project and article in one file
- [RSS feed](${absoluteUrl("/rss.xml")}): new articles
`;
}

export function llmsFull(): string {
  return [
    `${profile()}\n`,
    ...projects.map(projectMarkdown),
    ...blogPosts.map(postMarkdown),
  ].join("\n---\n\n");
}

export function textResponse(body: string, canonicalPath?: string): Response {
  return new Response(body, {
    headers: {
      "Content-Type": `text/${canonicalPath ? "markdown" : "plain"}; charset=utf-8`,
      // A .md twin must not compete with the HTML page it copies.
      ...(canonicalPath
        ? { Link: `<${absoluteUrl(canonicalPath)}>; rel="canonical"` }
        : {}),
    },
  });
}
