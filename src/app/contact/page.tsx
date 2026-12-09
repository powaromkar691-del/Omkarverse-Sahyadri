import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Github, Linkedin } from "lucide-react";

export default function ContactPage() {
  return <main className="min-h-screen bg-[#101915] px-6 py-10 text-[#f4f0e8] md:px-16 md:py-14">
    <header className="flex items-center justify-between"><Link href="/" className="flex items-center gap-2 text-xs uppercase tracking-[.16em] text-[#e9ddc7]/65 hover:text-[#e87522]"><ArrowLeft size={15}/> Return to the world</Link><span className="eyebrow">The final horizon</span></header>
    <section className="mx-auto flex min-h-[75vh] max-w-5xl flex-col justify-center py-20">
      <p className="eyebrow">Open to conversations</p>
      <h1 className="display-title mt-5 max-w-4xl text-5xl leading-tight md:text-7xl">Good ideas begin <span className="text-[#d6a46a]">with a conversation.</span></h1>
      <p className="mt-8 max-w-2xl text-base leading-8 text-[#e9ddc7]/70">Interested in technology, thoughtful products, collaboration or exchanging what we are learning? Connect through the public profiles below.</p>
      <div className="mt-12 flex flex-wrap gap-4">
        <a href="https://www.linkedin.com/in/omkarpowar1" target="_blank" rel="noreferrer" className="enter-link text-xs"><Linkedin size={15}/> Connect on LinkedIn <ArrowUpRight size={13}/></a>
        <a href="https://github.com/powaromkar691-del" target="_blank" rel="noreferrer" className="enter-link text-xs"><Github size={15}/> Explore GitHub <ArrowUpRight size={13}/></a>
      </div>
      <p className="mt-20 border-t border-white/10 pt-6 text-xs text-[#e9ddc7]/40">OMKARVERSE: SAHYADRI · Maharashtra, India</p>
    </section>
  </main>;
}
