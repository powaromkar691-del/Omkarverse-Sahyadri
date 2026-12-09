import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Github, ExternalLink } from "lucide-react";
import { projects } from "@/data/projects";

export default function ProjectsPage() {
  return <main className="min-h-screen bg-[#101915] px-6 py-10 text-[#f4f0e8] md:px-16 md:py-14">
    <header className="flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2 text-xs uppercase tracking-[.16em] text-[#e9ddc7]/65 hover:text-[#e87522]"><ArrowLeft size={15}/> Return to the world</Link>
      <span className="eyebrow">The strongholds</span>
    </header>
    <section className="mx-auto max-w-6xl py-20">
      <p className="eyebrow">Selected work · 01—07</p>
      <h1 className="display-title mt-5 max-w-4xl text-5xl leading-tight md:text-7xl">Ideas become <span className="text-[#d6a46a]">strongholds.</span></h1>
      <p className="mt-7 max-w-2xl text-sm leading-7 text-[#e9ddc7]/65">A record of products, experiments and engineering explorations. Each case study distinguishes what exists today from what remains planned.</p>
      <div className="mt-14 grid gap-5">
        {projects.map((project) => <article key={project.slug} className="glass grid gap-7 rounded-3xl p-7 transition hover:border-[#e87522]/50 md:grid-cols-[100px_1fr_auto] md:items-center md:p-10">
          <span className="font-display text-3xl text-[#e87522]">{project.number}</span>
          <div>
            <p className="text-[10px] uppercase tracking-[.18em] text-[#d6a46a]">{project.category}</p>
            <h2 className="display-title mt-3 text-3xl md:text-4xl">{project.title}</h2>
            <p className="mt-2 text-xs uppercase tracking-[.15em] text-[#e9ddc7]/45">{project.subtitle}</p>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-[#e9ddc7]/65">{project.summary}</p>
            <p className="mt-4 text-xs text-[#d6a46a]">{project.status}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 self-start md:self-center">
            <Link href={`/projects/${project.slug}`} className="enter-link text-xs">Case study <ArrowUpRight size={14}/></Link>
            {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer" aria-label={`View ${project.title} on GitHub`} className="inline-flex items-center gap-2 text-xs text-[#e9ddc7]/55 transition hover:text-[#d6a46a]"><Github size={14}/> Source</a>}
            {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`Open ${project.title} live demo`} className="inline-flex items-center gap-2 text-xs text-[#e9ddc7]/55 transition hover:text-[#d6a46a]"><ExternalLink size={14}/> Live</a>}
          </div>
        </article>)}
      </div>
    </section>
    <footer className="border-t border-white/10 pt-6 text-xs text-[#e9ddc7]/40">OMKARVERSE: SAHYADRI · Project archive</footer>
  </main>;
}
