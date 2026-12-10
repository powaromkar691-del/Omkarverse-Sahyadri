"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Github, Linkedin, Volume2 } from "lucide-react";
import { projects } from "@/data/projects";

const Experience = dynamic(() => import("@/components/Experience"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-[#101915]" />
});

export default function Home() {
  const [entered, setEntered] = useState(false);
  const [opening, setOpening] = useState(false);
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
    if (!opening) return;
    const timer = window.setTimeout(() => {
      setEntered(true);
      setOpening(false);
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [opening]);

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
      {entered && <div className="absolute inset-0"><Experience onProject={openProject} /></div>}

      {!entered && <section className={"absolute inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#101915] transition-all duration-1000 " + (opening ? "scale-[1.06] opacity-0" : "scale-100 opacity-100")}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_58%,rgba(88,119,77,.32),transparent_58%),linear-gradient(180deg,#101915_0%,#1c3026_56%,#101915_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-[52%] opacity-70">
          <svg viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
            <path d="M0 290 95 225 165 248 265 150 350 205 450 105 545 185 650 92 740 168 840 80 940 176 1035 112 1145 205 1240 130 1340 220 1440 170V520H0Z" fill="#253d30"/>
            <path d="M0 360 120 285 225 315 340 230 450 300 570 210 690 292 810 195 925 280 1040 215 1150 300 1280 225 1440 310V520H0Z" fill="#172a21"/>
            <path d="M0 425 180 350 315 385 465 300 600 380 760 290 905 375 1060 310 1210 390 1340 330 1440 365V520H0Z" fill="#0d1812"/>
            <g fill="#080f0b"><path d="M470 355V240h32v-30h38v30h28v115z"/><path d="M445 240h165l-20-22H465z"/><path d="M510 355v-65h32v65z"/><path d="M650 355V270h28v-24h34v24h24v85z"/><path d="M630 270h125l-18-18H648z"/></g>
            <g fill="#d6a46a" opacity=".65"><rect x="520" y="305" width="12" height="24"/><rect x="680" y="294" width="10" height="20"/></g>
          </svg>
        </div>
        <div className="absolute left-[8%] top-[17%] hidden h-28 w-28 border border-[#d6a46a]/15 md:block"><div className="absolute left-3 top-3 h-4 w-4 bg-[#d6a46a]/20"/><div className="absolute bottom-3 right-3 h-7 w-7 border border-[#d6a46a]/25"/></div>
        <div className="absolute right-[9%] top-[24%] hidden grid-cols-3 gap-1 opacity-60 md:grid">
          {Array.from({length:9},(_,i)=><span key={i} className={"h-5 w-5 border border-[#d6a46a]/20 " +(i===1||i===3||i===7?"bg-[#8b7458]/35":"bg-[#263d30]/50")}/>)}
        </div>
        <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-6 pb-20 pt-10 text-center">
          <div className="mb-7 flex items-center gap-3 text-[9px] uppercase tracking-[.36em] text-[#d6a46a]"><span className="h-px w-10 bg-[#d6a46a]/50"/>A living world of ideas<span className="h-px w-10 bg-[#d6a46a]/50"/></div>
          <div className="mb-5 grid h-16 w-16 place-items-center border border-[#d6a46a]/55 bg-[#17271f]/70 font-serif text-3xl text-[#e9ddc7] shadow-[0_0_55px_rgba(214,164,106,.12)]">ओ</div>
          <p className="text-[10px] font-semibold tracking-[.5em] text-[#d6a46a]">OMKARVERSE</p>
          <h1 className="mt-4 font-display text-5xl leading-[.95] tracking-[.02em] text-[#f4f0e8] sm:text-7xl md:text-8xl">SAHYADRI</h1>
          <p className="mt-5 max-w-xl text-xs leading-6 text-[#e9ddc7]/65 sm:text-sm">A world shaped by curiosity, built with code, and rooted in the forts and mountains of Maharashtra.</p>
          <div className="mt-9 flex flex-col items-center gap-3">
            <button type="button" onClick={() => setOpening(true)} disabled={opening} className="group inline-flex items-center gap-4 border border-[#d6a46a]/65 bg-[#d6a46a] px-8 py-4 text-[10px] font-bold uppercase tracking-[.24em] text-[#101915] transition hover:border-[#f4d39a] hover:bg-[#f4d39a] disabled:cursor-wait">
              {opening ? "Opening the gates" : "Enter the world"} <ArrowRight size={15} className="transition-transform group-hover:translate-x-1"/>
            </button>
            <p className="text-[8px] uppercase tracking-[.2em] text-[#e9ddc7]/35">Best experienced with headphones · Desktop recommended</p>
          </div>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[9px] uppercase tracking-[.18em] text-[#e9ddc7]/45">
            <span>WASD · Ride</span><span>Shift · Gallop</span><span>Mouse · Look around</span><span>E · Discover</span>
          </div>
        </div>
        <div className="absolute bottom-5 left-0 right-0 flex items-center justify-between px-6 text-[8px] uppercase tracking-[.2em] text-[#e9ddc7]/30 sm:px-10"><span>Inspired by the Sahyadris</span><div className="flex gap-4"><a href="https://github.com/powaromkar691-del" target="_blank" rel="noreferrer" aria-label="GitHub" className="transition hover:text-[#d6a46a]"><Github size={15}/></a><a href="https://www.linkedin.com/in/omkarpowar1" target="_blank" rel="noreferrer" aria-label="LinkedIn" className="transition hover:text-[#d6a46a]"><Linkedin size={15}/></a></div><span>01 — Begin</span></div>
      </section>}

      {entered && <div className="pointer-events-none absolute left-5 top-5 z-20 flex items-center gap-3 rounded-full border border-[#e9ddc7]/15 bg-[#101915]/50 px-3 py-2 backdrop-blur-md">
        <span className="grid h-8 w-8 place-items-center rounded-full border border-[#d6a46a]/60 font-serif text-base">ओ</span><span><span className="block text-[9px] font-semibold tracking-[.22em]">OMKARVERSE</span><span className="block text-[7px] uppercase tracking-[.18em] text-[#d6a46a]">Sahyadri · Open world</span></span>
      </div>}

      {selectedProject && <div className="pointer-events-auto absolute inset-0 z-50 flex items-end justify-center bg-[#050907]/65 p-3 backdrop-blur-sm sm:items-center sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedProject(null); }}>
        <section role="dialog" aria-modal="true" aria-labelledby="world-project-title" className="max-h-[88svh] w-full max-w-2xl overflow-y-auto rounded-[1.75rem] border border-[#d6a46a]/35 bg-[#101915]/95 p-6 text-[#f4f0e8] shadow-2xl sm:p-9">
          <div className="flex items-start justify-between gap-4"><div><p className="text-[9px] uppercase tracking-[.25em] text-[#d6a46a]">{selectedProject.number} / {selectedProject.category}</p><h2 id="world-project-title" className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">{selectedProject.title}</h2><p className="mt-2 text-sm text-[#d6a46a]">{selectedProject.subtitle}</p></div><button type="button" aria-label="Close project details" onClick={() => setSelectedProject(null)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 transition hover:border-[#e87522] hover:bg-white/5">×</button></div>
          <div className="mt-6 flex flex-wrap items-center gap-2"><span className="rounded-full border border-[#d6a46a]/35 px-3 py-1.5 text-[9px] uppercase tracking-wider text-[#e9ddc7]/75">{selectedProject.status}</span></div>
          <p className="mt-6 text-sm leading-7 text-[#e9ddc7]/85">{selectedProject.summary}</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2"><div><h3 className="text-[9px] uppercase tracking-[.2em] text-[#d6a46a]">Problem space</h3><p className="mt-2 text-xs leading-6 text-[#e9ddc7]/65">{selectedProject.problem}</p></div><div><h3 className="text-[9px] uppercase tracking-[.2em] text-[#d6a46a]">Technology</h3><div className="mt-2 flex flex-wrap gap-2">{selectedProject.stack.map((item) => <span key={item} className="rounded-full border border-white/10 bg-white/[.04] px-2.5 py-1 text-[9px] text-[#e9ddc7]/75">{item}</span>)}</div></div></div>
          <div className="mt-6"><h3 className="text-[9px] uppercase tracking-[.2em] text-[#d6a46a]">Approach</h3><ul className="mt-3 space-y-2">{selectedProject.approach.map((item) => <li key={item} className="flex gap-3 text-xs leading-6 text-[#e9ddc7]/70"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#e87522]"/>{item}</li>)}</ul></div>
          <p className="mt-5 border-l-2 border-[#d6a46a]/50 pl-4 text-[10px] leading-5 text-[#e9ddc7]/45">{selectedProject.notes}</p>
          <div className="mt-7 flex flex-wrap gap-3"><a href={`/projects/${selectedProject.slug}`} className="inline-flex items-center gap-2 rounded-full bg-[#e87522] px-5 py-3 text-[10px] font-semibold uppercase tracking-[.15em] text-[#101915] transition hover:bg-[#f49a4d]">Full case study <ArrowRight size={14}/></a>{selectedProject.liveUrl && <a href={selectedProject.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-[10px] uppercase tracking-[.15em] text-[#e9ddc7] hover:border-[#d6a46a]">Live project <ArrowRight size={14}/></a>}{selectedProject.githubUrl && <a href={selectedProject.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-[10px] uppercase tracking-[.15em] text-[#e9ddc7] hover:border-[#d6a46a]">Source <Github size={14}/></a>}</div>
        </section>
      </div>}
    </main>
  );
}
