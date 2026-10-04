import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown } from "lucide-react";
import type { MouseEvent } from "react";
import { HowIWork } from "@/components/how-i-work";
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
      <HowIWork>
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
        <TattooGallery />
      </section>
    </SiteShell>
  );
}
