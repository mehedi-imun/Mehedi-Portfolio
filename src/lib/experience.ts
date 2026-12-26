export interface Experience {
  id: number;
  title: string;
  company: string;
  duration: string;
  /** ISO start date, used for JSON-LD and sorting. */
  startDate: string;
  /** ISO end date, omitted while the role is current. */
  endDate?: string;
  description: string;
}

export interface ExperienceGroup {
  title: string;
  items: Experience[];
}

export const experienceGroups: ExperienceGroup[] = [
  {
    title: "Nov 2026 - Present",
    items: [
      {
        id: 1,
        title: "Software Engineer",
        company: "EARLY",
        duration: "Nov 2026 - Present",
        startDate: "2026-11-01",
        description:
          "Building Anstrov and OLQ, two SaaS products, for a London-based company, fully remote. Full stack features in Next.js, Node and PostgreSQL, iOS and Android apps in React Native with Kotlin and Swift, plus Stripe payments and in-app purchases.",
      },
    ],
  },
  {
    title: "May 2023 - Nov 2026",
    items: [
      {
        id: 2,
        title: "Lead Instructor",
        company: "Programming Hero",
        duration: "Jun 2026 - Nov 2026",
        startDate: "2026-06-01",
        endDate: "2026-11-01",
        description:
          "Built production-ready projects and advanced full stack course content, including an AI-native content engine with semantic deduplication, RAG-based generation and trend ranking.",
      },
      {
        id: 3,
        title: "Senior Web Instructor",
        company: "Programming Hero",
        duration: "Jun 2024 - Nov 2026",
        startDate: "2024-06-01",
        endDate: "2026-11-01",
        description:
          "Led and supported the instructor team, and taught deep-dive sessions on TypeScript, React, Next.js, Node, databases, Docker and AWS.",
      },
      {
        id: 4,
        title: "Web Instructor",
        company: "Programming Hero",
        duration: "May 2023 - Jun 2024",
        startDate: "2023-05-01",
        endDate: "2024-06-01",
        description:
          "Taught full stack web development, gave personalised feedback to students and helped improve the curriculum.",
      },
    ],
  },
  {
    title: "Oct 2022 - May 2023",
    items: [
      {
        id: 5,
        title: "Jr. Full Stack Web Developer",
        company: "ProCorp",
        duration: "Oct 2022 - May 2023",
        startDate: "2022-10-01",
        endDate: "2023-05-01",
        description:
          "Developed web applications on the MERN stack. Collaborated with designers, project managers and developers to build scalable, maintainable and performant applications. Built front-end interfaces with React and Redux, designed RESTful APIs with Node.js, Express and MongoDB, and ensured reliability through testing, debugging and monitoring.",
      },
    ],
  },
];

export const allExperience: Experience[] = experienceGroups.flatMap(
  (group) => group.items,
);
