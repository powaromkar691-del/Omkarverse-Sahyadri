import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, Github, ShieldCheck, Workflow } from "lucide-react";
import { projects } from "@/data/projects";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export default async function ProjectCaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const projectIndex = projects.findIndex((item) => item.slug === slug);
  const project = projects[projectIndex];
  if (!project) notFound();
  const previous = projects[(projectIndex - 1 + projects.length) % projects.length];
  const next = projects[(projectIndex + 1) % projects.length];

  return <main className="min-h-screen overflow-hidden bg-[#101915] text-[#f4f0e8]">
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 opacity-45"><div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_5%,rgba(199,161,91,.15),transparent_42%)]"/><div className="absolute -left-40 top-96 h-[30rem] w-[30rem] rounded-full border border-[#c7a15b]/10"/></div>
    <header className="relative z-10 flex items-center justify-between px-6 py-8 md:px-16"><Link href="/projects" className="flex items-center gap-2 text-[10px] uppercase tracking-[.17em] text-[#e9ddc7]/65 transition hover:text-[#e87522]"><ArrowLeft size={15}/> Project Citadel</Link><span className="eyebrow">CASE STUDY · {project.number} / 0{projects.length}</span></header>
    <article className="relative mx-auto max-w-7xl px-6 pb-24 pt-12 md:px-16 md:pt-20">
      <div className="grid gap-12 lg:grid-cols-[1.1fr_.9fr] lg:items-end">
        <div><p className="eyebrow">{project.category}</p><h1 className="display-title mt-6 text-5xl leading-[1.05] md:text-7xl">{project.title}<span className="text-[#e87522]">.</span></h1><p className="mt-5 text-xs uppercase tracking-[.2em] text-[#d6a46a]">{project.subtitle}</p><p className="mt-8 max-w-3xl text-lg leading-8 text-[#e9ddc7]/78">{project.summary}</p></div>
        <aside className="glass relative overflow-hidden rounded-3xl p-7 md:p-9"><div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border border-[#d6a46a]/15"/><p className="eyebrow">Current delivery state</p><p className="display-title relative mt-5 text-2xl md:text-3xl">{project.status}</p><p className="relative mt-5 text-xs leading-6 text-[#e9ddc7]/55">Status describes the documented project stage. It is not a certification of production readiness or independent verification of every feature.</p><div className="relative mt-7 flex flex-wrap gap-3">{project.githubUrl&&<a href={project.githubUrl} target="_blank" rel="noreferrer" className="enter-link text-[10px]"><Github size={14}/> Source <ArrowUpRight size={12}/></a>}{project.liveUrl&&<a href={project.liveUrl} target="_blank" rel="noreferrer" className="enter-link text-[10px]"><ExternalLink size={13}/> Live experience <ArrowUpRight size={12}/></a>}</div></aside>
      </div>

      <section className="mt-20 grid gap-5 border-y border-white/10 py-12 md:grid-cols-3">
        <div><p className="eyebrow">01 · Problem</p><h2 className="display-title mt-4 text-2xl">Why it exists</h2><p className="mt-4 text-sm leading-7 text-[#e9ddc7]/65">{project.problem}</p></div>
        <div><p className="eyebrow">02 · Response</p><h2 className="display-title mt-4 text-2xl">How it is approached</h2><p className="mt-4 text-sm leading-7 text-[#e9ddc7]/65">The work is organized around a sequence of practical decisions rather than a feature checklist.</p><div className="mt-5 flex items-center gap-2 text-[9px] uppercase tracking-[.12em] text-[#d6a46a]"><Workflow size={14}/> Problem → design → implementation</div></div>
        <div><p className="eyebrow">03 · Boundaries</p><h2 className="display-title mt-4 text-2xl">What to keep in view</h2><p className="mt-4 text-sm leading-7 text-[#e9ddc7]/65">{project.notes}</p></div>
      </section>

      <section className="grid gap-12 py-16 lg:grid-cols-[.7fr_1.3fr]">
        <div><p className="eyebrow">Implementation record</p><h2 className="display-title mt-4 text-4xl md:text-5xl">The work, in sequence.</h2><p className="mt-5 text-sm leading-7 text-[#e9ddc7]/55">The following points summarize the documented approach for this project. They should not be read as independent test results.</p></div>
        <ol className="space-y-0 border-l border-[#c7a15b]/25">
          {project.approach.map((item,index)=><li key={item} className="relative border-b border-white/10 py-6 pl-8 first:pt-0"><span className="absolute -left-[5px] top-7 h-2 w-2 rounded-full bg-[#e87522] first:top-1"/><span className="text-[9px] uppercase tracking-[.16em] text-[#d6a46a]">STEP 0{index+1}</span><p className="mt-2 text-sm leading-7 text-[#e9ddc7]/72">{item}</p></li>)}
        </ol>
      </section>

      <section className="border-y border-white/10 py-14">
        <div className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">Technical foundation</p><h2 className="display-title mt-4 text-3xl md:text-4xl">Tools selected for the work.</h2></div><span className="text-[9px] uppercase tracking-[.15em] text-[#e9ddc7]/40">Project stack · as documented</span></div>
        <div className="mt-8 flex flex-wrap gap-2">{project.stack.map((item,index)=><span key={item} className="rounded-full border border-[#c7a15b]/20 bg-[#17251e]/55 px-4 py-2.5 text-xs text-[#e9ddc7]/75"><span className="mr-2 text-[#e87522]">0{index+1}</span>{item}</span>)}</div>
      </section>

      <aside className="mt-14 rounded-3xl border border-[#d6a46a]/20 bg-[#17251e]/65 p-7 md:p-9"><div className="flex items-center gap-3"><ShieldCheck className="text-[#d6a46a]" size={20}/><p className="eyebrow">Scope and verification note</p></div><p className="mt-5 max-w-4xl text-sm leading-7 text-[#e9ddc7]/68">{project.notes}</p></aside>

      <nav aria-label="Adjacent project case studies" className="mt-14 grid gap-3 md:grid-cols-2">
        <Link href={`/projects/${previous.slug}`} className="glass group rounded-2xl p-6 transition hover:border-[#d6a46a]/45"><p className="text-[9px] uppercase tracking-[.16em] text-[#e9ddc7]/40">Previous stronghold · {previous.number}</p><div className="mt-3 flex items-center justify-between gap-4"><span className="display-title text-xl md:text-2xl">{previous.title}</span><ArrowLeft size={17} className="text-[#d6a46a] transition group-hover:-translate-x-1"/></div></Link>
        <Link href={`/projects/${next.slug}`} className="glass group rounded-2xl p-6 text-right transition hover:border-[#d6a46a]/45"><p className="text-[9px] uppercase tracking-[.16em] text-[#e9ddc7]/40">Next stronghold · {next.number}</p><div className="mt-3 flex items-center justify-end gap-4"><span className="display-title text-xl md:text-2xl">{next.title}</span><ArrowRight size={17} className="text-[#d6a46a] transition group-hover:translate-x-1"/></div></Link>
      </nav>
      <div className="mt-10 flex flex-wrap gap-4"><Link href="/projects" className="enter-link text-xs">All projects <ArrowUpRight size={14}/></Link><Link href="/engineering" className="enter-link text-xs">Engineering Stronghold <ArrowUpRight size={14}/></Link><Link href="/horizon" className="enter-link text-xs">Final Horizon <ArrowUpRight size={14}/></Link></div>
    </article>
    <footer className="border-t border-white/10 px-6 py-7 text-center text-[10px] uppercase tracking-[.2em] text-[#e9ddc7]/35">OMKARVERSE: SAHYADRI · Project {project.number}</footer>
  </main>;
}
