import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { tattoos } from "@/lib/lmk-data";

export function TattooGallery() {
  const [selected, setSelected] = useState<(typeof tattoos)[number] | null>(null);
  const railRef = useRef<HTMLDivElement>(null);

  const move = (direction: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({ left: direction * rail.clientWidth * 0.72, behavior: "smooth" });
  };

  return (
    <>
      <div className="mb-14 flex flex-col items-center text-center">
        <span className="mb-4 text-xs font-semibold uppercase text-discipline">01 / Ink</span>
        <h1 className="font-display text-5xl uppercase leading-none sm:text-7xl">Gallery</h1>
        <p className="mt-5 max-w-lg text-base text-muted-foreground">Selected tattoo work across line, form, type, image, and blackwork.</p>
        <div className="mt-7 flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => move(-1)} aria-label="Previous tattoos"><ArrowLeft size={17} /></Button>
          <span className="px-3 text-xs font-semibold uppercase text-metadata">10 works</span>
          <Button variant="outline" size="icon" onClick={() => move(1)} aria-label="Next tattoos"><ArrowRight size={17} /></Button>
        </div>
      </div>
      <div ref={railRef} className="tattoo-rail -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:-mx-8 md:px-8" aria-label="Tattoo gallery">
        {tattoos.map((tattoo) => (
          <Button key={tattoo.id} variant="ghost" className="group relative block h-auto min-h-0 w-[78vw] max-w-none shrink-0 snap-center overflow-hidden rounded-md p-0 text-left normal-case sm:w-[42vw] lg:w-[23vw]" onClick={() => setSelected(tattoo)} aria-label={`Open ${tattoo.category} tattoo ${tattoo.id}`}>
            <div className="aspect-[4/5] overflow-hidden bg-structure/15">
              <img src={tattoo.src} alt={tattoo.alt} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]" />
            </div>
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-background/80 px-4 py-4 text-xs uppercase backdrop-blur-sm">
              <span className="font-semibold">{tattoo.id}</span><span className="text-metadata">{tattoo.category}</span>
            </div>
          </Button>
        ))}
      </div>
      {selected ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-background/95 p-4" role="dialog" aria-modal="true" aria-label={selected.alt} onClick={() => setSelected(null)}>
          <Button variant="ghost" size="icon" className="absolute right-4 top-4 h-12 w-12" onClick={() => setSelected(null)} aria-label="Close image"><X /></Button>
          <img src={selected.src} alt={selected.alt} className="max-h-[86vh] max-w-full object-contain" onClick={(event) => event.stopPropagation()} />
        </div>
      ) : null}
    </>
  );
}