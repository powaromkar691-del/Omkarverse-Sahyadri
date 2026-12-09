import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

const chapters = [
  { n: "01", title: "Explore", text: "Follow curiosity across disciplines. Ask questions, study how things work and connect ideas that might not usually sit together." },
  { n: "02", title: "Build", text: "Turn an idea into a working experiment. Choose tools for the problem, create a first version and make the important decisions visible." },
  { n: "03", title: "Iterate", text: "Test assumptions, find edge cases, learn from failures and improve the experience instead of stopping at the first demo." },
  { n: "04", title: "Share", text: "Document projects, useful discoveries and mistakes so the learning can help someone else too." }
];

export default function JourneyPage() {
  return <main className="min-h-screen bg-[#101915] px-6 py-10 text-[#f4f0e8] md:px-16 md:py-14">
    <header className="flex items-center justify-between"><Link href="/" className="flex items-center gap-2 text-xs uppercase tracking-[.16em] text-[#e9ddc7]/65 hover:text-[#e87522]"><ArrowLeft size={15}/> Return to the world</Link><span className="eyebrow">Sahyadri journey</span></header>
    <section className="mx-auto max-w-5xl py-20"><p className="eyebrow">The trail is still unfolding</p><h1 className="display-title mt-5 max-w-4xl text-5xl leading-tight md:text-7xl">Progress is a <span className="text-[#d6a46a]">practice.</span></h1>
      <p className="mt-8 max-w-2xl text-base leading-8 text-[#e9ddc7]/70">This is not a list of trophies. It is the process behind the work: curiosity, deliberate practice, experiments, mistakes and the decision to keep learning.</p>
      <div className="mt-16 space-y-5">{chapters.map((chapter) => <article key={chapter.n} className="glass grid gap-5 rounded-2xl p-7 md:grid-cols-[90px_1fr] md:p-9"><span className="font-display text-3xl text-[#e87522]">{chapter.n}</span><div><h2 className="display-title text-3xl">{chapter.title}</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-[#e9ddc7]/65">{chapter.text}</p></div></article>)}</div>
      <Link href="/projects" className="enter-link mt-12 text-xs">Explore the projects <ArrowUpRight size={14}/></Link>
    </section>
  </main>;
}
