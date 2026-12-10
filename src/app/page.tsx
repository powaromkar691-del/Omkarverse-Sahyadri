"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { ArrowRight, MapPinned, Mountain } from "lucide-react";

const Experience = dynamic(() => import("@/components/Experience"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-[#111b2b]" />
});

export default function Home() {
  const [entered, setEntered] = useState(false);
  const [opening, setOpening] = useState(false);

  return (
    <main className="fixed inset-0 h-[100svh] w-full overflow-hidden bg-[#101915] text-[#f4f0e8]">
      {entered && <div className="absolute inset-0"><Experience onProject={() => undefined} /></div>}
      {!entered && <section className={"absolute inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#101915] transition-all duration-1000 " + (opening ? "scale-[1.035] opacity-0" : "scale-100 opacity-100")}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_58%,rgba(105,151,173,.24),transparent_58%),linear-gradient(180deg,#111b2b_0%,#253a4c_56%,#101915_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-[58%] opacity-80" aria-hidden="true">
          <svg viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
            <circle cx="1090" cy="130" r="72" fill="#f2c98f" opacity=".16"/>
            <circle cx="1090" cy="130" r="43" fill="#f6d6a3" opacity=".72"/>
            <path d="M0 365 Q180 330 330 354 T660 346 T990 352 T1260 340 T1440 356V520H0Z" fill="#687b70" opacity=".52"/>
            <path d="M0 410 Q220 375 410 402 T800 390 T1150 399 T1440 386V520H0Z" fill="#344c4d"/>
            <path d="M0 448 Q180 421 360 442 T720 432 T1080 444 T1440 425V520H0Z" fill="#243b43"/>
            <g fill="#101a25" opacity=".92">
              <path d="M470 430V305h34v-27h42v27h31v125z"/><path d="M448 305h174l-20-21H468z"/>
              <path d="M505 430v-66h38v66z"/><path d="M650 430V330h32v-24h40v24h29v100z"/><path d="M632 330h138l-18-18H650z"/>
            </g>
          </svg>
        </div>
        <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-6 pb-16 pt-10 text-center">
          <div className="mb-7 flex items-center gap-3 text-[9px] uppercase tracking-[.36em] text-[#d6a46a]"><span className="h-px w-10 bg-[#d6a46a]/50"/>A digital heritage experience<span className="h-px w-10 bg-[#d6a46a]/50"/></div>
          <div className="mb-5 grid h-16 w-16 place-items-center border border-[#d6a46a]/55 bg-[#17271f]/70 text-[#e9ddc7]"><Mountain size={31}/></div>
          <p className="text-[10px] font-semibold tracking-[.5em] text-[#d6a46a]">OMKARVERSE</p>
          <h1 className="mt-4 font-display text-5xl leading-[.95] tracking-[.02em] text-[#f4f0e8] sm:text-7xl md:text-8xl">RAIGAD</h1>
          <p className="mt-3 font-serif text-xl tracking-[.18em] text-[#d6a46a] sm:text-2xl">दुर्गराज रायगड</p>
          <p className="mt-6 max-w-2xl text-sm leading-7 text-[#e9ddc7]/75 sm:text-base">Explore the hill capital of Chhatrapati Shivaji Maharaj through an interactive 3D heritage landscape. Discover its gateways, royal precinct, temples, water systems, bastions and dramatic Sahyadri cliffs.</p>
          <button type="button" onClick={() => { setOpening(true); window.setTimeout(() => setEntered(true), 900); }} disabled={opening} className="group mt-9 inline-flex items-center gap-4 border border-[#d6a46a]/65 bg-[#d6a46a] px-8 py-4 text-[10px] font-bold uppercase tracking-[.24em] text-[#111b2b] transition hover:border-[#f4d39a] hover:bg-[#f4d39a] disabled:cursor-wait">
            {opening ? "Opening Raigad" : "Explore the fort"} <ArrowRight size={15} className="transition-transform group-hover:translate-x-1"/>
          </button>
          <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-[9px] uppercase tracking-[.18em] text-[#e9ddc7]/45"><span className="inline-flex items-center gap-2"><MapPinned size={12}/> Interactive site map</span><span>WASD · Move</span><span>Mouse · Look around</span><span>E · Discover</span></div>
          <p className="mt-7 max-w-xl text-[9px] leading-5 text-[#e9ddc7]/35">A digital interpretive reconstruction for learning and tourism. Individual structures and routes will be refined against verified survey and conservation records.</p>
        </div>
        <div className="absolute bottom-5 left-0 right-0 flex items-center justify-center px-6 text-[8px] uppercase tracking-[.2em] text-[#e9ddc7]/30"><span>Raigad Fort · Maharashtra · India</span></div>
      </section>}
    </main>
  );
}
