import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown } from "lucide-react";
import type { MouseEvent } from "react";
import { HowIWork } from "@/components/how-i-work";
import { MountainArt } from "@/components/mountain-art";
import { SiteShell } from "@/components/site-shell";
import { TattooGallery } from "@/components/tattoo-gallery";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/tattoo")({
  head: () => ({
    meta: [
      { title: "LMKtattoo — Tattoo archive" },
      {
        name: "description",
        content:
          "An image-led archive of fine-line, geometric, figurative, botanical, typographic, and blackwork tattoos by LMK.",
      },
      { property: "og:title", content: "LMKtattoo — Tattoo archive" },
      { property: "og:description", content: "Selected tattoo work by LMK." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TattooPage,
});

function TattooPage() {
  const scrollToGallery = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.getElementById("gallery")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <SiteShell suffix="tattoo">
      {/* The mountain art stays put under the header while How I work and the gallery scroll over it. */}
      <div
        aria-hidden
        className="sticky top-20 -mb-[calc(100svh-5rem)] h-[calc(100svh-5rem)] overflow-hidden"
      >
        <MountainArt seed={7} stripes density={34} className="absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/30 md:bg-gradient-to-r md:from-background/90 md:via-background/70 md:to-background/20" />
      </div>
      <HowIWork variant="bare">
        <Button asChild variant="outline" className="mt-10">
          <a href="#gallery" onClick={scrollToGallery}>
            Gallery <ArrowDown size={17} />
          </a>
        </Button>
      </HowIWork>
      {/* Solid background so the gallery covers the pinned art as it scrolls up. */}
      <div className="relative z-10 bg-background">
        <section
          id="gallery"
          className="mx-auto max-w-screen-2xl scroll-mt-20 overflow-hidden px-5 pb-28 pt-16 md:px-8 md:pt-24"
        >
          <TattooGallery />
        </section>
      </div>
    </SiteShell>
  );
}
