import { notFound } from "next/navigation";
import { projectMarkdown, textResponse } from "@/lib/llms";
import { projects } from "@/lib/projects";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const project = projects.find((candidate) => candidate.slug === slug);
  if (!project) notFound();
  return textResponse(projectMarkdown(project), `/projects/${slug}`);
}
