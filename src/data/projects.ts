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
  githubUrl?: string;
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
  ,
  {
    slug: "energyopt",
    number: "04",
    title: "EnergyOpt",
    subtitle: "Campus Energy Intelligence",
    category: "Data science · Forecasting · Optimization",
    status: "MVP · process-local datasets",
    summary: "A predictive energy-optimization tool that turns hourly electricity data into forecasts, anomaly signals and cost-aware load-shifting recommendations.",
    problem: "Campus and commercial facilities need to understand when energy is being consumed, identify unusual patterns and evaluate operational changes against configurable tariffs.",
    approach: [
      "Ingest CSV meter data with column-alias detection, gap filling, hourly resampling and validation warnings.",
      "Build calendar, cyclical, lag and rolling features for multi-step forecasting, with a seasonal-naive fallback for short histories.",
      "Detect anomalies using hour-of-day Z-scores, IQR fences and trailing rolling statistics.",
      "Model configurable time-of-day tariffs and maximum-demand charges, then solve flexible-load shifting with MILP/LP constraints.",
      "Generate explainable recommendations and HTML, CSV or JSON reports."
    ],
    stack: ["Python", "FastAPI", "LightGBM", "PuLP / CBC", "Pandas", "Optimization modelling"],
    notes: "The repository documents an MVP with a process-local in-memory dataset store capped at 25 datasets. Data does not survive a restart and the project does not claim IoT integration or autonomous facility control. Default tariff values are illustrative and configurable, not an official tariff order.",
    githubUrl: "https://github.com/powaromkar691-del/EnergyOpt"
  },
  {
    slug: "networkos",
    number: "05",
    title: "NetworkOS",
    subtitle: "Professional Network Intelligence",
    category: "Privacy-first web application",
    status: "Repository project · browser-local processing",
    summary: "A dashboard concept for exploring a LinkedIn data export, mapping professional relationships and identifying useful connection opportunities without scraping LinkedIn.",
    problem: "Professional network exports contain useful relationship, skills and career context, but the information can be difficult to inspect and turn into a deliberate networking workflow.",
    approach: [
      "Upload a LinkedIn data-export ZIP and extract supported CSV datasets in the browser.",
      "Classify connections by domain and surface priority signals.",
      "Explore message intelligence, relationship pipelines, mentor radar and company mapping.",
      "Audit profile information and provide a local rule-based network copilot.",
      "Keep the documented workflow separate from LinkedIn scraping and automated messaging."
    ],
    stack: ["React", "Vite", "Tailwind CSS", "JSZip", "Netlify"],
    notes: "The repository describes browser-side processing of a user-provided LinkedIn export. It explicitly does not scrape LinkedIn or auto-send messages. Treat the listed intelligence features as repository-documented capabilities; verify current deployed behavior independently.",
    githubUrl: "https://github.com/powaromkar691-del/NetworkOS_"
  },
  {
    slug: "eduvault-ai",
    number: "06",
    title: "EduVault AI",
    subtitle: "Learning & Assessment Platform",
    category: "Full-stack · Education technology",
    status: "Repository prototype · local setup documented",
    summary: "A Maharashtra Board-oriented study platform organized as a FastAPI backend and React frontend, with learning content, mock assessments, AI workflows and role-based dashboards.",
    problem: "Students benefit from a more organized learning environment that brings study material, practice, assessment and progress into a coherent workflow.",
    approach: [
      "Organize the application as a backend/frontend monorepo with a documented local startup path.",
      "Structure backend capabilities around authentication, content, payments, mock tests, AI and dashboards.",
      "Build the frontend as a React application with Vite.",
      "Document local database configuration, migrations and seed-data setup."
    ],
    stack: ["Python", "FastAPI", "React 19", "Vite", "SQLite development setup", "Alembic"],
    notes: "This entry reflects the repository structure and README setup instructions. It is presented as a prototype, not as a verified live production service. Payment and AI capability details should be confirmed against the current implementation before making stronger claims.",
    githubUrl: "https://github.com/powaromkar691-del/eduvault-ai"
  },
  {
    slug: "campuscare",
    number: "07",
    title: "CampusCare",
    subtitle: "Campus Service Desk",
    category: "Web application · Campus operations",
    status: "Deployed demo · frontend",
    summary: "A responsive campus complaint-management portal for TKIET, Warananagar, with student-facing reporting and role-oriented operational views.",
    problem: "Campus concerns need a clear reporting path and a shared view of complaint status, categories and departmental activity.",
    approach: [
      "Provide complaint submission and tracking interfaces with category, priority and description fields.",
      "Present role-oriented management views for campus operations.",
      "Add dashboard summaries, analytics, notifications and CSV export.",
      "Support responsive navigation, theme switching and reduced-motion preferences.",
      "Deploy the frontend demo through Netlify."
    ],
    stack: ["React 19", "TypeScript", "Vite", "Tailwind CSS v4", "Framer Motion", "Recharts", "Netlify"],
    notes: "The repository describes a frontend demo using hard-coded demo accounts. Those credentials are not real authentication and must not be used for sensitive data. The live URL is a demonstration of the frontend, not evidence of a production-secure campus service.",
    liveUrl: "https://melodic-daffodil-4a866d.netlify.app/",
    githubUrl: "https://github.com/powaromkar691-del/CampusCare"
  }
];
