import { X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { tattoos, type TattooCategory } from "@/lib/lmk-data";

const categories: Array<"All" | TattooCategory> = ["All", "Geometric", "Typography", "Figurative", "Botanical", "Blackwork"];

export function TattooGallery() {
  const [filter, setFilter] = useState<(typeof categories)[number]>("All");
  const [selected, setSelected] = useState<(typeof tattoos)[number] | null>(null);
  const visible = filter === "All" ? tattoos : tattoos.filter((tattoo) => tattoo.category === filter);

  return (
    <>
      <div className="mb-10 flex flex-wrap gap-x-5 gap-y-2" aria-label="Filter tattoo gallery">
        {categories.map((category) => (
          <Button key={category} variant="ghost" className={`min-h-9 px-0 text-xs ${filter === category ? "text-interactive" : "text-muted-foreground"}`} onClick={() => setFilter(category)}>
            {category}
          </Button>
        ))}
      </div>
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {visible.map((tattoo, index) => (
          <Button key={tattoo.id} variant="ghost" className="group mb-4 block min-h-0 w-full break-inside-avoid px-0 text-left normal-case" onClick={() => setSelected(tattoo)} aria-label={`Open ${tattoo.category} tattoo ${tattoo.id}`}>
            <div className="overflow-hidden bg-structure/15">
              <img src={tattoo.src} alt={tattoo.alt} className={`w-full object-cover transition-transform duration-500 group-hover:scale-[1.025] ${index % 3 === 1 ? "aspect-[4/5]" : index % 3 === 2 ? "aspect-square" : "aspect-[3/4]"}`} />
            </div>
            <div className="flex justify-between border-b border-structure/60 py-3 text-xs uppercase">
              <span>{tattoo.id}</span><span className="text-metadata">{tattoo.category}</span>
            </div>
          </Button>
        ))}
      </div>
      {selected ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-background/95 p-4" role="dialog" aria-modal="true" aria-label={selected.alt} onClick={() => setSelected(null)}>
          <Button variant="ghost" className="absolute right-4 top-4 h-12 w-12 px-0" onClick={() => setSelected(null)} aria-label="Close image"><X /></Button>
          <img src={selected.src} alt={selected.alt} className="max-h-[86vh] max-w-full object-contain" onClick={(event) => event.stopPropagation()} />
        </div>
      ) : null}
    </>
  );
}