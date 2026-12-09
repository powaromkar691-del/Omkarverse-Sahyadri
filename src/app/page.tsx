"use client";

import dynamic from "next/dynamic";
import { ArrowDown, ArrowUpRight, Compass, Github, Linkedin, Menu } from "lucide-react";
import { useCallback, useState } from "react";

const Experience = dynamic(() => import("@/components/Experience"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-[#172d25]" />
});

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const openProject = useCallback((slug: string) => {
    window.location.href = slug === "maha-darwaja" || slug === "journey" ? "/journey" : slug === "culture" ? "/culture" : slug === "final-horizon" ? "/horizon" : `/projects/${slug}`;
  }, []);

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
        <a className="transition hover:text-[#e87522]" href="/culture">Culture</a>
        <a className="transition hover:text-[#e87522]" href="/about">About</a>
        <a className="transition hover:text-[#e87522]" href="/horizon">Horizon</a>
        <a className="transition hover:text-[#e87522]" href="/contact">Contact</a>
        <a className="transition hover:text-[#e87522]" href="https://github.com/powaromkar691-del/Omkarverse-Sahyadri">GitHub ↗</a>
      </nav>
      <span className="glass hidden rounded-full px-4 py-2 text-[10px] uppercase tracking-[.16em] text-[#e9ddc7] md:inline-flex">Interactive world · Prototype</span>
      <button aria-label="Toggle navigation" aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)} className="glass grid h-10 w-10 place-items-center rounded-full text-[#e9ddc7] md:hidden"><Menu size={17}/></button>
      {mobileMenuOpen && <nav className="glass absolute right-5 top-20 z-40 flex min-w-48 flex-col gap-1 rounded-2xl p-3 text-xs uppercase tracking-[.15em] text-[#e9ddc7] md:hidden">
        {[["The Journey", "/journey"], ["Projects", "/projects"], ["Culture", "/culture"], ["About", "/about"], ["Horizon", "/horizon"], ["Contact", "/contact"]].map(([label, href]) => <a key={href} href={href} onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-4 py-3 hover:bg-white/10 hover:text-[#e87522]">{label}</a>)}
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

    <section id="identity" aria-labelledby="identity-title" className="identity-reveal relative z-10 border-t border-[#e9ddc7]/15 px-6 py-20 md:px-16 md:py-28 lg:px-24">
      <div className="identity-grid">
        <div className="identity-copy">
          <p className="eyebrow">The person behind the journey</p>
          <h2 id="identity-title" className="display-title mt-5 text-4xl leading-tight text-[#f4f0e8] md:text-6xl">
            Curiosity, <span className="text-[#d6a46a]">put to work.</span>
          </h2>
          <p className="mt-7 max-w-xl text-base leading-8 text-[#e9ddc7]/80">
            I’m Omkar Powar — a computer science and business systems student who learns by building.
            My interests move across software engineering, intelligent systems, cybersecurity and the
            deeper mechanics of how computers work.
          </p>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[#e9ddc7]/60">
            This portfolio is a record of experiments, useful products, lessons and unfinished questions —
            with the work and its limits presented honestly.
          </p>
          <div className="mt-8 flex flex-wrap gap-2" aria-label="Areas of interest">
            {["Systems engineering", "AI & applied ML", "Cybersecurity", "Product building", "Learning in public"].map((item) =>
              <span key={item} className="identity-chip">{item}</span>
            )}
          </div>
        </div>
        <nav aria-label="Portfolio destinations" className="identity-destinations">
          <a href="/about" className="identity-destination">
            <span className="identity-index">01 / PROFILE</span>
            <span className="identity-destination-title">About</span>
            <span className="identity-destination-copy">Background, principles and the direction I’m working towards.</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <a href="/projects" className="identity-destination">
            <span className="identity-index">02 / SELECTED WORK</span>
            <span className="identity-destination-title">Projects</span>
            <span className="identity-destination-copy">Experiments, prototypes and engineering case studies.</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <a href="/engineering" className="identity-destination">
            <span className="identity-index">03 / TOOLKIT</span>
            <span className="identity-destination-title">Skills & Engineering</span>
            <span className="identity-destination-copy">Technologies, methods and the systems behind the work.</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <a href="/contact" className="identity-destination">
            <span className="identity-index">04 / OPEN DOOR</span>
            <span className="identity-destination-title">Contact</span>
            <span className="identity-destination-copy">Ideas, collaboration and conversations worth having.</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </nav>
      </div>
      <div className="identity-foot">
        <span>OMKAR POWAR <i>·</i> MAHARASHTRA, INDIA</span>
        <span>ROOTED IN HERITAGE <i>·</i> BUILT FOR WHAT’S NEXT</span>
      </div>
    </section>

    <section id="journey" className="relative z-10 border-t border-[#e9ddc7]/10 bg-[#101915]/95 px-6 py-24 md:px-16 lg:px-24">
      <p className="eyebrow">Beyond the entrance</p>
      <h2 className="display-title mt-5 max-w-3xl text-4xl leading-tight text-[#f4f0e8] md:text-6xl">A world built from <span className="text-[#d6a46a]">curiosity.</span></h2>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        {[
          ["01", "The Strongholds", "Projects, experiments and ideas shaped into things that work.", "/projects"],
          ["02", "The Workshop", "Engineering, tools and the craft of learning by building.", "/engineering"],
          ["03", "Cultural Village", "Maharashtrian wada architecture, regional craft and living cultural traditions.", "/culture"],
          ["04", "The Horizon Trail", "The journey so far, the lessons gathered and the next ridge.", "/journey"],
          ["05", "Final Horizon", "A lookout into the person, principles and direction behind the work.", "/horizon"]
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

  </main>;
}
