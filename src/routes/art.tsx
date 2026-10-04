import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown } from "lucide-react";
import type { MouseEvent } from "react";
import { HowIWork } from "@/components/how-i-work";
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
      <HowIWork content={artProcess}>
        <Button asChild variant="outline" className="mt-10">
          <a href="#gallery" onClick={scrollToGallery}>
            Gallery <ArrowDown size={17} />
          </a>
        </Button>
      </HowIWork>
      <section
        id="gallery"
        className="mx-auto max-w-screen-2xl scroll-mt-20 overflow-hidden px-5 pb-28 pt-16 md:px-8 md:pt-24"
      >
        <WorkGallery
          works={artworks}
          label="00 / Art"
          title="Gallery"
          intro="Selected paintings, drawings, prints and mixed media."
          noun="artwork"
        />
      </section>
    </SiteShell>
  );
}
