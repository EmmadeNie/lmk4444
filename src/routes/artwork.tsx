import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown } from "lucide-react";
import type { MouseEvent } from "react";
import { HowIWork } from "@/components/how-i-work";
import { SiteShell } from "@/components/site-shell";
import { WorkGallery } from "@/components/work-gallery";
import { Button } from "@/components/ui/button";
import { artProcess, artworks } from "@/lib/lmk-data";

export const Route = createFileRoute("/artwork")({
  head: () => ({
    meta: [
      { title: "LMKartwork — Artwork" },
      {
        name: "description",
        content:
          "Paintings, drawings, prints and mixed media by LMK. Art is where every other discipline begins.",
      },
      { property: "og:title", content: "LMKartwork — Artwork" },
      { property: "og:description", content: "Selected artworks by LMK." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ArtworkPage,
});

function ArtworkPage() {
  const scrollToGallery = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.getElementById("gallery")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <SiteShell suffix="artwork">
      <section className="sticky top-20 overflow-hidden border-b border-structure/60">
        <img
          src={artProcess.banner.src}
          alt={artProcess.banner.alt}
          className="block h-[72svh] w-full object-cover md:h-[calc(100svh-5rem)]"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 to-transparent px-5 pb-8 pt-32 max-md:from-background max-md:via-background/70 md:px-8 md:pb-40 md:pt-24 lg:px-12 lg:pb-44">
          <span className="text-xs font-semibold uppercase text-discipline max-md:text-foreground/85">00 / Artwork</span>
          <h1 className="mt-4 font-display text-6xl uppercase leading-[0.9] md:text-5xl">
            Artwork
          </h1>
        </div>
      </section>
      <HowIWork variant="black" overlap content={artProcess}>
        <Button asChild variant="outline" className="mt-10">
          <a href="#gallery" onClick={scrollToGallery}>
            Gallery <ArrowDown size={17} />
          </a>
        </Button>
      </HowIWork>
      {/* Solid background so the gallery covers the pinned banner as it scrolls up. */}
      <div className="relative z-10 bg-background">
        <section
          id="gallery"
          className="mx-auto max-w-screen-2xl scroll-mt-20 overflow-hidden px-5 pb-28 pt-16 md:px-8 md:pt-24"
        >
          <WorkGallery
            works={artworks}
            label="Selected works"
            title="Gallery"
            intro="Selected paintings, drawings, prints and mixed media."
            noun="artwork"
          />
        </section>
      </div>
    </SiteShell>
  );
}
