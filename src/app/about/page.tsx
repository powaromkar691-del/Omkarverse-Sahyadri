import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Github, Linkedin } from "lucide-react";

const principles = [
  ["Build to understand", "I learn by turning questions into prototypes, testing ideas and improving what does not work."],
  ["Stay multidisciplinary", "I am curious about software, product thinking, emerging technology and the systems around them."],
  ["Keep the roots visible", "The Sahyadris and Maharashtra's heritage shape the visual language of this portfolio, while the work looks toward the future."]
];

export default function AboutPage() {
  return <main className="min-h-screen bg-[#101915] px-6 py-10 text-[#f4f0e8] md:px-16 md:py-14">
    <header className="flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2 text-xs uppercase tracking-[.16em] text-[#e9ddc7]/65 hover:text-[#e87522]"><ArrowLeft size={15}/> Return to the world</Link>
      <span className="eyebrow">The traveller</span>
    </header>
    <section className="mx-auto max-w-5xl py-20">
      <p className="eyebrow">A little about the builder</p>
      <h1 className="display-title mt-5 max-w-4xl text-5xl leading-tight md:text-7xl">Curiosity is the <span className="text-[#d6a46a]">starting point.</span></h1>
      <p className="mt-9 max-w-3xl text-lg leading-9 text-[#e9ddc7]/75">I am an engineering student and a continuous learner, interested in exploring ideas across disciplines and building useful things from what I discover. This portfolio is a living record of projects, experiments, learning and the lessons in between.</p>
      <div className="mt-14 grid gap-5 md:grid-cols-3">{principles.map(([title, copy], index) => <article key={title} className="glass rounded-2xl p-7"><span className="font-display text-sm text-[#e87522]">0{index + 1}</span><h2 className="display-title mt-8 text-2xl">{title}</h2><p className="mt-4 text-sm leading-7 text-[#e9ddc7]/60">{copy}</p></article>)}</div>
      <div className="mt-16 flex flex-wrap gap-4">
        <a href="https://github.com/powaromkar691-del" target="_blank" rel="noreferrer" className="enter-link text-xs"><Github size={15}/> GitHub <ArrowUpRight size={13}/></a>
        <a href="https://www.linkedin.com/in/omkarpowar1" target="_blank" rel="noreferrer" className="enter-link text-xs"><Linkedin size={15}/> LinkedIn <ArrowUpRight size={13}/></a>
      </div>
    </section>
  </main>;
}
