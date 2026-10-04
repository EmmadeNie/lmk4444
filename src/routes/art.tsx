import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown } from "lucide-react";
import type { MouseEvent } from "react";
import { HowIWork } from "@/components/how-i-work";
import { MountainArt } from "@/components/mountain-art";
import { SiteShell } from "@/components/site-shell";
import { WorkGallery } from "@/components/work-gallery";
import { Button } from "@/components/ui/button";
import { artProcess, artworks } from "@/lib/lmk-data";

export const Route = createFileRoute("/art")({
  head: () => ({
    meta: [
      { title: "LMKart — Art" },
      {
        name: "description",
        content:
          "Paintings, drawings, prints and mixed media by LMK. Art is where every other discipline begins.",
      },
      { property: "og:title", content: "LMKart — Art" },
      { property: "og:description", content: "Selected artworks by LMK." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ArtPage,
});

function ArtPage() {
  const scrollToGallery = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.getElementById("gallery")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <SiteShell suffix="art">
      <section className="relative overflow-hidden border-b border-structure/60 md:sticky md:top-20">
        <img
          src={artProcess.banner.src}
          alt={artProcess.banner.alt}
          className="block aspect-[4/3] h-auto w-full object-cover md:aspect-auto md:h-[calc(100svh-5rem)]"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 to-transparent px-5 pb-6 pt-16 md:px-8 md:pb-40 md:pt-24 lg:px-12 lg:pb-44">
          <span className="text-xs font-semibold uppercase text-discipline">00 / Art</span>
          <h1 className="mt-4 font-display text-4xl uppercase md:text-5xl">Art</h1>
        </div>
      </section>
      <HowIWork overlap content={artProcess}>
        <Button asChild variant="outline" className="mt-10">
          <a href="#gallery" onClick={scrollToGallery}>
            Gallery <ArrowDown size={17} />
          </a>
        </Button>
      </HowIWork>
      {/* Mountain art background; opaque so the gallery covers the pinned banner as it scrolls up. */}
      <div className="relative isolate z-10 overflow-hidden bg-background">
        <MountainArt seed={11} stripes density={34} className="absolute inset-0 -z-20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/40 via-background/70 to-background" />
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
