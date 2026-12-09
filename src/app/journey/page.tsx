import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUpRight, Compass, Hammer, Mountain, Repeat2, Share2 } from "lucide-react";
import { projects } from "@/data/projects";

const chapters = [
  {
    n: "01",
    title: "Observe before building",
    label: "Curiosity",
    text: "Start with questions. Look closely at how people, systems and technologies behave; read beyond the obvious answer; connect ideas across disciplines.",
    detail: "The strongest starting point is a better question.",
    Icon: Compass
  },
  {
    n: "02",
    title: "Turn ideas into working things",
    label: "Creation",
    text: "Choose tools to fit the problem, shape a practical first version and make deliberate decisions about architecture, experience and constraints.",
    detail: "A concept earns its shape through implementation.",
    Icon: Hammer
  },
  {
    n: "03",
    title: "Test, learn, refine",
    label: "Engineering",
    text: "Look for edge cases, measure what matters, debug the uncomfortable parts and improve the result. A prototype is a beginning, not proof of completion.",
    detail: "Iteration is where craft becomes visible.",
    Icon: Repeat2
  },
  {
    n: "04",
    title: "Leave a useful trail",
    label: "Contribution",
    text: "Document the process: what worked, what failed, what changed and what someone else can reuse. Share discoveries without hiding the difficult parts.",
    detail: "Learning compounds when it is shared.",
    Icon: Share2
  }
];

