import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Braces, Cpu, Database, Gauge, Layers3, LockKeyhole, Workflow, ShieldCheck, GitBranch, Server, Activity } from "lucide-react";
import { projects } from "@/data/projects";

const disciplines = [
  { title: "Product thinking", icon: Workflow, copy: "Understand the user, define the real problem, map constraints and distinguish a useful capability from a feature list." },
  { title: "Application engineering", icon: Braces, copy: "Shape maintainable interfaces and application structure, with clear boundaries between presentation, state and domain logic." },
  { title: "Data & integration", icon: Database, copy: "Treat persistence, APIs, authentication and deployment configuration as first-class engineering concerns—not last-minute wiring." },
  { title: "AI & intelligent systems", icon: Cpu, copy: "Explore AI-assisted experiences with attention to context, latency, privacy, reliability and honest capability boundaries." },
  { title: "Performance & quality", icon: Gauge, copy: "Profile before optimizing, validate edge cases and design graceful fallbacks for devices, networks and services that vary." },
  { title: "Security & trust", icon: LockKeyhole, copy: "Respect permissions, protect secrets, minimize data exposure and make system behavior understandable to its users." }
];

const stackGroups = [
  { name: "Web application", tools: ["React", "Next.js", "TypeScript", "Tailwind CSS"] },
  { name: "Backend & data", tools: ["Python", "Node.js", "MongoDB", "Supabase"] },
  { name: "Mobile & AI exploration", tools: ["Android", "Kotlin", "On-device AI research", "Offline-first design"] },
  { name: "3D & interactive systems", tools: ["Three.js", "React Three Fiber", "Rapier", "Blender / glTF"] },
  { name: "Delivery & workflow", tools: ["Git", "GitHub", "CI workflows", "Render / Netlify"] }
];

const systems = [
  {
    id: "01", name: "EnergyOpt", subtitle: "Data-to-decision pipeline", stage: "MVP · process-local datasets",
    summary: "A forecasting and optimization workflow. The model is a decision-support pipeline, not autonomous building control.",
    nodes: ["CSV meter data", "Validation & resampling", "Feature engineering", "Forecast & anomaly signals", "Tariff-aware optimization", "Recommendations & reports"],
    details: [
      ["Input contract", "Column aliases, timestamp checks, gap filling and hourly resampling make inconsistent meter exports explicit."],
      ["Forecast path", "Calendar, cyclical, lag and rolling features feed LightGBM recursive forecasting, with a seasonal-naive fallback for short histories."],
      ["Decision layer", "Configurable tariff assumptions and flexible-load constraints feed MILP/LP scheduling; recommendations retain their assumptions."],
      ["Current boundary", "The documented MVP keeps up to 25 datasets in process memory. Restarting the service loses them; no live IoT control is claimed."]
    ],
    repo: "https://github.com/powaromkar691-del/EnergyOpt"
  },
  {
    id: "02", name: "NetworkOS", subtitle: "Privacy-first local analysis", stage: "Repository project · browser-local processing",
    summary: "A user-supplied export is analyzed in the browser. The architecture intentionally avoids LinkedIn scraping and automated messaging.",
    nodes: ["User selects export ZIP", "Browser ZIP parsing", "Supported CSV records", "Local classification & signals", "Relationship views"],
    details: [
      ["Trust boundary", "The user supplies their own LinkedIn export; parsing and analysis are designed to run in the browser."],
      ["Data handling", "Supported CSV files are extracted from the ZIP and shaped for dashboard views."],
      ["Intelligence layer", "Domain classification, priority signals, relationship pipelines and profile audits organize the exported data."],
      ["Explicit exclusions", "No LinkedIn scraping and no automatic message sending. Verify the repository's current implementation before relying on a specific feature."]
    ],
    repo: "https://github.com/powaromkar691-del/NetworkOS_"
  },
  {
    id: "03", name: "Interview Coach", subtitle: "Web application deployment", stage: "Deployed frontend · backend persistence configuration matters",
    summary: "A separately deployed web frontend and Python API, with MongoDB Atlas as the persistence service.",
    nodes: ["Browser client", "Render frontend", "FastAPI service", "JWT / application logic", "MongoDB Atlas"],
    details: [
      ["Client boundary", "The browser frontend is deployed separately from the backend service."],
      ["API boundary", "FastAPI and Pydantic provide the backend application interface."],
      ["Persistence", "MongoDB Atlas is the intended durable data store; environment configuration and connectivity are deployment requirements."],
      ["Operational caveat", "A working frontend URL does not prove every backend route, authentication flow or persistence path is healthy."]
    ],
    repo: "https://github.com/powaromkar691-del/interview-coach",
    live: "https://interview-coach-frontend-jz9i.onrender.com/"
  },
  {
    id: "04", name: "OMKARVERSE: SAHYADRI", subtitle: "Interactive 3D runtime", stage: "Active portfolio prototype",
    summary: "A browser-rendered 3D world with a conventional accessible page layer and progressive asset loading.",
    nodes: ["Next.js shell", "Client-only R3F scene", "Three.js render loop", "Rapier movement & collision", "GLB asset pipeline", "Adaptive quality & fallback"],
    details: [
      ["Rendering boundary", "The Next.js shell remains server-rendered while the interactive R3F experience loads client-side."],
      ["Simulation", "Rapier character movement and collision are separated from visual horse animation and camera presentation."],
      ["Asset pipeline", "GLB assets are registered in a manifest, validated in CI and loaded with procedural fallbacks where available."],
      ["Performance strategy", "Quality profiles, instancing, adaptive pixel density and optional diagnostics provide controls; real-device benchmarking remains necessary."]
    ],
    repo: "https://github.com/powaromkar691-del/Omkarverse-Sahyadri"
  }
];

