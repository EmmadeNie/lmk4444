import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useRef, useState } from "react";
import { MountainArt } from "@/components/mountain-art";
import { Button } from "@/components/ui/button";

export type GalleryWork = {
  id: string;
  category: string;
  alt: string;
  /** Image URL. Works without one show mountain placeholder art until a photo is supplied. */
  src?: string;
  seed?: number;
};

type WorkGalleryProps = {
  works: readonly GalleryWork[];
  /** Discipline label above the title, e.g. "01 / Ink". */
  label: string;
  title: string;
  intro: string;
  /** Singular noun used in accessible labels, e.g. "tattoo". */
  noun: string;
};

function WorkImage({
  work,
  index,
  className,
}: {
  work: GalleryWork;
  index: number;
  className: string;
}) {
  return work.src ? (
    <img src={work.src} alt={work.alt} className={className} />
  ) : (
    <div role="img" aria-label={work.alt} className={className}>
      <MountainArt seed={work.seed ?? (index + 1) * 31} look={index} density={20} />
    </div>
  );
}

export function WorkGallery({ works, label, title, intro, noun }: WorkGalleryProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const current = selected === null ? undefined : works[selected];

  const move = (direction: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({ left: direction * rail.clientWidth * 0.72, behavior: "smooth" });
  };

  return (
    <>
      <div className="mb-14 flex flex-col items-center text-center">
        <span className="mb-4 text-xs font-semibold uppercase text-discipline">{label}</span>
        <h1 className="font-display text-5xl uppercase leading-none sm:text-7xl">{title}</h1>
        <p className="mt-5 max-w-lg text-base text-muted-foreground">{intro}</p>
        <div className="mt-7 flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => move(-1)}
            aria-label={`Previous ${noun}s`}
          >
            <ArrowLeft size={17} />
          </Button>
          <span className="px-3 text-xs font-semibold uppercase text-metadata">
            {works.length} works
          </span>
          <Button
            variant="outline"
            size="icon"
            onClick={() => move(1)}
            aria-label={`Next ${noun}s`}
          >
            <ArrowRight size={17} />
          </Button>
        </div>
      </div>
      <div
        ref={railRef}
        className="tattoo-rail -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:-mx-8 md:px-8"
        aria-label={`${title} gallery`}
      >
        {works.map((work, index) => (
          <Button
            key={work.id}
            variant="ghost"
            className="group relative block h-auto min-h-0 w-[64vw] max-w-none shrink-0 snap-center overflow-hidden rounded-md p-0 text-left normal-case sm:w-[34vw] lg:w-[18vw]"
            onClick={() => setSelected(index)}
            aria-label={`Open ${work.category} ${noun} ${work.id}`}
          >
            <div className="aspect-[4/5] overflow-hidden bg-structure/15">
              <WorkImage
                work={work}
                index={index}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]"
              />
            </div>
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-background/80 px-4 py-4 text-xs uppercase backdrop-blur-sm">
              <span className="font-semibold">{work.id}</span>
              <span className="text-metadata">{work.category}</span>
            </div>
          </Button>
        ))}
      </div>
      {current && selected !== null ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-background/95 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={current.alt}
          onClick={() => setSelected(null)}
        >
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 top-4 h-12 w-12"
            onClick={() => setSelected(null)}
            aria-label="Close image"
          >
            <X />
          </Button>
          <div className="max-w-full" onClick={(event) => event.stopPropagation()}>
            <WorkImage
              work={current}
              index={selected}
              className={
                current.src
                  ? "max-h-[86vh] max-w-full object-contain"
                  : "aspect-[4/5] h-[min(86vh,calc((100vw-2rem)*1.25))]"
              }
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
