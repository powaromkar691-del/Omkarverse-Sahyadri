import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Compass, Github, Linkedin, Lightbulb, Network, Terminal } from "lucide-react";

const conversations = [
  {
    number: "01",
    icon: Terminal,
    title: "Engineering & systems",
    copy: "Software engineering, developer tooling, operating systems, cybersecurity and the craft of making reliable things."
  },
  {
    number: "02",
    icon: Lightbulb,
    title: "Ideas into useful products",
    copy: "Applied AI, thoughtful product design, energy optimisation, civic technology and experiments worth testing."
  },
  {
    number: "03",
    icon: Network,
    title: "Learning in public",
    copy: "Sharing practical lessons, exchanging perspectives, collaborating across disciplines and building alongside curious people."
  }
];

export default function ContactPage() {
  return <main className="relative min-h-screen overflow-hidden bg-[#101915] px-6 py-8 text-[#f4f0e8] md:px-12 md:py-10">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="absolute -right-40 -top-48 h-[34rem] w-[34rem] rounded-full bg-[#294737]/45 blur-3xl" />
      <div className="absolute -bottom-64 -left-40 h-[34rem] w-[34rem] rounded-full bg-[#8c542e]/15 blur-3xl" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c7a15b]/60 to-transparent" />
    </div>

    <header className="relative z-10 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2 text-xs uppercase tracking-[.16em] text-[#e9ddc7]/65 transition hover:text-[#e87522]"><ArrowLeft size={15}/> Return to the world</Link>
      <span className="eyebrow hidden sm:inline">The final horizon · 06</span>
      <Link href="/projects" className="text-[10px] uppercase tracking-[.16em] text-[#e9ddc7]/65 transition hover:text-[#e87522]">Explore work <ArrowUpRight className="ml-1 inline" size={13}/></Link>
    </header>

    <section className="relative z-10 mx-auto max-w-6xl pb-20 pt-24 md:pb-28 md:pt-32">
      <div className="grid gap-12 lg:grid-cols-[1.2fr_.8fr] lg:items-end">
        <div>
          <div className="mb-7 flex items-center gap-3"><span className="h-px w-10 bg-[#e87522]"/><p className="eyebrow">Open to meaningful conversations</p></div>
          <h1 className="display-title max-w-4xl text-5xl leading-[1.08] md:text-7xl lg:text-[5.4rem]">The next chapter is <span className="text-[#d6a46a]">built together.</span></h1>
          <p className="mt-8 max-w-2xl text-base leading-8 text-[#e9ddc7]/70 md:text-lg">I’m an engineering student and continuous learner drawn to software, systems and ideas that can make a practical difference. If you are building, researching, learning or exploring something interesting, let’s connect.</p>
        </div>
        <aside className="glass rounded-3xl p-7 md:p-8">
          <p className="eyebrow">Find me across the web</p>
          <div className="mt-6 grid gap-3">
            <a href="https://www.linkedin.com/in/omkarpowar1" target="_blank" rel="noreferrer" className="group flex items-center justify-between rounded-2xl border border-[#e9ddc7]/15 bg-[#e9ddc7]/[.035] p-5 transition hover:border-[#d6a46a]/60 hover:bg-[#e9ddc7]/[.07]">
              <span className="flex items-center gap-4"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#d6a46a]/15 text-[#d6a46a]"><Linkedin size={19}/></span><span><span className="block text-sm font-semibold">LinkedIn</span><span className="mt-1 block text-xs text-[#e9ddc7]/50">Connect and start a conversation</span></span></span>
              <ArrowUpRight size={17} className="text-[#d6a46a] transition group-hover:-translate-y-1 group-hover:translate-x-1"/>
            </a>
            <a href="https://github.com/powaromkar691-del" target="_blank" rel="noreferrer" className="group flex items-center justify-between rounded-2xl border border-[#e9ddc7]/15 bg-[#e9ddc7]/[.035] p-5 transition hover:border-[#d6a46a]/60 hover:bg-[#e9ddc7]/[.07]">
              <span className="flex items-center gap-4"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#d6a46a]/15 text-[#d6a46a]"><Github size={19}/></span><span><span className="block text-sm font-semibold">GitHub</span><span className="mt-1 block text-xs text-[#e9ddc7]/50">Explore code and experiments</span></span></span>
              <ArrowUpRight size={17} className="text-[#d6a46a] transition group-hover:-translate-y-1 group-hover:translate-x-1"/>
            </a>
          </div>
          <p className="mt-5 text-[10px] leading-5 text-[#e9ddc7]/40">Public profiles · External links open in a new tab</p>
        </aside>
      </div>

      <div className="mt-24 border-t border-[#e9ddc7]/15 pt-8 md:mt-32">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div><p className="eyebrow">What I enjoy exploring</p><h2 className="display-title mt-4 text-3xl md:text-4xl">Good conversations start with shared curiosity.</h2></div>
          <p className="max-w-sm text-sm leading-6 text-[#e9ddc7]/50">A few themes that naturally bring me into the room.</p>
        </div>
        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {conversations.map(({ number, icon: Icon, title, copy }) => <article key={number} className="group rounded-2xl border border-[#e9ddc7]/15 bg-[#e9ddc7]/[.025] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#d6a46a]/45 hover:bg-[#e9ddc7]/[.045]">
            <div className="flex items-center justify-between"><span className="font-display text-sm text-[#e87522]">{number}</span><Icon size={19} className="text-[#d6a46a]/80"/></div>
            <h3 className="mt-10 font-display text-xl text-[#f4f0e8]">{title}</h3>
            <p className="mt-4 text-sm leading-7 text-[#e9ddc7]/55">{copy}</p>
          </article>)}
        </div>
      </div>

      <div className="mt-20 flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#c7a15b]/25 bg-gradient-to-br from-[#294737]/55 to-[#172d25]/35 p-7 md:mt-24 md:flex-row md:items-center md:p-10">
        <div><p className="eyebrow">Keep exploring</p><h2 className="display-title mt-3 text-3xl md:text-4xl">There’s more beyond the horizon.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-[#e9ddc7]/60">Browse the projects, follow the learning trail or return to the Sahyadri world.</p></div>
        <div className="flex flex-wrap gap-3">
          <Link href="/projects" className="enter-link text-[10px]"><Compass size={14}/> View projects <ArrowUpRight size={13}/></Link>
          <Link href="/" className="enter-link text-[10px]">Return home <ArrowUpRight size={13}/></Link>
        </div>
      </div>
    </section>

    <footer className="relative z-10 mx-auto flex max-w-6xl flex-col justify-between gap-3 border-t border-[#e9ddc7]/15 py-6 text-[10px] uppercase tracking-[.15em] text-[#e9ddc7]/40 sm:flex-row">
      <span>OMKARVERSE: SAHYADRI</span><span>Rooted in heritage · Driven by curiosity · Built for the future</span><span>Maharashtra, India</span>
    </footer>
  </main>;
}