function FlowDiagram({ nodes }: { nodes: string[] }) {
  return <div className="mt-7">
    <p className="mb-3 text-[9px] uppercase tracking-[.18em] text-[#d6a46a]/75">Logical data / control flow · left to right</p>
    <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {nodes.map((node,index) => <li key={node} className="relative flex min-h-[76px] items-center gap-3 rounded-xl border border-[#c7a15b]/20 bg-[#101915]/75 p-4">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#e87522]/40 font-display text-[10px] text-[#e87522]">{String(index+1).padStart(2,"0")}</span>
        <span className="text-xs leading-5 text-[#f0e5d2]/80">{node}</span>
        {index < nodes.length-1 && <ArrowRight aria-hidden="true" className="absolute -right-[13px] top-1/2 z-10 hidden -translate-y-1/2 text-[#d6a46a]/70 lg:block" size={17}/>}
      </li>)}
    </ol>
  </div>;
}

export default function EngineeringPage() {
  return <main className="min-h-screen overflow-hidden bg-[#101915] text-[#f4f0e8]">
    <div className="pointer-events-none fixed inset-0 opacity-25" aria-hidden="true"><div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_12%,rgba(232,117,34,0.16),transparent_42%)]"/><div className="absolute -left-48 top-96 h-[34rem] w-[34rem] rounded-full border border-[#c7a15b]/10"/></div>
    <header className="relative z-10 flex items-center justify-between px-6 py-8 md:px-16"><Link href="/" className="flex items-center gap-2 text-[10px] uppercase tracking-[.17em] text-[#e9ddc7]/65 transition hover:text-[#e87522]"><ArrowLeft size={15}/> Return to the world</Link><span className="eyebrow">THE ENGINEERING STRONGHOLD</span></header>

    <section className="relative mx-auto max-w-6xl px-6 pb-20 pt-16 md:px-16 md:pt-24">
      <p className="eyebrow flex items-center gap-3"><span className="h-px w-8 bg-[#e87522]"/> THE WORKSHOP · SYSTEMS FIELD NOTES</p>
      <h1 className="display-title mt-7 max-w-5xl text-5xl leading-[1.04] md:text-8xl">Ideas need<br/><span className="text-[#d6a46a]">engineering.</span></h1>
      <p className="mt-8 max-w-2xl text-base leading-8 text-[#e9ddc7]/70 md:text-lg">A technical view of how selected projects are structured, where data moves, which boundaries matter and what remains unverified. Diagrams describe logical architecture, not live telemetry or a guarantee that every component is currently deployed.</p>
      <div className="mt-12 grid max-w-3xl grid-cols-3 gap-3">{[["01","Understand"],["02","Architect"],["03","Validate"]].map(([n,label])=><div key={n} className="border-l border-[#e87522]/60 pl-4"><p className="font-display text-2xl text-[#d6a46a]">{n}</p><p className="mt-2 text-[9px] uppercase tracking-[.16em] text-[#e9ddc7]/55">{label}</p></div>)}</div>
    </section>

    <section className="relative border-y border-white/10 bg-[#17251e]/60"><div className="mx-auto max-w-6xl px-6 py-20 md:px-16 md:py-24">
      <p className="eyebrow">The craft</p><h2 className="display-title mt-4 text-4xl md:text-5xl">Principles at the workbench.</h2>
      <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{disciplines.map(({title,icon:Icon,copy},i)=><article key={title} className="glass rounded-2xl p-7"><div className="flex items-center justify-between"><Icon size={22} className="text-[#d6a46a]" strokeWidth={1.4}/><span className="font-display text-sm text-[#e87522]">0{i+1}</span></div><h3 className="display-title mt-8 text-2xl">{title}</h3><p className="mt-4 text-sm leading-7 text-[#e9ddc7]/60">{copy}</p></article>)}</div>
    </div></section>

    <section className="relative mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-[.8fr_1.2fr] md:px-16 md:py-24">
      <div><p className="eyebrow">The tool chest</p><h2 className="display-title mt-4 text-4xl md:text-5xl">Tools serve the problem.</h2><p className="mt-6 max-w-md text-sm leading-7 text-[#e9ddc7]/60">Technologies represented here are drawn from project work and active exploration. The right choice depends on constraints, team context and the experience being built.</p><div className="mt-8 flex items-center gap-3 text-[10px] uppercase tracking-[.16em] text-[#d6a46a]/75"><Layers3 size={16}/> A living, project-led stack</div></div>
      <div className="space-y-3">{stackGroups.map((group,index)=><article key={group.name} className="glass rounded-2xl p-6 md:p-7"><div className="flex items-center justify-between gap-4"><h3 className="display-title text-xl">{group.name}</h3><span className="text-[10px] text-[#e87522]">0{index+1}</span></div><div className="mt-5 flex flex-wrap gap-2">{group.tools.map(tool=><span key={tool} className="rounded-full border border-[#c7a15b]/20 bg-[#101915]/55 px-3 py-2 text-[10px] tracking-wide text-[#e9ddc7]/75">{tool}</span>)}</div></article>)}</div>
    </section>

    <section id="architecture" className="border-y border-white/10 bg-[#17251e]/60"><div className="mx-auto max-w-6xl px-6 py-20 md:px-16 md:py-24">
      <p className="eyebrow">System architecture · selected work</p><h2 className="display-title mt-4 max-w-4xl text-4xl md:text-6xl">Follow the data.<br/><span className="text-[#d6a46a]">Respect the boundaries.</span></h2>
      <p className="mt-6 max-w-2xl text-sm leading-7 text-[#e9ddc7]/60">These are deliberately simplified logical maps. They expose the major responsibilities and trust boundaries without pretending to be deployment diagrams generated from a running production environment.</p>
      <div className="mt-12 space-y-5">{systems.map(system=><article key={system.id} className="overflow-hidden rounded-3xl border border-[#c7a15b]/20 bg-[#101915]/75 p-6 md:p-9">
        <div className="flex flex-wrap items-start justify-between gap-5"><div><p className="text-[9px] uppercase tracking-[.2em] text-[#d6a46a]">SYSTEM {system.id} · {system.subtitle}</p><h3 className="display-title mt-3 text-3xl md:text-4xl">{system.name}</h3><p className="mt-2 text-[10px] uppercase tracking-[.13em] text-[#e9ddc7]/45">{system.stage}</p></div><div className="flex gap-2"><span className="rounded-full border border-[#e87522]/30 px-3 py-1.5 text-[9px] uppercase tracking-[.12em] text-[#e9ddc7]/65">Architecture note</span></div></div>
        <p className="mt-6 max-w-3xl text-sm leading-7 text-[#e9ddc7]/65">{system.summary}</p>
        <FlowDiagram nodes={system.nodes}/>
        <div className="mt-8 grid gap-3 md:grid-cols-2">{system.details.map(([label,copy])=><div key={label} className="rounded-xl border border-white/10 bg-white/[.025] p-5"><p className="text-[9px] uppercase tracking-[.16em] text-[#e87522]">{label}</p><p className="mt-3 text-xs leading-6 text-[#e9ddc7]/65">{copy}</p></div>)}</div>
        <div className="mt-7 flex flex-wrap gap-5">{system.repo&&<a href={system.repo} target="_blank" rel="noreferrer" className="enter-link text-[10px]">Inspect repository <ArrowUpRight size={13}/></a>}{system.live&&<a href={system.live} target="_blank" rel="noreferrer" className="enter-link text-[10px]">Open reported frontend <ArrowUpRight size={13}/></a>}</div>
      </article>)}</div>
    </div></section>

    <section className="mx-auto max-w-6xl px-6 py-20 md:px-16 md:py-24">
      <p className="eyebrow">Engineering decision register</p><h2 className="display-title mt-4 max-w-4xl text-4xl md:text-5xl">Trade-offs are part of the design.</h2>
      <div className="mt-10 grid gap-3 md:grid-cols-2">
        {[
          [<ShieldCheck key="i" size={20}/>, "Privacy before convenience", "Prefer local processing when it meaningfully reduces exposure. Make external services, permissions and data movement explicit."],
          [<Activity key="i" size={20}/>, "Measure before optimizing", "Use profiling and diagnostics to identify bottlenecks. Resource counts and synthetic checks are not substitutes for device-level measurements."],
          [<GitBranch key="i" size={20}/>, "Reproducible delivery", "Keep build steps, asset generation and validation in version control. CI is a gate, not proof of correct behavior in every environment."],
          [<Server key="i" size={20}/>, "Graceful failure", "Plan for missing data, unavailable APIs, weak networks, unsupported devices and incomplete configuration. Degrade clearly instead of silently."],
        ].map(([Icon,title,copy])=><article key={title as string} className="glass rounded-2xl p-6 md:p-7"><div className="flex items-center gap-3 text-[#d6a46a]">{Icon}<h3 className="display-title text-xl text-[#f4f0e8]">{title as string}</h3></div><p className="mt-4 text-sm leading-7 text-[#e9ddc7]/60">{copy as string}</p></article>)}
      </div>
    </section>

    <section className="border-y border-white/10 bg-[#17251e]/60"><div className="mx-auto max-w-6xl px-6 py-20 md:px-16 md:py-24">
      <p className="eyebrow">Applied exploration</p><h2 className="display-title mt-4 text-4xl md:text-5xl">Engineering, in context.</h2><p className="mt-5 max-w-2xl text-sm leading-7 text-[#e9ddc7]/60">Explore each case study for its problem, approach, current status and implementation notes.</p>
      <div className="mt-9 divide-y divide-white/10">{projects.map(project=><Link key={project.slug} href={`/projects/${project.slug}`} className="group flex items-center justify-between gap-5 py-6"><div><p className="text-[10px] uppercase tracking-[.16em] text-[#d6a46a]">{project.number} · {project.category}</p><h3 className="display-title mt-2 text-2xl transition group-hover:text-[#d6a46a]">{project.title}</h3><p className="mt-2 text-xs text-[#e9ddc7]/45">{project.status}</p></div><ArrowUpRight size={20} className="shrink-0 text-[#e87522] transition group-hover:-translate-y-1 group-hover:translate-x-1"/></Link>)}</div>
    </div></section>

    <section className="mx-auto max-w-6xl px-6 py-20 md:px-16 md:py-24"><p className="eyebrow">The standard</p><h2 className="display-title mt-4 max-w-3xl text-4xl leading-tight md:text-6xl">Build for the conditions <span className="text-[#d6a46a]">outside the demo.</span></h2><p className="mt-6 max-w-2xl text-sm leading-7 text-[#e9ddc7]/60">Reliable software is more than a successful happy path. It accounts for failure, accessibility, performance, maintainability and the people who depend on it.</p><div className="mt-10 flex flex-wrap gap-6"><Link href="/projects" className="enter-link text-xs">Explore case studies <ArrowUpRight size={14}/></Link><Link href="/journey" className="enter-link text-xs">Return to the journey <ArrowUpRight size={14}/></Link><Link href="/horizon" className="enter-link text-xs">Continue to the horizon <ArrowUpRight size={14}/></Link></div></section>
    <footer className="border-t border-white/10 px-6 py-7 text-center text-[10px] uppercase tracking-[.2em] text-[#e9ddc7]/35">OMKARVERSE: SAHYADRI · Engineering Stronghold</footer>
  </main>;
}
