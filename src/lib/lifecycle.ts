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
}

export const STAGES: Stage[] = [
  { id: "top", label: "Intro", stage: "idea" },
  { id: "services", label: "Services", stage: "plan" },
  { id: "projects", label: "Work", stage: "design" },
  { id: "experience", label: "Career", stage: "build" },
  { id: "tools", label: "Toolkit", stage: "test" },
  { id: "writing", label: "Writing", stage: "deploy" },
  { id: "faq", label: "Questions", stage: "monitor" },
  { id: "contact", label: "Contact", stage: "iterate" },
];
