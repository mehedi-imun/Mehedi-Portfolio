/*
 * The toolkit, as data. Free of `fs` and of React on purpose: the client
 * component that renders it and the server page that counts it both import it.
 *
 * `usedIn` is a claim about a shipped project, so only add an entry when that
 * project's dependencies actually include the tool.
 */

export const TOOL_PROJECTS = [
  { slug: "anstrov", name: "Anstrov" },
  { slug: "olq", name: "OLQ" },
  { slug: "growth-studio", name: "Growth Studio" },
] as const;

export type ToolProjectSlug = (typeof TOOL_PROJECTS)[number]["slug"];

export interface Tool {
  name: string;
  usedIn?: ToolProjectSlug[];
}

export interface ToolLayer {
  title: string;
  summary: string;
  tools: Tool[];
}

const ALL: ToolProjectSlug[] = ["anstrov", "olq", "growth-studio"];
const PRODUCTS: ToolProjectSlug[] = ["anstrov", "olq"];

export const toolLayers: ToolLayer[] = [
  {
    title: "AI & agents",
    summary: "Retrieval, tools and guardrails around the model, not just a prompt.",
    tools: [
      { name: "Agentic AI" },
      { name: "RAG", usedIn: ["growth-studio"] },
      { name: "Chatbots", usedIn: ["growth-studio"] },
      { name: "Vector databases", usedIn: ["growth-studio"] },
      { name: "LLM APIs", usedIn: ALL },
      { name: "MCP", usedIn: ["anstrov"] },
    ],
  },
  {
    title: "Frontend",
    summary: "Server-rendered first, with JavaScript only where it earns it.",
    tools: [
      { name: "TypeScript", usedIn: ALL },
      { name: "React", usedIn: ALL },
      { name: "Next.js", usedIn: PRODUCTS },
      { name: "Tailwind CSS", usedIn: ALL },
      { name: "TanStack Query", usedIn: ALL },
      { name: "Motion", usedIn: PRODUCTS },
      { name: "Redux" },
    ],
  },
  {
    title: "Mobile",
    summary: "One codebase for both stores, native where the platform asks.",
    tools: [
      { name: "React Native", usedIn: ["anstrov"] },
      { name: "Expo", usedIn: ["anstrov"] },
      { name: "Kotlin", usedIn: ["anstrov"] },
      { name: "Swift", usedIn: ["anstrov"] },
    ],
  },
  {
    title: "Backend",
    summary: "Typed APIs with validation at the boundary.",
    tools: [
      { name: "Node.js", usedIn: ALL },
      { name: "Express", usedIn: ALL },
      { name: "Zod", usedIn: PRODUCTS },
      { name: "Go" },
    ],
  },
  {
    title: "Data",
    summary: "Schemas that survive their third migration.",
    tools: [
      { name: "PostgreSQL", usedIn: PRODUCTS },
      { name: "Prisma", usedIn: PRODUCTS },
      { name: "MongoDB", usedIn: ["growth-studio"] },
      { name: "Redis", usedIn: ["growth-studio"] },
    ],
  },
  {
    title: "Ship & verify",
    summary: "Tested, containerised and watched in production.",
    tools: [
      { name: "Docker", usedIn: ALL },
      { name: "Turborepo", usedIn: PRODUCTS },
      { name: "Vitest", usedIn: PRODUCTS },
      { name: "Sentry", usedIn: ["anstrov"] },
      { name: "GitHub Actions" },
      { name: "AWS" },
      { name: "Jenkins" },
      { name: "Bash" },
    ],
  },
];

export const TOOL_COUNT = toolLayers.reduce(
  (total, layer) => total + layer.tools.length,
  0,
);
