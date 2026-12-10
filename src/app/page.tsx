"use client";

import dynamic from "next/dynamic";
import { ArrowUpRight, Github, Linkedin, Map, Sparkles } from "lucide-react";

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
  const openProject = (slug: string) => {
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
  };

  return (
    <main className="fixed inset-0 h-[100svh] w-full overflow-hidden bg-[#101915] text-[#f4f0e8]">
      <div className="absolute inset-0">
        <Experience onProject={openProject} />
      </div>
      <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(8,14,11,.62)_0%,transparent_20%,transparent_72%,rgba(8,14,11,.48)_100%)]" />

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
