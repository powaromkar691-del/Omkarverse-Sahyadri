import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ExternalLink, Github, Layers3, Mountain, ShieldCheck } from "lucide-react";
import { projects } from "@/data/projects";

const statusTone = (status: string) => status.toLowerCase().includes("deployed") ? "border-emerald-300/25 text-emerald-200" : status.toLowerCase().includes("concept") ? "border-amber-200/25 text-amber-100" : "border-[#d6a46a]/25 text-[#e9ddc7]/75";

export default function ProjectsPage() {
  return <main className="min-h-screen overflow-hidden bg-[#101915] text-[#f4f0e8]">
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 opacity-50"><div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_8%,rgba(199,161,91,.16),transparent_42%)]"/><div className="absolute -left-48 top-[38rem] h-[34rem] w-[34rem] rounded-full border border-[#c7a15b]/10"/><div className="absolute -left-32 top-[40rem] h-[28rem] w-[28rem] rounded-full border border-dashed border-[#c7a15b]/10"/></div>
    <header className="relative z-10 flex items-center justify-between px-6 py-8 md:px-16"><Link href="/" className="flex items-center gap-2 text-[10px] uppercase tracking-[.17em] text-[#e9ddc7]/65 transition hover:text-[#e87522]"><ArrowLeft size={15}/> Return to the world</Link><span className="eyebrow">THE PROJECT CITADEL</span></header>
    <section className="relative mx-auto max-w-7xl px-6 pb-16 pt-16 md:px-16 md:pb-24 md:pt-24">
      <p className="eyebrow flex items-center gap-3"><span className="h-px w-8 bg-[#e87522]"/> SEVEN STRONGHOLDS · ONE CONTINUOUS PRACTICE</p>
      <h1 className="display-title mt-7 max-w-5xl text-5xl leading-[1.04] md:text-7xl lg:text-8xl">Ideas are the beginning.<br/><span className="text-[#d6a46a]">Evidence is the stronghold.</span></h1>
      <p className="mt-8 max-w-3xl text-base leading-8 text-[#e9ddc7]/70 md:text-lg">A curated record of concepts, prototypes and deployed demonstrations. Each entry states its current stage, the problem it explores, the approach taken and the limits that still matter.</p>
      <div className="mt-12 grid max-w-4xl gap-3 sm:grid-cols-3">
        {[["01","Understand the problem"],["02","Build and test a response"],["03","State what is actually ready"]].map(([n,label])=><div key={n} className="border-l border-[#e87522]/60 pl-4"><span className="font-display text-2xl text-[#d6a46a]">{n}</span><p className="mt-2 text-[10px] uppercase tracking-[.12em] text-[#e9ddc7]/55">{label}</p></div>)}
      </div>
    </section>
    <section className="relative border-y border-white/10 bg-[#17251e]/60">
      <div className="mx-auto max-w-7xl px-6 py-16 md:px-16 md:py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">The portfolio archive</p><h2 className="display-title mt-3 text-4xl md:text-5xl">Choose a stronghold.</h2></div><span className="text-[10px] uppercase tracking-[.18em] text-[#e9ddc7]/40">01 — 07 · Case studies</span></div>
        <div className="grid gap-4 lg:grid-cols-2">
          {projects.map((project,index)=><article key={project.slug} className="group relative overflow-hidden rounded-3xl border border-[#e9ddc7]/12 bg-[#101915]/65 p-6 transition duration-300 hover:-translate-y-1 hover:border-[#d6a46a]/45 md:p-8">
            <div aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-[#d6a46a]/10 transition duration-500 group-hover:scale-110"/><div aria-hidden="true" className="absolute -right-7 -top-7 h-36 w-36 rounded-full border border-dashed border-[#e87522]/15"/>
            <div className="relative flex items-start justify-between gap-4"><span className="font-display text-4xl text-[#e87522]/85">{project.number}</span><span className={`rounded-full border px-3 py-1.5 text-[9px] uppercase tracking-[.12em] ${statusTone(project.status)}`}>{project.status}</span></div>
            <p className="relative mt-8 text-[10px] uppercase tracking-[.18em] text-[#d6a46a]">{project.category}</p>
            <h3 className="display-title relative mt-3 text-3xl md:text-4xl">{project.title}</h3><p className="relative mt-2 text-[10px] uppercase tracking-[.16em] text-[#e9ddc7]/42">{project.subtitle}</p>
            <p className="relative mt-6 max-w-xl text-sm leading-7 text-[#e9ddc7]/65">{project.summary}</p>
            <div className="relative mt-7 flex flex-wrap items-center gap-3"><Link href={`/projects/${project.slug}`} className="enter-link text-[10px]">Open case study <ArrowUpRight size={13}/></Link>{project.githubUrl&&<a href={project.githubUrl} target="_blank" rel="noreferrer" aria-label={`Open ${project.title} source repository`} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-3 text-[10px] text-[#e9ddc7]/65 transition hover:border-[#d6a46a]/45 hover:text-[#d6a46a]"><Github size={13}/> Source</a>}{project.liveUrl&&<a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`Open ${project.title} live demo`} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-3 text-[10px] text-[#e9ddc7]/65 transition hover:border-[#d6a46a]/45 hover:text-[#d6a46a]"><ExternalLink size={13}/> Live demo</a>}</div>
            <div className="relative mt-7 flex flex-wrap gap-2">{project.stack.slice(0,4).map(tool=><span key={tool} className="rounded-full border border-[#c7a15b]/15 bg-[#17251e]/55 px-3 py-1.5 text-[9px] text-[#e9ddc7]/55">{tool}</span>)}</div>
          </article>)}
        </div>
      </div>
    </section>
    <section className="mx-auto grid max-w-7xl gap-10 px-6 py-20 md:px-16 md:py-24 lg:grid-cols-[1fr_1fr] lg:items-center">
      <div><p className="eyebrow">The engineering standard</p><h2 className="display-title mt-4 text-4xl md:text-5xl">A stronghold must stand beyond the demo.</h2><p className="mt-6 max-w-xl text-sm leading-7 text-[#e9ddc7]/60">The case studies separate implemented behavior from concepts, planned integrations and unverified deployment claims. Source links are provided where available.</p></div>
      <div className="grid gap-3 sm:grid-cols-2"><div className="glass rounded-2xl p-6"><ShieldCheck className="text-[#d6a46a]" size={22}/><h3 className="display-title mt-5 text-xl">Honest status</h3><p className="mt-3 text-xs leading-6 text-[#e9ddc7]/55">No invented users, performance figures or production claims.</p></div><div className="glass rounded-2xl p-6"><Layers3 className="text-[#d6a46a]" size={22}/><h3 className="display-title mt-5 text-xl">Technical context</h3><p className="mt-3 text-xs leading-6 text-[#e9ddc7]/55">Problem, implementation approach, stack and constraints stay together.</p></div></div>
      <div className="lg:col-span-2 flex flex-wrap gap-4"><Link href="/engineering" className="enter-link text-xs">Visit the engineering workshop <ArrowUpRight size={14}/></Link><Link href="/horizon" className="enter-link text-xs">Continue to the Final Horizon <ArrowUpRight size={14}/></Link></div>
    </section>
    <footer className="border-t border-white/10 px-6 py-7 text-center text-[10px] uppercase tracking-[.2em] text-[#e9ddc7]/35">OMKARVERSE: SAHYADRI · Project Citadel</footer>
  </main>;
}
