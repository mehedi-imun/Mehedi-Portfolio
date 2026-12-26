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
}

export const STAGES: Stage[] = [
  { id: "top", label: "Intro", stage: "idea", meaning: "A problem worth solving" },
  { id: "services", label: "Services", stage: "plan", meaning: "Cut into shippable pieces" },
  { id: "projects", label: "Work", stage: "design", meaning: "Screens and data take shape" },
  { id: "experience", label: "Career", stage: "build", meaning: "Code, one commit at a time" },
  { id: "tools", label: "Toolkit", stage: "test", meaning: "Every path gets checked" },
  { id: "writing", label: "Writing", stage: "deploy", meaning: "Released to real users" },
  { id: "faq", label: "Questions", stage: "monitor", meaning: "Watched while it runs" },
  { id: "contact", label: "Contact", stage: "iterate", meaning: "What we learn starts the next idea" },
];
