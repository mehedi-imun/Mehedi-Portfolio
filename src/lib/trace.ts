/*
 * The home page is told as one request travelling through a system: each
 * section is a hop. The 3D scene and the side rail both read this list, so a
 * section added here gets a node and a marker without touching either.
 */
export interface TraceSpan {
  /** Element id of the section this hop belongs to. */
  id: string;
  /** What the rail calls it. */
  label: string;
  /** The system component the request is passing through. */
  node: string;
}

export const TRACE: TraceSpan[] = [
  { id: "top", label: "Intro", node: "client" },
  { id: "services", label: "Services", node: "edge" },
  { id: "projects", label: "Work", node: "api" },
  { id: "experience", label: "Career", node: "database" },
  { id: "tools", label: "Toolkit", node: "cache" },
  { id: "writing", label: "Writing", node: "queue" },
  { id: "faq", label: "Questions", node: "agent" },
  { id: "contact", label: "Contact", node: "response" },
];
