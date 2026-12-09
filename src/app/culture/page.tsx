import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BookOpen, DoorOpen, Flower2, Footprints, Home, Leaf, Music2 } from "lucide-react";

const wadaSequence = [
  ["01", "Dindi / entrance", "A street-facing main gate creates a threshold between the public lane and the household courtyard."],
  ["02", "Chowk / courtyard", "An open-to-sky centre brings daylight, air and household activity into the plan."],
  ["03", "Osari / veranda", "A shaded edge mediates between the courtyard and the more private interior rooms."],
  ["04", "Majghar", "The middle hall forms an important interior space in the traditional house sequence."],
  ["05", "Kitchen & rear yard", "The plan can continue toward the kitchen and a more service-oriented rear courtyard."],
];

const principles = [
  ["Material follows place", "Timber, brick, basalt, lime, earth and roof tile vary with region, climate, wealth and availability. There is no single universal wada template."],
  ["Courtyard is the organiser", "The open chowk is not decoration. It shapes circulation, light, ventilation and the relationship between household spaces."],
  ["Living heritage, not a stage set", "A wada is a lived residential typology. The environment should feel inhabited through thresholds, shade, craft and everyday objects—not random ornament."],
];

const sceneDetails = [
  ["Chowk & Tulsi Vrindavan", "An open central court with a raised Tulsi platform, rangoli inlay, stone paving and a clear circulation zone."],
  ["Osari & timber frame", "Four veranda wings use raised stone post footings, timber uprights, capitals, brackets, tie members and exposed eaves."],
  ["Roof & rainwater", "Layered terracotta roof planes, repeated tile battens, ridge caps, verge boards and drip outlets establish a coherent roof silhouette."],
  ["Facade & thresholds", "Shuttered window surrounds, timber door leaves, brass-toned hardware, stone sills, a defined entry passage and a toran mark transitions."],
  ["Household life", "A well, water jars, storage vessels, woven-look baskets, seating, oil lamps, a cooking hearth and a firewood shelter give the compound everyday functions."],
  ["Village edge", "Cultivation beds, a water trough, gathering pavilion, dwelling veranda, trees, ground cover and foot-worn paths connect the wider settlement."],
];

