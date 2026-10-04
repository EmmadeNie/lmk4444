import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";
import { WorkGallery } from "@/components/work-gallery";
import { paintings } from "@/lib/lmk-data";

export const Route = createFileRoute("/paintings")({
  head: () => ({
    meta: [
      { title: "LMKpaintings — Paintings" },
      { name: "description", content: "An image-led gallery of paintings by LMK." },
      { property: "og:title", content: "LMKpaintings — Paintings" },
      { property: "og:description", content: "Selected paintings by LMK." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PaintingsPage,
});

function PaintingsPage() {
  return (
    <SiteShell suffix="paintings">
      <section className="mx-auto max-w-screen-2xl overflow-hidden px-5 pb-28 pt-16 md:px-8 md:pt-24">
        <WorkGallery
          works={paintings}
          label="03 / Paint"
          title="Paintings"
          intro="Selected paintings on canvas and paper."
          noun="painting"
        />
      </section>
    </SiteShell>
  );
}
