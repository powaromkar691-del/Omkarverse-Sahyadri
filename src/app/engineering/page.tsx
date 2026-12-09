import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Braces, Cpu, Database, Gauge, Layers3, LockKeyhole, Workflow } from "lucide-react";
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

export default function EngineeringPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#101915] text-[#f4f0e8]">
      <div className="pointer-events-none fixed inset-0 opacity-25" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_12%,rgba(232,117,34,0.16),transparent_42%)]" />
        <div className="absolute -left-48 top-96 h-[34rem] w-[34rem] rounded-full border border-[#c7a15b]/10" />
      </div>
      <header className="relative z-10 flex items-center justify-between px-6 py-8 md:px-16">
        <Link href="/" className="flex items-center gap-2 text-[10px] uppercase tracking-[.17em] text-[#e9ddc7]/65 transition hover:text-[#e87522]"><ArrowLeft size={15}/> Return to the world</Link>
        <span className="eyebrow">THE ENGINEERING STRONGHOLD</span>
      </header>

      <section className="relative mx-auto max-w-6xl px-6 pb-20 pt-16 md:px-16 md:pt-24">
        <p className="eyebrow flex items-center gap-3"><span className="h-px w-8 bg-[#e87522]" /> THE WORKSHOP · FIELD SYSTEMS</p>
        <h1 className="display-title mt-7 max-w-5xl text-5xl leading-[1.04] md:text-8xl">Ideas need<br/><span className="text-[#d6a46a]">engineering.</span></h1>
        <p className="mt-8 max-w-2xl text-base leading-8 text-[#e9ddc7]/70 md:text-lg">A look inside the methods, technologies and trade-offs behind the work. This is an evolving engineering practice—not a claim of mastery across every tool listed.</p>
        <div className="mt-12 grid max-w-3xl grid-cols-3 gap-3">
          {[["01","Understand"],["02","Architect"],["03","Validate"]].map(([n,label]) => <div key={n} className="border-l border-[#e87522]/60 pl-4"><p className="font-display text-2xl text-[#d6a46a]">{n}</p><p className="mt-2 text-[9px] uppercase tracking-[.16em] text-[#e9ddc7]/55">{label}</p></div>)}
        </div>
      </section>

      <section className="relative border-y border-white/10 bg-[#17251e]/60">
        <div className="mx-auto max-w-6xl px-6 py-20 md:px-16 md:py-24">
          <p className="eyebrow">The craft</p>
          <h2 className="display-title mt-4 text-4xl md:text-5xl">Principles at the workbench.</h2>
          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {disciplines.map(({title,icon:Icon,copy},i) => <article key={title} className="glass rounded-2xl p-7">
              <div className="flex items-center justify-between"><Icon size={22} className="text-[#d6a46a]" strokeWidth={1.4}/><span className="font-display text-sm text-[#e87522]">0{i+1}</span></div>
              <h3 className="display-title mt-8 text-2xl">{title}</h3>
              <p className="mt-4 text-sm leading-7 text-[#e9ddc7]/60">{copy}</p>
            </article>)}
          </div>
        </div>
      </section>

      <section className="relative mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-[.8fr_1.2fr] md:px-16 md:py-24">
        <div>
          <p className="eyebrow">The tool chest</p>
          <h2 className="display-title mt-4 text-4xl md:text-5xl">Tools serve the problem.</h2>
          <p className="mt-6 max-w-md text-sm leading-7 text-[#e9ddc7]/60">Technologies represented here are drawn from project work and active exploration. The right choice depends on constraints, team context and the experience being built.</p>
          <div className="mt-8 flex items-center gap-3 text-[10px] uppercase tracking-[.16em] text-[#d6a46a]/75"><Layers3 size={16}/> A living, project-led stack</div>
        </div>
        <div className="space-y-3">
          {stackGroups.map((group,index) => <article key={group.name} className="glass rounded-2xl p-6 md:p-7">
            <div className="flex items-center justify-between gap-4"><h3 className="display-title text-xl">{group.name}</h3><span className="text-[10px] text-[#e87522]">0{index+1}</span></div>
            <div className="mt-5 flex flex-wrap gap-2">{group.tools.map(tool => <span key={tool} className="rounded-full border border-[#c7a15b]/20 bg-[#101915]/55 px-3 py-2 text-[10px] tracking-wide text-[#e9ddc7]/75">{tool}</span>)}</div>
          </article>)}
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#17251e]/60">
        <div className="mx-auto max-w-6xl px-6 py-20 md:px-16 md:py-24">
          <p className="eyebrow">Applied exploration</p>
          <h2 className="display-title mt-4 text-4xl md:text-5xl">Engineering, in context.</h2>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-[#e9ddc7]/60">The strongest evidence is the work itself. Explore each case study for its problem, approach, current status and implementation notes.</p>
          <div className="mt-9 divide-y divide-white/10">
            {projects.map(project => <Link key={project.slug} href={`/projects/${project.slug}`} className="group flex items-center justify-between gap-5 py-6">
              <div><p className="text-[10px] uppercase tracking-[.16em] text-[#d6a46a]">{project.number} · {project.category}</p><h3 className="display-title mt-2 text-2xl transition group-hover:text-[#d6a46a]">{project.title}</h3><p className="mt-2 text-xs text-[#e9ddc7]/45">{project.status}</p></div>
              <ArrowUpRight size={20} className="shrink-0 text-[#e87522] transition group-hover:-translate-y-1 group-hover:translate-x-1"/>
            </Link>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20 md:px-16 md:py-24">
        <p className="eyebrow">The standard</p>
        <h2 className="display-title mt-4 max-w-3xl text-4xl leading-tight md:text-6xl">Build for the conditions <span className="text-[#d6a46a]">outside the demo.</span></h2>
        <p className="mt-6 max-w-2xl text-sm leading-7 text-[#e9ddc7]/60">Reliable software is more than a successful happy path. It accounts for failure, accessibility, performance, maintainability and the people who depend on it.</p>
        <div className="mt-10 flex flex-wrap gap-6"><Link href="/projects" className="enter-link text-xs">Explore case studies <ArrowUpRight size={14}/></Link><Link href="/journey" className="enter-link text-xs">Return to the journey <ArrowUpRight size={14}/></Link></div>
      </section>
      <footer className="border-t border-white/10 px-6 py-7 text-center text-[10px] uppercase tracking-[.2em] text-[#e9ddc7]/35">OMKARVERSE: SAHYADRI · Engineering Stronghold</footer>
    </main>
  );
}