export default function CulturePage() {
  return <main className="min-h-screen overflow-hidden bg-[#101915] text-[#f4f0e8]">
    <header className="flex items-center justify-between px-6 py-7 md:px-14">
      <Link href="/" className="flex items-center gap-2 text-xs uppercase tracking-[.16em] text-[#e9ddc7]/65 transition hover:text-[#e87522]"><ArrowLeft size={15}/> Return to the world</Link>
      <span className="eyebrow">Cultural landscape · Maharashtra</span>
    </header>

    <section className="relative px-6 pb-20 pt-16 md:px-14 md:pb-28 md:pt-24">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_22%,rgba(166,104,54,.19),transparent_42%),linear-gradient(135deg,transparent_45%,rgba(39,65,48,.3))]" />
      <div className="relative mx-auto max-w-6xl">
        <p className="eyebrow">The village beyond the fort</p>
        <h1 className="display-title mt-6 max-w-5xl text-5xl leading-[1.08] md:text-8xl">A living weave of <span className="text-[#d6a46a]">place & people.</span></h1>
        <p className="mt-8 max-w-2xl text-base leading-8 text-[#e9ddc7]/70 md:text-lg">A carefully interpreted cultural landscape—where the courtyard logic of the Maharashtrian wada, regional building craft and distinct community art traditions are represented with context rather than blended into one generic aesthetic.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <span className="rounded-full border border-[#d6a46a]/35 px-4 py-2 text-[10px] uppercase tracking-[.16em] text-[#d6a46a]">Wada architecture</span>
          <span className="rounded-full border border-[#d6a46a]/35 px-4 py-2 text-[10px] uppercase tracking-[.16em] text-[#d6a46a]">Regional craft</span>
          <span className="rounded-full border border-[#d6a46a]/35 px-4 py-2 text-[10px] uppercase tracking-[.16em] text-[#d6a46a]">Living traditions</span>
        </div>
      </div>
    </section>

    <section className="border-y border-white/10 bg-[#17251e] px-6 py-20 md:px-14">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[.8fr_1.2fr]">
        <div>
          <div className="flex items-center gap-3 text-[#d6a46a]"><Home size={18}/><p className="eyebrow">01 · The wada</p></div>
          <h2 className="display-title mt-6 text-4xl md:text-5xl">A house organised around the <span className="text-[#d6a46a]">chowk.</span></h2>
          <p className="mt-6 text-sm leading-7 text-[#e9ddc7]/65">The Maharashtra Gazetteers describe a traditional large house entered from the street through a main gate into a courtyard, with a raised veranda, middle hall, kitchen and rear yard. A Tulsi Vrindavan may sit in the courtyard or backyard. This is a documented spatial sequence—not a claim that every regional house was identical.</p>
          <a href="https://gazetteers.maharashtra.gov.in/cultural.maharashtra.gov.in/english/gazetteer/land_and_people/L%20%26%20P%20pdf/Chapter%20VI/1%20Chapter%20VI%20Terrutiruak%20Groups%20--%20Village%2C%20Town%20%26%20City.pdf#page=8" target="_blank" rel="noreferrer" className="mt-7 inline-flex items-center gap-2 text-xs text-[#d6a46a] hover:text-[#e87522]">Read Maharashtra Gazetteers <ArrowUpRight size={14}/></a>
        </div>
        <div className="rounded-[2rem] border border-[#d6a46a]/20 bg-[#101915] p-6 md:p-9">
          <div className="mb-5 flex items-center justify-between"><span className="eyebrow">Illustrative spatial sequence</span><span className="text-[10px] text-[#e9ddc7]/35">Not a measured plan</span></div>
          <div className="grid gap-2">
            {wadaSequence.map(([number, title, copy], index) => <div key={number} className="grid grid-cols-[42px_1fr] gap-4 rounded-xl border border-white/10 p-4" style={{ marginLeft: index === 0 || index === 4 ? "0" : "1.25rem", marginRight: index === 0 || index === 4 ? "0" : "1.25rem" }}>
              <span className="font-display text-lg text-[#e87522]">{number}</span>
              <div><h3 className="text-sm font-semibold text-[#f4f0e8]">{title}</h3><p className="mt-1 text-xs leading-5 text-[#e9ddc7]/55">{copy}</p></div>
            </div>)}
          </div>
          <div className="mt-5 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[.18em] text-[#d6a46a]/75"><DoorOpen size={13}/> Street → courtyard → home</div>
        </div>
      </div>
    </section>

    <section className="px-6 py-20 md:px-14 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center gap-3 text-[#d6a46a]"><Flower2 size={18}/><p className="eyebrow">02 · Craft & detail</p></div>
        <h2 className="display-title mt-5 max-w-3xl text-4xl md:text-6xl">Details that belong to <span className="text-[#d6a46a]">their place.</span></h2>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {principles.map(([title, copy], index) => <article key={title} className="glass rounded-2xl p-7 md:p-8"><span className="font-display text-sm text-[#e87522]">0{index + 1}</span><h3 className="display-title mt-8 text-2xl">{title}</h3><p className="mt-4 text-sm leading-7 text-[#e9ddc7]/60">{copy}</p></article>)}
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-white/10 bg-[#17251e] p-7"><h3 className="text-sm font-semibold">Architectural evidence</h3><p className="mt-3 text-sm leading-7 text-[#e9ddc7]/60">A conservation record for a wada in Kalyan documents a courtyard form, a Tulsi Vrindavan, basalt plinth, timber framing, brick infill and tiled roof. It is a specific case study, not a universal specification.</p><a href="https://www.mmrhcs.org.in/images/documents/projects/precinct-studies/Conservation_Urban_Heritage_of_Kalyan/Kalyan%20performa%20report.pdf#page=56" target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-xs text-[#d6a46a]">View conservation record <ArrowUpRight size={13}/></a></article>
          <article className="rounded-2xl border border-white/10 bg-[#17251e] p-7"><h3 className="text-sm font-semibold">Regional variation</h3><p className="mt-3 text-sm leading-7 text-[#e9ddc7]/60">Wada forms differ across Maharashtra's regions and social contexts. The design will use reference-led elements and avoid mixing unrelated motifs simply because they look decorative.</p><a href="https://orca.cardiff.ac.uk/id/eprint/55688/" target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-xs text-[#d6a46a]">Explore architectural research <ArrowUpRight size={13}/></a></article>
        </div>
      </div>
    </section>

    <section className="border-y border-white/10 bg-[#17251e] px-6 py-20 md:px-14 md:py-24">
      <div className="mx-auto max-w-6xl">
        <p className="eyebrow">03 · The interactive wada environment</p>
        <h2 className="display-title mt-5 max-w-4xl text-4xl md:text-6xl">A compound built around <span className="text-[#d6a46a]">daily life.</span></h2>
        <p className="mt-6 max-w-3xl text-sm leading-7 text-[#e9ddc7]/65">The current world contains a detailed procedural interpretation of a courtyard-centred rural compound. These elements are designed as one connected place—not as a collection of unrelated decorative props.</p>
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sceneDetails.map(([title, copy], index) => <article key={title} className="rounded-2xl border border-white/10 bg-[#101915] p-6">
            <span className="font-display text-sm text-[#e87522]">0{index + 1}</span>
            <h3 className="mt-5 text-base font-semibold">{title}</h3>
            <p className="mt-3 text-sm leading-6 text-[#e9ddc7]/60">{copy}</p>
          </article>)}
        </div>
        <div className="mt-8 rounded-2xl border border-[#d6a46a]/20 bg-[#101915]/70 p-6 md:p-8">
          <p className="eyebrow">Current fidelity boundary</p>
          <p className="mt-3 max-w-4xl text-sm leading-7 text-[#e9ddc7]/65">The scene is an interpretive, procedural prototype, not a measured reconstruction of a named historic wada. Regional material references guide the design, but final architectural fidelity still requires a selected reference building, measured drawings, conservation documentation and rights-cleared photography.</p>
        </div>
      </div>
    </section>

    <section className="border-y border-white/10 bg-[#17251e] px-6 py-20 md:px-14 md:py-24">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1fr]">
        <div>
          <div className="flex items-center gap-3 text-[#d6a46a]"><Footprints size={18}/><p className="eyebrow">04 · Community traditions</p></div>
          <h2 className="display-title mt-6 text-4xl md:text-5xl">Culture is not one <span className="text-[#d6a46a]">pattern.</span></h2>
          <p className="mt-6 text-sm leading-7 text-[#e9ddc7]/65">Warli art belongs to the Warli Adivasi community, with a distinct visual language and relationship to everyday life, ritual and nature. It is not a generic decoration for all Maharashtrian homes or Maratha fort architecture.</p>
          <a href="https://icharchive.intach.org/Detail/collections/199" target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 text-xs text-[#d6a46a]">INTACH Warli documentation <ArrowUpRight size={14}/></a>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <article className="rounded-2xl border border-white/10 bg-[#101915] p-7"><Leaf size={20} className="text-[#d6a46a]"/><h3 className="mt-5 text-lg font-semibold">Warli visual storytelling</h3><p className="mt-3 text-sm leading-6 text-[#e9ddc7]/55">A community-specific art practice, represented with attribution and context rather than copied as a generic tribal motif.</p></article>
          <article className="rounded-2xl border border-white/10 bg-[#101915] p-7"><Music2 size={20} className="text-[#d6a46a]"/><h3 className="mt-5 text-lg font-semibold">Tarpa & community life</h3><p className="mt-3 text-sm leading-6 text-[#e9ddc7]/55">Music, dance, work and ritual traditions should be represented through researched sources and, where possible, community-created or licensed assets.</p></article>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-6xl rounded-2xl border border-[#d6a46a]/20 bg-[#101915]/70 p-6 md:p-8">
        <div className="flex items-center gap-3"><BookOpen size={17} className="text-[#d6a46a]"/><p className="eyebrow">Representation standard</p></div>
        <p className="mt-4 max-w-4xl text-sm leading-7 text-[#e9ddc7]/65">The village will distinguish Maharashtrian wada architecture, regional rural building traditions and the specific cultural practices of Adivasi communities. No sacred symbols, ritual objects, clothing or performance traditions will be used as interchangeable visual props.</p>
        <a href="https://dgipr.maharashtra.gov.in/sites/default/files/2020-08/MAhead-MAY%202015_0.pdf#page=36" target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-xs text-[#d6a46a]">Maharashtra Ahead · Warli documentation <ArrowUpRight size={13}/></a>
      </div>
    </section>

    <section className="px-6 py-20 md:px-14 md:py-24">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 md:flex-row md:items-end">
        <div><p className="eyebrow">A world still being built</p><h2 className="display-title mt-5 max-w-3xl text-4xl md:text-6xl">Grounded in memory. <span className="text-[#d6a46a]">Open to tomorrow.</span></h2><p className="mt-5 max-w-xl text-sm leading-7 text-[#e9ddc7]/60">The interactive village compound is now populated with a connected set of architectural, household and landscape elements. Further high-fidelity replacement assets will be introduced only when their reference, regional context and rights are clear.</p></div>
        <Link href="/journey" className="enter-link self-start text-xs">Continue the journey <ArrowUpRight size={14}/></Link>
      </div>
    </section>
    <footer className="border-t border-white/10 px-6 py-7 text-xs text-[#e9ddc7]/40 md:px-14">OMKARVERSE: SAHYADRI · Cultural landscape research notes</footer>
  </main>;
}
