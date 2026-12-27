"use client";

import type { CSSProperties, PointerEvent } from "react";
import { useState } from "react";
import type { IconType } from "react-icons";
import { FaAws } from "react-icons/fa";
import {
  LuDatabaseZap,
  LuMessagesSquare,
  LuScanSearch,
  LuSparkles,
  LuWorkflow,
} from "react-icons/lu";
import {
  SiDocker,
  SiExpo,
  SiExpress,
  SiFramer,
  SiGithubactions,
  SiGnubash,
  SiGo,
  SiJenkins,
  SiKotlin,
  SiModelcontextprotocol,
  SiMongodb,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPrisma,
  SiReact,
  SiReactquery,
  SiRedis,
  SiRedux,
  SiSentry,
  SiSwift,
  SiTailwindcss,
  SiTurborepo,
  SiTypescript,
  SiVitest,
  SiZod,
} from "react-icons/si";
import { TOOL_PROJECTS, toolLayers, type ToolProjectSlug } from "@/lib/tools";
import { cn } from "@/lib/utils";

/* Brand colours, lifted where the official one disappears on a dark surface. */
const BRANDS: Record<string, [IconType, string]> = {
  "Agentic AI": [LuWorkflow, "#FF9D5C"],
  RAG: [LuScanSearch, "#FF9D5C"],
  Chatbots: [LuMessagesSquare, "#FF9D5C"],
  "Vector databases": [LuDatabaseZap, "#FF9D5C"],
  "LLM APIs": [LuSparkles, "#FF9D5C"],
  MCP: [SiModelcontextprotocol, "#FFFFFF"],
  TypeScript: [SiTypescript, "#4C9BE8"],
  React: [SiReact, "#61DAFB"],
  "Next.js": [SiNextdotjs, "#FFFFFF"],
  "Tailwind CSS": [SiTailwindcss, "#38BDF8"],
  "TanStack Query": [SiReactquery, "#FF4154"],
  Motion: [SiFramer, "#FFF312"],
  Redux: [SiRedux, "#A98BE8"],
  "React Native": [SiReact, "#61DAFB"],
  Expo: [SiExpo, "#FFFFFF"],
  Kotlin: [SiKotlin, "#A47DFF"],
  Swift: [SiSwift, "#F05138"],
  "Node.js": [SiNodedotjs, "#5FA04E"],
  Express: [SiExpress, "#FFFFFF"],
  Zod: [SiZod, "#6E8FF0"],
  Go: [SiGo, "#00ADD8"],
  PostgreSQL: [SiPostgresql, "#6E8FF0"],
  Prisma: [SiPrisma, "#E2E8F0"],
  MongoDB: [SiMongodb, "#47A248"],
  Redis: [SiRedis, "#FF4438"],
  Docker: [SiDocker, "#2496ED"],
  Turborepo: [SiTurborepo, "#FF5C8A"],
  Vitest: [SiVitest, "#9BD441"],
  Sentry: [SiSentry, "#B48EF0"],
  "GitHub Actions": [SiGithubactions, "#2088FF"],
  AWS: [FaAws, "#FF9900"],
  Jenkins: [SiJenkins, "#E8695C"],
  Bash: [SiGnubash, "#4EAA25"],
};

/* Six columns on desktop: rows of 2, 3 and 1 cells, so there are no orphans. */
const SPANS = [
  "lg:col-span-3",
  "lg:col-span-3",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "md:col-span-2 lg:col-span-6",
];

/* Written to the DOM directly so moving the pointer never re-renders React. */
function trackPointer(event: PointerEvent<HTMLElement>) {
  const cell = event.currentTarget;
  const box = cell.getBoundingClientRect();
  cell.style.setProperty("--x", `${event.clientX - box.left}px`);
  cell.style.setProperty("--y", `${event.clientY - box.top}px`);
}

export default function ToolGrid() {
  const [project, setProject] = useState<ToolProjectSlug | null>(null);

  const filters = [{ slug: null, name: "Everything" }, ...TOOL_PROJECTS];

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <p className="mr-2 font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Proof in
        </p>
        {filters.map((filter) => (
          <button
            key={filter.name}
            type="button"
            aria-pressed={project === filter.slug}
            onClick={() => setProject(filter.slug)}
            className={cn(
              "cursor-pointer rounded-full border px-4 py-1.5 font-mono text-xs uppercase tracking-[0.14em] transition-colors",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
              project === filter.slug
                ? "border-brand bg-brand text-black"
                : "border-border text-muted-foreground hover:border-brand/60 hover:text-foreground",
            )}
          >
            {filter.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-2 lg:grid-cols-6">
        {toolLayers.map((layer, i) => {
          const active = project
            ? layer.tools.filter((tool) => tool.usedIn?.includes(project))
            : layer.tools;

          return (
            <article
              key={layer.title}
              onPointerMove={trackPointer}
              className={cn(
                "group/cell relative isolate bg-background max-lg:bg-background/85 p-6 md:p-8",
                SPANS[i],
              )}
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(360px_circle_at_var(--x,50%)_var(--y,0px),color-mix(in_oklab,var(--brand)_11%,transparent),transparent_70%)] opacity-0 transition-opacity duration-500 group-hover/cell:opacity-100"
              />

              <p className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
                <span className="text-brand">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>
                  {active.length} {active.length === 1 ? "tool" : "tools"}
                </span>
              </p>
              <h3 className="mt-5 text-xl font-semibold tracking-tight md:text-2xl">
                {layer.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {layer.summary}
              </p>

              <ul className="mt-6 flex flex-wrap gap-2">
                {layer.tools.map((tool) => {
                  const [Icon, color] = BRANDS[tool.name];
                  const dimmed = !active.includes(tool);

                  return (
                    <li
                      key={tool.name}
                      data-dimmed={dimmed || undefined}
                      style={{ "--tool": color } as CSSProperties}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg border border-border bg-muted/30 py-2 pl-2.5 pr-3.5 text-sm transition-all duration-300",
                        "hover:-translate-y-0.5 hover:border-[color:var(--tool)] hover:shadow-[0_8px_24px_-12px_var(--tool)] motion-reduce:transform-none",
                        dimmed && "opacity-45 grayscale",
                        !dimmed && project && "border-brand/50 bg-brand/10",
                      )}
                    >
                      <Icon
                        aria-hidden
                        className="size-[18px] shrink-0 text-[color:var(--tool)]"
                      />
                      {tool.name}
                      {dimmed ? (
                        <span className="sr-only">(not used here)</span>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
      </div>
    </>
  );
}
