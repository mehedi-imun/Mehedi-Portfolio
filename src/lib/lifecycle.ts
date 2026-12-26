/*
 * The home page is told as one trip round the software life cycle: each section
 * is a stage. The hero ring, the 3D scene, the side rail and the section
 * headings all read this list, so they cannot disagree.
 */
export interface Stage {
  /** Element id of the section this stage belongs to. */
  id: string;
  /** What the section is called. */
  label: string;
  /** The life cycle stage it stands for. */
  stage:
    | "idea"
    | "plan"
    | "design"
    | "build"
    | "test"
    | "deploy"
    | "monitor"
    | "iterate";
  /** What happens to the product at this stage. */
  meaning: string;
  /** The AI agent that works this stage in the background scene, and its call. */
  agent: { name: string; call: string };
}

export const STAGES: Stage[] = [
  { id: "top", label: "Intro", stage: "idea", meaning: "A problem worth solving", agent: { name: "Research agent", call: "retrieve(users, market)" } },
  { id: "services", label: "Services", stage: "plan", meaning: "Cut into shippable pieces", agent: { name: "Planner agent", call: "split(goal) -> tasks" } },
  { id: "projects", label: "Work", stage: "design", meaning: "Screens and data take shape", agent: { name: "Design agent", call: "retrieve(design system)" } },
  { id: "experience", label: "Career", stage: "build", meaning: "Code, one commit at a time", agent: { name: "Coding agent", call: "edit(files) -> commit" } },
  { id: "tools", label: "Toolkit", stage: "test", meaning: "Every path gets checked", agent: { name: "QA agent", call: "run(test_suite)" } },
  { id: "writing", label: "Writing", stage: "deploy", meaning: "Released to real users", agent: { name: "Release agent", call: "ship(container)" } },
  { id: "faq", label: "Questions", stage: "monitor", meaning: "Watched while it runs", agent: { name: "Observer agent", call: "watch(logs, traces)" } },
  { id: "contact", label: "Contact", stage: "iterate", meaning: "What we learn starts the next idea", agent: { name: "Memory agent", call: "embed(feedback) -> vector db" } },
];
