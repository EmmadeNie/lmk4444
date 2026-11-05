import { Play, X } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { MountainArt } from "@/components/mountain-art";
import { Button } from "@/components/ui/button";
import { installations, type Installation } from "@/lib/lmk-data";

/**
 * Installations as black text boxes, led by an "Installation archive" title box. While scrolling,
 * each box drifts up a little faster than the page, is largest in the middle of the space below
 * `stickyTop` (the intro that stays put), and shrinks and fades as it moves up towards it.
 * The list, title box included, repeats as you near the end, so the scroll never ends.
 * Clicking a box opens a preview with (placeholder) images and, where set, a video.
 */
export function InstallationList({ stickyTop }: { stickyTop?: RefObject<HTMLElement | null> }) {
  const [selected, setSelected] = useState<Installation | null>(null);
  const [rounds, setRounds] = useState(2);
  const boxes = useRef<Array<HTMLElement | null>>([]);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = end.current;
    if (!sentinel || typeof IntersectionObserver === "undefined") return;
    // Add another round of installations before the visitor reaches the end of the list.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setRounds((count) => count + 1);
      },
      { rootMargin: "0px 0px 150% 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [rounds]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      // The boxes move through the space between the sticky intro and the bottom of the screen.
      const top = stickyTop?.current?.getBoundingClientRect().bottom ?? 0;
      const half = Math.max(1, (window.innerHeight - top) / 2);
      const phone = window.innerWidth < 768;
      const middle = top + half;
      boxes.current.forEach((box) => {
        if (!box) return;
        const rect = box.parentElement?.getBoundingClientRect();
        if (!rect) return;
        // -1 at the top of that space, 0 in the middle, 1 at the bottom of the screen.
        const offset = Math.max(-1.4, Math.min(1.4, (rect.top + rect.height / 2 - middle) / half));
        const scale = 1 - 0.35 * Math.min(Math.abs(offset), 1);
        // Faded out by the time it reaches the intro.
        // On phones the intro takes more of the screen, so boxes fade out earlier.
        const fadeFrom = phone ? 0.1 : 0.3;
        const opacity = offset < 0 ? Math.max(0, 1 - Math.max(0, -offset - fadeFrom) / 0.5) : 1;
        box.style.transform = `translateY(${offset * 70}px) scale(${scale})`;
        box.style.opacity = String(opacity);
      });
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [rounds, stickyTop]);

  useEffect(() => {
    if (!selected) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", close);
    };
  }, [selected]);

  return (
    <>
      <div aria-label="Installations">
        {Array.from({ length: rounds }, (_, round) => {
          const first = round * (installations.length + 1);
          return [
            <div key={`${round}-archive`} className="grid min-h-[60vh] place-items-center">
              <div
                ref={(element) => {
                  boxes.current[first] = element;
                }}
                className="w-[min(100%,22rem)] border border-structure/60 bg-background/90 px-8 py-8 text-center will-change-transform md:w-auto md:border-0 md:py-6"
              >
                <span className="block font-display text-3xl uppercase">Installation archive</span>
                <span className="mt-4 block text-sm text-muted-foreground">
                  Project documentation can be added here.
                </span>
              </div>
            </div>,
            ...installations.map((installation, index) => (
              <div
                key={`${round}-${installation.id}`}
                className="grid min-h-[60vh] place-items-center"
              >
                <button
                  ref={(element) => {
                    boxes.current[first + index + 1] = element;
                  }}
                  type="button"
                  onClick={() => setSelected(installation)}
                  className="w-[min(100%,22rem)] border border-structure/60 bg-background/90 px-8 py-8 text-center will-change-transform hover:bg-background md:w-auto md:border-0 md:px-14 md:py-10"
                  aria-label={`Open ${installation.title}`}
                >
                  <span className="block font-display text-3xl uppercase sm:text-5xl">
                    {installation.title}
                  </span>
                  <span className="mt-4 block text-sm text-muted-foreground">
                    {installation.caption}
                  </span>
                </button>
              </div>
            )),
          ];
        })}
        <div ref={end} aria-hidden="true" />
      </div>
      {selected ? (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-background/95"
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setSelected(null)}
        >
          <Button
            variant="ghost"
            size="icon"
            className="fixed right-4 top-4 z-10 h-12 w-12"
            onClick={() => setSelected(null)}
            aria-label="Close preview"
          >
            <X />
          </Button>
          <div
            className="mx-auto max-w-5xl px-5 py-20 md:px-8"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 className="font-display text-3xl uppercase sm:text-5xl">{selected.title}</h2>
            <p className="mt-3 text-sm text-muted-foreground">{selected.caption}</p>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {selected.video ? (
                <div className="relative grid aspect-video place-items-center bg-card sm:col-span-2">
                  <div className="flex flex-col items-center gap-3 text-muted-foreground">
                    <span className="grid h-16 w-16 place-items-center rounded-full border border-current">
                      <Play size={26} />
                    </span>
                    <span className="text-xs font-semibold uppercase">Video placeholder</span>
                  </div>
                </div>
              ) : null}
              {Array.from({ length: selected.images }, (_, image) => (
                <div key={image} className="relative aspect-[4/3] overflow-hidden">
                  <MountainArt
                    seed={(selected.title.length + image) * 19}
                    look={image}
                    density={20}
                    className="absolute inset-0"
                  />
                  <span className="absolute left-3 top-3 bg-background/80 px-1.5 text-[10px] uppercase text-metadata">
                    Placeholder image {image + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
