import { notFound } from "next/navigation";
import { blogPosts } from "@/lib/blog";
import { postMarkdown, textResponse } from "@/lib/llms";

export const dynamic = "force-static";
// Only published posts exist here, so a draft's markdown is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return blogPosts.map(({ slug }) => ({ slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const post = blogPosts.find((candidate) => candidate.slug === slug);
  if (!post) notFound();
  return textResponse(postMarkdown(post), `/blog/${slug}`);
}
