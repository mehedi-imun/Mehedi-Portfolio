import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import PageHero from "@/components/PageHero";
import ProjectsGrid from "@/components/ProjectsGrid";
import Footer from "@/components/sections/Footer";
import { Container } from "@/components/ui/section";
import { projectCategories, projects } from "@/lib/projects";
import { collectionPageSchema } from "@/lib/seo";

const title = "Projects - Web and Mobile Development Work";
const description =
  "Selected web development work by Mehedi Imun, built with Next.js, React, TypeScript, Node.js and PostgreSQL - written up as case studies, not screenshots.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/projects" },
  openGraph: {
    type: "website",
    url: "/projects",
    title,
    description,
  },
};

export default function ProjectsPage() {
  return (
    <>
    <main>
      <PageHero
        eyebrow="Projects"
        title="Web and mobile work,"
        accent="told properly."
        lead={description}
      />

      <Container className="pb-24">
        <ProjectsGrid projects={projects} categories={projectCategories} />
      </Container>

      <JsonLd
        schema={collectionPageSchema({
          path: "/projects",
          name: "Projects",
          description,
          items: projects.map((project) => ({
            name: project.title,
            path: `/projects/${project.slug}`,
          })),
        })}
      />
    </main>
    <Footer />
    </>
  );
}
