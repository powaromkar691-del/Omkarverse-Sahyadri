export type Project = {
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  category: string;
  status: string;
  summary: string;
  problem: string;
  approach: string[];
  stack: string[];
  notes: string;
  liveUrl?: string;
};

export const projects: Project[] = [
  {
    slug: "proxyai",
    number: "01",
    title: "ProxyAI",
    subtitle: "Communication Bastion",
    category: "Mobile · On-device AI concept",
    status: "Concept and architecture exploration",
    summary: "A local-first mobile assistant concept that aims to handle calls and messages when its user is busy or unavailable, including situations involving unknown callers.",
    problem: "People cannot always respond immediately. A useful assistant should understand context and respond appropriately without depending on a cloud connection.",
    approach: [
      "Explore an Android-first experience that can operate locally and remain responsive.",
      "Design for more than fixed question-and-answer replies, including unexpected situations and unknown callers.",
      "Treat privacy, permission boundaries, latency, reliability and graceful failure as core product requirements."
    ],
    stack: ["Android", "Kotlin", "On-device AI research", "Offline-first architecture"],
    notes: "This is a product concept and engineering exploration. Do not interpret the proposed capabilities as a completed or released application."
  },
  {
    slug: "smart-village-management",
    number: "02",
    title: "Smart Village Management System",
    subtitle: "Digital Gram",
    category: "Full-stack web application",
    status: "Prototype · database integration pending",
    summary: "A role-based village administration concept with separate citizen and administrator workflows for grievances, announcements, assignments and visibility into complaint progress.",
    problem: "Residents need a clear way to submit local issues and follow their progress, while administrators need an organized view for triage, assignment and communication.",
    approach: [
      "Separate citizen and administrator experiences with role-specific navigation.",
      "Plan complaint submission with descriptions and photos, status tracking and responsible-person details.",
      "Include announcements, assignment workflows and dashboard summaries.",
      "Keep the application structured so persistent database integration can be added after the prototype phase."
    ],
    stack: ["React / Next.js exploration", "TypeScript", "Tailwind CSS", "Supabase planned"],
    notes: "The current working state was intentionally continued without a database after an authentication/configuration issue. Features and persistence must be verified against the latest code before being described as production-ready."
  },
  {
    slug: "interview-coach",
    number: "03",
    title: "Interview Coach",
    subtitle: "Learning Pavilion",
    category: "AI-assisted interview preparation",
    status: "Deployed web application",
    summary: "An interview preparation application built to support practice and structured preparation. The public frontend was reported working on Render.",
    problem: "Interview preparation benefits from repeatable practice, focused feedback and a consistent workflow rather than unstructured preparation alone.",
    approach: [
      "Build a web application with a separate frontend and backend deployment.",
      "Use MongoDB Atlas for application data.",
      "Configure deployment environment variables and production service connectivity."
    ],
    stack: ["Python backend", "MongoDB Atlas", "Render"],
    notes: "The frontend deployment was reported working at the link below. Confirm current availability and individual feature behavior before presenting detailed product claims.",
    liveUrl: "https://interview-coach-frontend-jz9i.onrender.com/"
  }
];
