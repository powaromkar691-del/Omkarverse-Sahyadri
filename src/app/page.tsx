"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Github, Linkedin, Sparkles, X } from "lucide-react";
import { projects } from "@/data/projects";

const Experience = dynamic(() => import("@/components/Experience"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-[#101915]" />
});

const destinations = [
  { label: "Projects", href: "/projects" },
  { label: "Journey", href: "/journey" },
  { label: "Culture", href: "/culture" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" }
];

export default function Home() {
  const [selectedProject, setSelectedProject] = useState<(typeof projects)[number] | null>(null);
  const openProject = useCallback((slug: string) => {
    const project = projects.find((item) => item.slug === slug);
    if (project) {
      setSelectedProject(project);
      return;
    }
    const routes: Record<string, string> = {
      "maha-darwaja": "/journey",
      journey: "/journey",
      culture: "/culture",
      "final-horizon": "/horizon",
      proxyai: "/projects/proxyai",
      "smart-village-management": "/projects/smart-village-management",
      "interview-coach": "/projects/interview-coach"
    };
    window.location.assign(routes[slug] ?? `/projects/${slug}`);
  }, []);
  useEffect(() => {
    const lockWorldControls = (event: KeyboardEvent) => {
      if (!selectedProject) return;
      if (event.key === "Escape") setSelectedProject(null);
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    window.addEventListener("keydown", lockWorldControls, true);
    return () => window.removeEventListener("keydown", lockWorldControls, true);
  }, [selectedProject]);

  return (
    <main className="fixed inset-0 h-[100svh] w-full overflow-hidden bg-[#101915] text-[#f4f0e8]">
      <div className="absolute inset-0">
        <Experience onProject={openProject} />
      </div>
      <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(8,14,11,.62)_0%,transparent_20%,transparent_72%,rgba(8,14,11,.48)_100%)]" />

      {selectedProject && <div className="pointer-events-auto absolute inset-0 z-50 flex items-end justify-center bg-[#050907]/65 p-3 backdrop-blur-sm sm:items-center sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedProject(null); }}>
        <section role="dialog" aria-modal="true" aria-labelledby="world-project-title" className="max-h-[88svh] w-full max-w-2xl overflow-y-auto rounded-[1.75rem] border border-[#d6a46a]/35 bg-[#101915]/95 p-6 text-[#f4f0e8] shadow-2xl sm:p-9">
          <div className="flex items-start justify-between gap-4">
            <div><p className="text-[9px] uppercase tracking-[.25em] text-[#d6a46a]">{selectedProject.number} / {selectedProject.category}</p><h2 id="world-project-title" className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">{selectedProject.title}</h2><p className="mt-2 text-sm text-[#d6a46a]">{selectedProject.subtitle}</p></div>
            <button type="button" aria-label="Close project details" onClick={() => setSelectedProject(null)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 transition hover:border-[#e87522] hover:bg-white/5"><X size={17}/></button>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-2"><span className="rounded-full border border-[#d6a46a]/35 px-3 py-1.5 text-[9px] uppercase tracking-wider text-[#e9ddc7]/75">{selectedProject.status}</span></div>
          <p className="mt-6 text-sm leading-7 text-[#e9ddc7]/85">{selectedProject.summary}</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div><h3 className="text-[9px] uppercase tracking-[.2em] text-[#d6a46a]">Problem space</h3><p className="mt-2 text-xs leading-6 text-[#e9ddc7]/65">{selectedProject.problem}</p></div>
            <div><h3 className="text-[9px] uppercase tracking-[.2em] text-[#d6a46a]">Technology</h3><div className="mt-2 flex flex-wrap gap-2">{selectedProject.stack.map((item) => <span key={item} className="rounded-full border border-white/10 bg-white/[.04] px-2.5 py-1 text-[9px] text-[#e9ddc7]/75">{item}</span>)}</div></div>
          </div>
          <div className="mt-6"><h3 className="text-[9px] uppercase tracking-[.2em] text-[#d6a46a]">Approach</h3><ul className="mt-3 space-y-2">{selectedProject.approach.map((item) => <li key={item} className="flex gap-3 text-xs leading-6 text-[#e9ddc7]/70"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#e87522]"/>{item}</li>)}</ul></div>
          <p className="mt-5 border-l-2 border-[#d6a46a]/50 pl-4 text-[10px] leading-5 text-[#e9ddc7]/45">{selectedProject.notes}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={`/projects/${selectedProject.slug}`} className="inline-flex items-center gap-2 rounded-full bg-[#e87522] px-5 py-3 text-[10px] font-semibold uppercase tracking-[.15em] text-[#101915] transition hover:bg-[#f49a4d]">Full case study <ArrowUpRight size={14}/></a>
            {selectedProject.liveUrl && <a href={selectedProject.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-[10px] uppercase tracking-[.15em] text-[#e9ddc7] hover:border-[#d6a46a]">Live project <ArrowUpRight size={14}/></a>}
            {selectedProject.githubUrl && <a href={selectedProject.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-[10px] uppercase tracking-[.15em] text-[#e9ddc7] hover:border-[#d6a46a]">Source <Github size={14}/></a>}
          </div>
        </section>
      </div>}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-4 sm:p-6 lg:p-8">
        <a href="/" aria-label="OMKARVERSE home" className="pointer-events-auto group flex items-center gap-3 rounded-full border border-[#e9ddc7]/20 bg-[#101915]/55 px-3 py-2.5 backdrop-blur-xl transition hover:border-[#d6a46a]/60">
          <span className="grid h-9 w-9 place-items-center rounded-full border border-[#d6a46a]/65 font-serif text-lg text-[#e9ddc7]">ओ</span>
          <span className="pr-2">
            <span className="block text-[10px] font-semibold tracking-[.24em]">OMKARVERSE</span>
            <span className="mt-0.5 block text-[8px] uppercase tracking-[.2em] text-[#d6a46a]">Sahyadri · Interactive world</span>
          </span>
        </a>

        <nav aria-label="Portfolio destinations" className="pointer-events-auto hidden items-center gap-1 rounded-full border border-[#e9ddc7]/20 bg-[#101915]/55 p-1.5 text-[9px] uppercase tracking-[.16em] backdrop-blur-xl md:flex">
          {destinations.map((item) => (
            <a key={item.href} href={item.href} className="rounded-full px-3 py-2 text-[#e9ddc7]/75 transition hover:bg-[#e87522] hover:text-[#101915]">{item.label}</a>
          ))}
          <a href="https://github.com/powaromkar691-del" target="_blank" rel="noreferrer" aria-label="GitHub" className="grid h-8 w-8 place-items-center rounded-full text-[#e9ddc7]/75 transition hover:bg-white/10 hover:text-white"><Github size={14}/></a>
          <a href="https://www.linkedin.com/in/omkarpowar1" target="_blank" rel="noreferrer" aria-label="LinkedIn" className="grid h-8 w-8 place-items-center rounded-full text-[#e9ddc7]/75 transition hover:bg-white/10 hover:text-white"><Linkedin size={14}/></a>
        </nav>
      </header>

      <div className="pointer-events-none absolute bottom-5 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-[#e9ddc7]/20 bg-[#101915]/65 px-4 py-2.5 text-[9px] uppercase tracking-[.15em] text-[#e9ddc7]/75 backdrop-blur-xl lg:flex">
        <Sparkles size={12} className="text-[#e87522]"/>
        <span>Explore the Sahyadris</span>
        <span className="mx-1 h-3 w-px bg-white/20"/>
        <span><b className="text-[#e87522]">WASD</b> Ride</span>
        <span><b className="text-[#e87522]">SHIFT</b> Gallop</span>
        <span><b className="text-[#e87522]">M</b> Map</span>
        <span><b className="text-[#e87522]">E</b> Discover</span>
      </div>

      <a href="/projects" className="pointer-events-auto absolute bottom-5 right-5 z-20 flex items-center gap-2 rounded-full border border-[#d6a46a]/40 bg-[#101915]/65 px-4 py-3 text-[9px] uppercase tracking-[.14em] text-[#e9ddc7]/80 backdrop-blur-xl transition hover:border-[#e87522] hover:text-white md:hidden">
        Portfolio <ArrowUpRight size={13}/>
      </a>

      <a href="#world-controls" className="sr-only">World controls</a>
      <div id="world-controls" className="sr-only">Use W A S D or arrow keys to ride. Hold Shift to gallop. Press J to jump, M for the world map, and E to explore nearby destinations. Drag to orbit the camera.</div>
    </main>
  );
}
