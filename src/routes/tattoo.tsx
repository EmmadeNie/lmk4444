import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown } from "lucide-react";
import { useEffect, useRef, type MouseEvent } from "react";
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
  const pinnedRef = usePinnedTop<HTMLDivElement>();
  const scrollToGallery = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.getElementById("gallery")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <SiteShell suffix="tattoo">
      {/* The mountain art and How I work stay put while the gallery scrolls over them. */}
      <div ref={pinnedRef} className="sticky top-20 isolate overflow-hidden">
        <MountainArt seed={7} stripes density={34} className="absolute inset-0 -z-20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/80 to-background/30 md:bg-gradient-to-r md:from-background/90 md:via-background/70 md:to-background/20" />
        <HowIWork variant="bare">
          <Button asChild variant="outline" className="mt-10">
            <a href="#gallery" onClick={scrollToGallery}>
              Gallery <ArrowDown size={17} />
            </a>
          </Button>
        </HowIWork>
      </div>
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

/**
 * Sticky offset for a block that can be taller than the screen: it pins under the header
 * when it fits, otherwise it scrolls until its bottom edge is in view and pins there.
 */
function usePinnedTop<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const header = 80;
      el.style.top = `${Math.min(header, window.innerHeight - el.offsetHeight)}px`;
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return ref;
}
