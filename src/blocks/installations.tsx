import { Play, X } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { MountainArt } from "@/components/mountain-art";
import { Button } from "@/components/ui/button";
import type { BlockOf } from "@/content/schema";
import { imageUrl } from "@/lib/image-url";
import { Lines } from "./shared";

type InstallationsBlockData = BlockOf<"installations">;
type Installation = InstallationsBlockData["items"][number];

/**
 * Installations block: an intro that stays put under the header, with the installations
 * scrolling underneath it as an endless list. Pair with the page's mountain pattern background.
 */
export function InstallationsBlock({ block }: { block: InstallationsBlockData }) {
  const intro = useRef<HTMLDivElement>(null);
  return (
    <section className="mx-auto min-h-[calc(100vh-5rem)] max-w-screen-2xl px-5 md:px-8">
      {/* The intro stays put while the installations scroll underneath. */}
      <div ref={intro} className="sticky top-20 z-10 grid grid-cols-12 gap-4 pb-6 pt-10 md:pt-16">
        <div className="col-span-12 md:col-span-8">
          {block.label ? (
            <span className="text-xs font-semibold uppercase text-metadata">{block.label}</span>
          ) : null}
          <h1 className="mt-4 font-display text-4xl uppercase leading-[0.92] sm:text-7xl">
            <Lines text={block.heading} />
          </h1>
        </div>
        {block.text ? (
          <p className="col-span-12 mt-2 max-w-sm self-end text-base text-muted-foreground md:col-span-4 md:mt-6 md:text-lg">
            {block.text}
          </p>
        ) : null}
      </div>
      <InstallationList block={block} stickyTop={intro} />
    </section>
  );
}

/** Turns a YouTube or Vimeo page link into its embed address; other links play as video files. */
function embedUrl(url: string) {
  const youtube = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,})/,
  );
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

/**
 * Installations as black text boxes, led by an "Installation archive" title box. While scrolling,
 * each box drifts up a little faster than the page, is largest in the middle of the space below
 * `stickyTop` (the intro that stays put), and shrinks and fades as it moves up towards it.
 * The list, title box included, repeats as you near the end, so the scroll never ends.
 * Clicking a box opens a preview with (placeholder) images and, where set, a video.
 */
function InstallationList({
  block,
  stickyTop,
}: {
  block: InstallationsBlockData;
  stickyTop?: RefObject<HTMLElement | null>;
}) {
  const installations = block.items;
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
  }, [rounds, stickyTop, installations.length]);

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
                <span className="block font-display text-3xl uppercase">{block.archiveTitle}</span>
                {block.archiveText ? (
                  <span className="mt-4 block text-sm text-muted-foreground">
                    {block.archiveText}
                  </span>
                ) : null}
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
            {selected.caption ? (
              <p className="mt-3 text-sm text-muted-foreground">{selected.caption}</p>
            ) : null}
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {selected.videoUrl ? (
                <div className="relative aspect-video bg-card sm:col-span-2">
                  {embedUrl(selected.videoUrl) ? (
                    <iframe
                      src={embedUrl(selected.videoUrl) ?? undefined}
                      title={selected.title}
                      className="absolute inset-0 h-full w-full"
                      allow="autoplay; fullscreen; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      src={selected.videoUrl}
                      controls
                      playsInline
                      className="absolute inset-0 h-full w-full"
                    />
                  )}
                </div>
              ) : selected.videoPlaceholder ? (
                <div className="relative grid aspect-video place-items-center bg-card sm:col-span-2">
                  <div className="flex flex-col items-center gap-3 text-muted-foreground">
                    <span className="grid h-16 w-16 place-items-center rounded-full border border-current">
                      <Play size={26} />
                    </span>
                    <span className="text-xs font-semibold uppercase">Video placeholder</span>
                  </div>
                </div>
              ) : null}
              {selected.images
                .filter((image) => image.src)
                .map((image, index) => (
                  <img
                    key={index}
                    src={imageUrl(image.src)}
                    alt={image.alt}
                    className="aspect-[4/3] w-full object-cover"
                    loading="lazy"
                  />
                ))}
              {selected.images.some((image) => image.src)
                ? null
                : Array.from({ length: selected.placeholderImages }, (_, image) => (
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
