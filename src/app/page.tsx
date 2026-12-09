"use client";

import dynamic from "next/dynamic";
import { ArrowDown, ArrowUpRight, Compass, Github, Linkedin, Menu, X } from "lucide-react";
import { useCallback, useState } from "react";

const Experience = dynamic(() => import("@/components/Experience"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-[#172d25]" />
});

export default function Home() {
  const [projectOpen, setProjectOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const openProject = useCallback(() => setProjectOpen(true), []);

  return <main className="site-shell relative min-h-screen">
    <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[#e87522] focus:px-4 focus:py-3 focus:text-xs focus:font-bold focus:text-[#101915]">Skip to content</a>
    <div className="scene-frame"><Experience onProject={openProject} /></div>
    <div className="scene-vignette" />
    <header className="relative z-10 flex items-center justify-between px-6 py-6 md:px-12">
      <a href="/" className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full border border-[#d6a46a]/60 font-display text-sm text-[#e9ddc7]">ओ</span>
        <span className="text-xs font-semibold tracking-[.24em] text-[#f4f0e8]">OMKARVERSE</span>
      </a>
      <nav className="hidden items-center gap-8 text-[11px] uppercase tracking-[.2em] text-[#e9ddc7]/75 md:flex">
        <a className="transition hover:text-[#e87522]" href="/journey">The Journey</a>
        <a className="transition hover:text-[#e87522]" href="/projects">Projects</a>
        <a className="transition hover:text-[#e87522]" href="/about">About</a>
        <a className="transition hover:text-[#e87522]" href="/contact">Contact</a>
        <a className="transition hover:text-[#e87522]" href="https://github.com/powaromkar691-del/Omkarverse-Sahyadri">GitHub ↗</a>
      </nav>
      <span className="glass hidden rounded-full px-4 py-2 text-[10px] uppercase tracking-[.16em] text-[#e9ddc7] md:inline-flex">Interactive world · Prototype</span>
      <button aria-label="Toggle navigation" aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)} className="glass grid h-10 w-10 place-items-center rounded-full text-[#e9ddc7] md:hidden"><Menu size={17}/></button>
      {mobileMenuOpen && <nav className="glass absolute right-5 top-20 z-40 flex min-w-48 flex-col gap-1 rounded-2xl p-3 text-xs uppercase tracking-[.15em] text-[#e9ddc7] md:hidden">
        {[["The Journey", "/journey"], ["Projects", "/projects"], ["About", "/about"], ["Contact", "/contact"]].map(([label, href]) => <a key={href} href={href} onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-4 py-3 hover:bg-white/10 hover:text-[#e87522]">{label}</a>)}
      </nav>}
    </header>

    <section id="main-content" className="relative z-10 flex min-h-[calc(100svh-88px)] flex-col justify-end px-6 pb-14 pt-20 md:px-16 md:pb-16 lg:px-24">
      <div className="mb-8 flex items-center gap-3"><span className="h-px w-10 bg-[#e87522]" /><p className="eyebrow">A personal world • Inspired by the Sahyadris</p></div>
      <h1 className="display-title max-w-5xl text-[clamp(3.5rem,10vw,9rem)] font-semibold text-[#f4f0e8]">
        OMKARVERSE<span className="text-[#e87522]">.</span><br />
        <span className="text-[.58em] font-medium tracking-[.08em] text-[#e9ddc7]">SAHYADRI</span>
      </h1>
      <div className="mt-8 flex max-w-3xl flex-col justify-between gap-8 md:flex-row md:items-end">
        <p className="max-w-md text-sm leading-7 text-[#e9ddc7]/80 md:text-base">
          Rooted in heritage. Driven by curiosity. Built for the future.
          Ride into a living portfolio inspired by Maharashtra's forts, forests and spirit.
        </p>
        <a href="/projects" className="enter-link self-start text-xs font-semibold uppercase tracking-[.16em]">
          <Compass size={16} /> Begin the journey <ArrowUpRight size={15} />
        </a>
      </div>
      <div className="mt-14 flex items-center justify-between border-t border-[#e9ddc7]/20 pt-5 text-[9px] uppercase tracking-[.22em] text-[#e9ddc7]/55">
        <span>Sahyadri Range • Maharashtra, India</span>
        <span className="hidden md:block">A horseback portfolio experience</span>
        <a href="/journey" className="flex items-center gap-2">Explore the journey <ArrowDown size={13} /></a>
      </div>
    </section>

    <section id="journey" className="relative z-10 border-t border-[#e9ddc7]/10 bg-[#101915]/95 px-6 py-24 md:px-16 lg:px-24">
      <p className="eyebrow">Beyond the entrance</p>
      <h2 className="display-title mt-5 max-w-3xl text-4xl leading-tight text-[#f4f0e8] md:text-6xl">A world built from <span className="text-[#d6a46a]">curiosity.</span></h2>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {[
          ["01", "The Strongholds", "Projects, experiments and ideas shaped into things that work.", "/projects"],
          ["02", "The Workshop", "Engineering, tools and the craft of learning by building.", "/about"],
          ["03", "The Horizon", "The journey so far, the people and the possibilities ahead.", "/journey"]
        ].map(([n, title, copy, href]) => <a key={n} href={href} className="glass group block rounded-2xl p-7 transition duration-500 hover:-translate-y-1 hover:border-[#e87522]/50">
          <span className="font-display text-sm text-[#e87522]">{n}</span>
          <h3 className="mt-8 font-display text-2xl text-[#f4f0e8]">{title}</h3>
          <p className="mt-3 text-sm leading-6 text-[#e9ddc7]/65">{copy}</p>
          <div className="saffron-line mt-8 opacity-50 transition group-hover:opacity-100" />
        </a>)}
      </div>
      <footer className="mt-20 flex flex-col justify-between gap-4 border-t border-[#e9ddc7]/15 pt-6 text-xs text-[#e9ddc7]/50 md:flex-row">
        <span>© {new Date().getFullYear()} OMKARVERSE: SAHYADRI</span>
        <div className="flex gap-5">
          <a className="flex items-center gap-2 hover:text-[#e87522]" href="https://github.com/powaromkar691-del"><Github size={14} /> GitHub</a>
          <a className="flex items-center gap-2 hover:text-[#e87522]" href="https://www.linkedin.com/in/omkarpowar1"><Linkedin size={14} /> LinkedIn</a>
        </div>
      </footer>
    </section>

    {projectOpen && <div role="dialog" aria-modal="true" aria-labelledby="project-title" className="fixed inset-0 z-50 grid place-items-center bg-[#080d0a]/80 p-5 backdrop-blur-md">
      <section className="relative w-full max-w-xl rounded-3xl border border-[#d6a46a]/30 bg-[#17251e] p-8 shadow-2xl md:p-10">
        <button aria-label="Close project details" onClick={() => setProjectOpen(false)} className="absolute right-5 top-5 rounded-full border border-white/15 p-2 text-[#e9ddc7] hover:bg-white/10"><X size={17} /></button>
        <p className="eyebrow">Project stronghold · 001</p>
        <h2 id="project-title" className="display-title mt-5 text-4xl text-[#f4f0e8]">ProxyAI</h2>
        <p className="mt-2 text-xs uppercase tracking-[.18em] text-[#d6a46a]">Communication Bastion</p>
        <p className="mt-6 text-sm leading-7 text-[#e9ddc7]/75">A local-first mobile assistant concept designed to help manage calls and messages when its user is unavailable. The portfolio case study will distinguish implemented functionality from planned capabilities.</p>
        <div className="mt-7 flex flex-wrap gap-2">{["Android", "Kotlin", "On-device AI", "Offline-first concept"].map((tag) => <span key={tag} className="rounded-full border border-[#e9ddc7]/15 px-3 py-1.5 text-[10px] text-[#e9ddc7]/70">{tag}</span>)}</div>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="/projects/proxyai" className="enter-link text-xs">Full case study <ArrowUpRight size={14} /></a>
          <button onClick={() => setProjectOpen(false)} className="rounded-full border border-white/15 px-5 py-3 text-xs text-[#e9ddc7]/70 hover:bg-white/5">Return to the trail</button>
        </div>
      </section>
    </div>}
  </main>;
}