export default function JourneyPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#101915] text-[#f4f0e8]">
      <div className="pointer-events-none fixed inset-0 opacity-30" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(199,161,91,0.16),transparent_55%)]" />
        <div className="absolute -right-40 top-72 h-[32rem] w-[32rem] rounded-full border border-[#c7a15b]/10" />
        <div className="absolute -right-24 top-88 h-[25rem] w-[25rem] rounded-full border border-[#c7a15b]/10" />
      </div>

      <header className="relative z-10 flex items-center justify-between px-6 py-8 md:px-16">
        <Link href="/" className="flex items-center gap-2 text-[10px] uppercase tracking-[.17em] text-[#e9ddc7]/65 transition hover:text-[#e87522]">
          <ArrowLeft size={15} /> Return to the world
        </Link>
        <span className="eyebrow">OMKARVERSE · FIELD NOTES 01</span>
      </header>

      <section className="relative mx-auto max-w-6xl px-6 pb-24 pt-16 md:px-16 md:pt-24">
        <div className="absolute right-10 top-16 hidden h-64 w-64 items-center justify-center rounded-full border border-[#c7a15b]/20 md:flex" aria-hidden="true">
          <div className="h-48 w-48 rounded-full border border-dashed border-[#c7a15b]/25" />
          <Mountain className="absolute text-[#c7a15b]/65" size={76} strokeWidth={0.8} />
        </div>
        <p className="eyebrow flex items-center gap-3"><span className="h-px w-8 bg-[#e87522]" /> THE TRAIL IS STILL UNFOLDING</p>
        <h1 className="display-title mt-7 max-w-4xl text-5xl leading-[1.05] md:text-8xl">
          Progress is a<br /><span className="text-[#d6a46a]">practice.</span>
        </h1>
        <p className="mt-8 max-w-2xl text-base leading-8 text-[#e9ddc7]/70 md:text-lg">
          A personal record of curiosity becoming capability. Not a wall of trophies, but the work behind them: questions, experiments, engineering decisions, mistakes and the discipline to continue.
        </p>
        <div className="mt-12 flex flex-wrap items-center gap-5">
          <Link href="/projects" className="enter-link text-xs">Explore the work <ArrowUpRight size={14} /></Link>
          <span className="text-[10px] uppercase tracking-[.18em] text-[#e9ddc7]/35">Rooted in heritage · Oriented toward what is next</span>
        </div>
        <div className="mt-20 flex items-center gap-4 text-[10px] uppercase tracking-[.2em] text-[#d6a46a]/75">
          <span className="h-10 w-px bg-gradient-to-b from-[#e87522] to-transparent" />
          The method
          <ArrowDown size={13} />
        </div>
      </section>

      <section className="relative mx-auto max-w-6xl px-6 pb-28 md:px-16">
        <div className="mb-12 grid gap-5 md:grid-cols-[1fr_1.1fr] md:items-end">
          <div>
            <p className="eyebrow">Four movements · One continuous trail</p>
            <h2 className="display-title mt-4 text-4xl md:text-5xl">How the work moves.</h2>
          </div>
          <p className="max-w-xl text-sm leading-7 text-[#e9ddc7]/55">These are principles, not dated achievements. Each project moves through them differently, and the process remains open to revision.</p>
        </div>

        <div className="relative">
          <div className="absolute bottom-12 left-[23px] top-12 hidden w-px bg-gradient-to-b from-[#e87522]/70 via-[#c7a15b]/30 to-transparent md:block" />
          <div className="space-y-4">
            {chapters.map(({ n, title, label, text, detail, Icon }) => (
              <article key={n} className="glass relative grid gap-6 rounded-2xl p-6 md:grid-cols-[72px_1fr_1fr] md:items-center md:gap-9 md:p-9">
                <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-[#c7a15b]/35 bg-[#172d25] text-[#e87522]">
                  <span className="font-display text-sm">{n}</span>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[.2em] text-[#d6a46a]">{label}</p>
                  <h3 className="display-title mt-2 text-2xl md:text-3xl">{title}</h3>
                </div>
                <div>
                  <p className="text-sm leading-7 text-[#e9ddc7]/65">{text}</p>
                  <p className="mt-4 flex items-center gap-2 text-[10px] uppercase tracking-[.13em] text-[#d6a46a]/80"><Icon size={14} /> {detail}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#17251e]/65">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-[.8fr_1.2fr] md:px-16 md:py-24">
          <div>
            <p className="eyebrow">Current expeditions</p>
            <h2 className="display-title mt-4 text-4xl md:text-5xl">Ideas under construction.</h2>
          </div>
          <div>
            <p className="max-w-2xl text-sm leading-7 text-[#e9ddc7]/60">The projects below represent different problem spaces. Their case studies describe scope and implementation status rather than presenting plans as finished products.</p>
            <div className="mt-8 divide-y divide-white/10">
              {projects.map((project) => (
                <Link key={project.slug} href={`/projects/${project.slug}`} className="group flex items-center justify-between gap-5 py-5">
                  <div>
                    <p className="text-[10px] uppercase tracking-[.18em] text-[#d6a46a]">{project.number} · {project.category}</p>
                    <h3 className="display-title mt-2 text-2xl transition group-hover:text-[#d6a46a]">{project.title}</h3>
                    <p className="mt-2 text-xs text-[#e9ddc7]/45">{project.status}</p>
                  </div>
                  <ArrowUpRight className="shrink-0 text-[#e87522] transition group-hover:-translate-y-1 group-hover:translate-x-1" size={20} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20 md:px-16 md:py-24">
        <p className="eyebrow">The next ridge</p>
        <h2 className="display-title mt-4 max-w-3xl text-4xl leading-tight md:text-6xl">Keep learning. Keep building. <span className="text-[#d6a46a]">Keep moving.</span></h2>
        <p className="mt-6 max-w-2xl text-sm leading-7 text-[#e9ddc7]/60">This journey is deliberately unfinished. New work, lessons and direction will be added as they become real—not before.</p>
        <div className="mt-10 flex flex-wrap gap-6">
          <Link href="/about" className="enter-link text-xs">About the explorer <ArrowUpRight size={14} /></Link>
          <Link href="/contact" className="enter-link text-xs">Start a conversation <ArrowUpRight size={14} /></Link>
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-7 text-center text-[10px] uppercase tracking-[.2em] text-[#e9ddc7]/35 md:px-16">
        OMKARVERSE: SAHYADRI · Rooted in heritage. Driven by curiosity. Built for the future.
      </footer>
    </main>
  );
}
