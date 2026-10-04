import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { MountainArt } from "@/components/mountain-art";
import { SiteShell } from "@/components/site-shell";
import { tattoos, sampleProducts } from "@/lib/lmk-data";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "LMK — Interdisciplinary artist" },
    { name: "description", content: "LMK creates work across tattoo, installation, projects, and limited editions." },
    { property: "og:title", content: "LMK — Interdisciplinary artist" },
    { property: "og:description", content: "Tattoo, installation, projects, and limited editions by LMK." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

function Index() {
  return (
    <SiteShell>
      <section className="relative isolate overflow-hidden border-b border-structure/60">
        <MountainArt seed={7} stripes density={34} className="absolute inset-0 -z-20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/75 to-background/10 md:bg-gradient-to-r md:from-background/90 md:via-background/55 md:to-transparent" />
        <div className="mx-auto grid min-h-[calc(100svh-5rem)] max-w-screen-2xl grid-cols-12 gap-4 px-5 pb-12 pt-10 md:min-h-[calc(100vh-5rem)] md:px-8 md:pb-24 md:pt-14">
        <div className="col-span-12 flex flex-col justify-end py-6 md:col-span-7 md:justify-center md:py-12 lg:col-span-6">
          <span className="mb-5 text-xs font-semibold uppercase text-metadata">LMK / Interdisciplinary artist</span>
          <h1 className="break-words font-display text-5xl uppercase leading-[0.92] sm:text-5xl lg:text-6xl">Discipline<br />as <span className="text-discipline">constraint</span></h1>
          <p className="mt-8 max-w-md text-lg leading-relaxed text-muted-foreground">A practice moving between permanent lines, spatial work, independent projects, and limited objects.</p>
          <Link to="/projects" className="mt-10 inline-flex w-fit items-center gap-3 bg-discipline px-4 py-3 text-sm font-semibold uppercase text-primary-foreground transition-colors hover:bg-interactive">View all projects <ArrowRight size={16} /></Link>
        </div>
        </div>
      </section>

      <section className="border-y border-structure/60 bg-structure/10 px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto grid max-w-screen-2xl gap-16 md:gap-20 lg:grid-cols-2">
          <div>
            <span className="text-xs font-semibold uppercase text-discipline">01 / Ink</span>
            <h2 className="mt-5 font-display text-4xl uppercase">LMKtattoo</h2>
            <p className="my-6 max-w-md text-muted-foreground">Fine-line, geometric, figurative, botanical, typographic, and blackwork pieces.</p>
            <div className="grid grid-cols-2 gap-4"><img src={tattoos[5].src} alt={tattoos[5].alt} className="aspect-square w-full object-cover" /><img src={tattoos[7].src} alt={tattoos[7].alt} className="aspect-square w-full object-cover" /></div>
            <Link to="/tattoo" className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase text-interactive">Open tattoo archive <ArrowRight size={14} /></Link>
          </div>
          <div className="lg:pt-24">
            <span className="text-xs font-semibold uppercase text-metadata">02 / Space</span>
            <h2 className="mt-5 font-display text-4xl uppercase">LMKinstallations</h2>
            <p className="my-6 max-w-md text-muted-foreground">A dedicated space for installations and site-responsive work as the archive grows.</p>
            <div className="relative grid aspect-video place-items-center overflow-hidden border border-structure p-8"><MountainArt seed={23} variant="sunset" mood="dusk" density={20} className="absolute inset-0" /><span className="relative bg-background/80 px-4 py-2 text-center font-display text-lg uppercase sm:text-2xl">Archive awaiting work</span></div>
            <Link to="/installations" className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase text-interactive">Enter installations <ArrowRight size={14} /></Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-screen-2xl px-5 py-20 md:px-8 md:py-28">
        <div className="mb-10 flex items-end justify-between"><h2 className="font-display text-3xl uppercase">Project index</h2><Link to="/projects" className="text-xs uppercase text-interactive">Full index</Link></div>
        <div className="border-t border-structure">
          {[['001','Tattoo archive','Tattoo'],['002','Installation archive','Installation'],['003','Ongoing studies','Mixed media']].map((item, index) => <div key={item[0]} className="grid grid-cols-12 items-center gap-y-1 border-b border-structure/60 py-5 sm:py-6"><span className="col-span-2 flex items-center gap-4 text-xs text-muted-foreground"><span className="hidden aspect-[3/4] w-12 overflow-hidden sm:block"><MountainArt seed={101 + index * 29} look={index + 2} density={12} /></span>{item[0]}</span><span className="col-span-10 font-semibold uppercase sm:col-span-7">{item[1]}</span><span className="col-span-10 col-start-3 text-xs uppercase text-metadata sm:col-span-3 sm:col-start-auto sm:text-right">{item[2]}</span></div>)}
        </div>
      </section>

      <section className="mx-auto mb-20 max-w-screen-2xl px-5 md:mb-28 md:px-8">
        <div className="border border-structure bg-card p-6 md:p-12">
          <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between md:mb-12"><div><span className="text-xs font-bold uppercase text-commerce">Sample editions</span><h2 className="mt-3 font-display text-4xl uppercase">LMKshop</h2></div><Link to="/shop" className="text-xs uppercase text-commerce">Browse sample shop</Link></div>
          <div className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-7 md:overflow-visible md:px-0 md:pb-0">{sampleProducts.map((product, index) => <div key={product.id} className="w-[72%] shrink-0 snap-start md:w-auto"><div className="relative grid aspect-[4/5] place-items-center overflow-hidden bg-background"><MountainArt seed={51 + index * 13} look={index + 1} density={14} className="absolute inset-0" /><span className="relative font-display text-5xl text-foreground/90">{String(index + 1).padStart(2,'0')}</span></div><div className="mt-4 flex justify-between gap-4"><div><h3 className="text-sm font-semibold uppercase">{product.name}</h3><span className="text-xs text-muted-foreground">{product.kind}</span></div><span className="text-sm text-commerce">€{product.price}</span></div></div>)}</div>
        </div>
      </section>
    </SiteShell>
  );
}
