import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Github, ExternalLink } from "lucide-react";
import { projects } from "@/data/projects";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export default async function ProjectCaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();

  return <main className="min-h-screen bg-[#101915] px-6 py-10 text-[#f4f0e8] md:px-16 md:py-14">
    <header className="flex items-center justify-between">
      <Link href="/projects" className="flex items-center gap-2 text-xs uppercase tracking-[.16em] text-[#e9ddc7]/65 hover:text-[#e87522]"><ArrowLeft size={15}/> All projects</Link>
      <span className="eyebrow">Case study · {project.number}</span>
    </header>
    <article className="mx-auto max-w-4xl py-20">
      <p className="eyebrow">{project.category}</p>
      <h1 className="display-title mt-5 text-5xl md:text-7xl">{project.title}<span className="text-[#e87522]">.</span></h1>
      <p className="mt-4 text-xs uppercase tracking-[.2em] text-[#d6a46a]">{project.subtitle}</p>
      <p className="mt-8 max-w-3xl text-lg leading-8 text-[#e9ddc7]/80">{project.summary}</p>
      <div className="mt-10 inline-flex rounded-full border border-[#d6a46a]/30 bg-[#d6a46a]/5 px-4 py-2 text-xs text-[#d6a46a]">{project.status}</div>
      <div className="mt-16 grid gap-12 border-t border-white/10 pt-12 md:grid-cols-[1fr_1fr]">
        <section><h2 className="display-title text-2xl">The challenge</h2><p className="mt-5 text-sm leading-7 text-[#e9ddc7]/65">{project.problem}</p></section>
        <section><h2 className="display-title text-2xl">Approach</h2><ul className="mt-5 space-y-4">{project.approach.map((item) => <li key={item} className="flex gap-3 text-sm leading-6 text-[#e9ddc7]/65"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#e87522]"/>{item}</li>)}</ul></section>
      </div>
      <section className="mt-14 border-t border-white/10 pt-12">
        <h2 className="display-title text-2xl">Technology explored</h2>
        <div className="mt-6 flex flex-wrap gap-2">{project.stack.map((item) => <span key={item} className="rounded-full border border-white/15 px-4 py-2 text-xs text-[#e9ddc7]/70">{item}</span>)}</div>
      </section>
      <aside className="mt-14 rounded-2xl border border-[#d6a46a]/20 bg-[#17251e] p-6 text-sm leading-7 text-[#e9ddc7]/65">{project.notes}</aside>
      <div className="mt-8 flex flex-wrap gap-5">
        {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer" className="enter-link text-xs"><Github size={15}/> View source on GitHub <ArrowUpRight size={14}/></a>}
        {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" className="enter-link text-xs"><ExternalLink size={14}/> Open live demo <ArrowUpRight size={14}/></a>}
      </div>
      <div className="mt-16 border-t border-white/10 pt-8"><Link href="/projects" className="text-xs uppercase tracking-[.16em] text-[#d6a46a] hover:text-[#e87522]">← Back to project strongholds</Link></div>
    </article>
  </main>;
}
