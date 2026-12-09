"use client";

import dynamic from "next/dynamic";
import { ArrowDown, ArrowUpRight, Compass, Volume2 } from "lucide-react";
import { useState } from "react";

const Experience = dynamic(() => import("@/components/Experience"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-[#172d25]" />
});

export default function Home() {
  const [soundOn, setSoundOn] = useState(false);
  const [entered, setEntered] = useState(false);

  return <main className="site-shell relative min-h-screen">
    <div className="scene-frame"><Experience /></div>
    <div className="scene-vignette" />
    <header className="relative z-10 flex items-center justify-between px-6 py-6 md:px-12">
      <a href="/" className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full border border-[#d6a46a]/60 font-display text-sm text-[#e9ddc7]">ओ</span>
        <span className="text-xs font-semibold tracking-[.24em] text-[#f4f0e8]">OMKARVERSE</span>
      </a>
      <nav className="hidden items-center gap-8 text-[11px] uppercase tracking-[.2em] text-[#e9ddc7]/75 md:flex">
        <a className="transition hover:text-[#e87522]" href="#journey">The Journey</a>
        <a className="transition hover:text-[#e87522]" href="#world">The World</a>
        <a className="transition hover:text-[#e87522]" href="https://github.com/powaromkar691-del">GitHub ↗</a>
      </nav>
      <button onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? "Mute ambience" : "Enable ambience"} className="glass flex items-center gap-2 rounded-full px-4 py-2 text-[10px] uppercase tracking-[.16em] text-[#e9ddc7]">
        <Volume2 size={14} /> {soundOn ? "Sound on" : "Sound off"}
      </button>
    </header>

    <section className="relative z-10 flex min-h-[calc(100svh-88px)] flex-col justify-end px-6 pb-14 pt-20 md:px-16 md:pb-16 lg:px-24">
      <div className="mb-8 flex items-center gap-3"><span className="h-px w-10 bg-[#e87522]" /><p className="eyebrow">A personal world • Inspired by the Sahyadris</p></div>
      <h1 className="display-title max-w-5xl text-[clamp(3.5rem,10vw,9rem)] font-semibold text-[#f4f0e8]">
        OMKARVERSE<span className="text-[#e87522]">.</span><br />
        <span className="text-[.58em] font-medium tracking-[.08em] text-[#e9ddc7]">SAHYADRI</span>
      </h1>
      <div className="mt-8 flex max-w-3xl flex-col justify-between gap-8 md:flex-row md:items-end">
        <p className="max-w-md text-sm leading-7 text-[#e9ddc7]/80 md:text-base">
          Rooted in heritage. Driven by curiosity. Built for the future.
          Explore a living portfolio shaped by the forts, forests and spirit of Maharashtra.
        </p>
        <button onClick={() => { setEntered(true); document.getElementById("journey")?.scrollIntoView({ behavior: "smooth" }); }} className="enter-link self-start text-xs font-semibold uppercase tracking-[.16em]">
          <Compass size={16} /> {entered ? "Continue journey" : "Begin the journey"} <ArrowUpRight size={15} />
        </button>
      </div>
      <div className="mt-14 flex items-center justify-between border-t border-[#e9ddc7]/20 pt-5 text-[9px] uppercase tracking-[.22em] text-[#e9ddc7]/55">
        <span>18° North • The Western Ghats</span>
        <span className="hidden md:block">An interactive portfolio experience</span>
        <a href="#journey" className="flex items-center gap-2">Scroll to explore <ArrowDown size={13} /></a>
      </div>
    </section>

    <section id="journey" className="relative z-10 border-t border-[#e9ddc7]/10 bg-[#101915]/90 px-6 py-24 md:px-16 lg:px-24">
      <p className="eyebrow">The journey begins</p>
      <h2 className="display-title mt-5 max-w-3xl text-4xl leading-tight text-[#f4f0e8] md:text-6xl">A world built from <span className="text-[#d6a46a]">curiosity.</span></h2>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {[
          ["01", "The Strongholds", "Projects, experiments and ideas shaped into things that work."],
          ["02", "The Workshop", "Engineering, tools and the craft of learning by building."],
          ["03", "The Horizon", "The journey so far, the people and the possibilities ahead."]
        ].map(([n, title, copy]) => <article key={n} className="glass group rounded-2xl p-7 transition duration-500 hover:-translate-y-1 hover:border-[#e87522]/50">
          <span className="font-display text-sm text-[#e87522]">{n}</span>
          <h3 className="mt-8 font-display text-2xl text-[#f4f0e8]">{title}</h3>
          <p className="mt-3 text-sm leading-6 text-[#e9ddc7]/65">{copy}</p>
          <div className="saffron-line mt-8 opacity-50 transition group-hover:opacity-100" />
        </article>)}
      </div>
      <footer className="mt-20 flex flex-col justify-between gap-4 border-t border-[#e9ddc7]/15 pt-6 text-xs text-[#e9ddc7]/50 md:flex-row">
        <span>© {new Date().getFullYear()} OMKARVERSE: SAHYADRI</span>
        <a className="flex items-center gap-2 hover:text-[#e87522]" href="https://www.linkedin.com/in/omkarpowar1">Connect / Collaborate <ArrowUpRight size={13} /></a>
      </footer>
    </section>
  </main>;
}
