import { createFileRoute } from "@tanstack/react-router";
import { AboutBanner } from "@/components/about-banner";
import { MountainArt } from "@/components/mountain-art";
import { SiteShell } from "@/components/site-shell";
import { TattooGallery } from "@/components/tattoo-gallery";

// Design option B for the tattoo archive: the original mountain hero art becomes the
// page background behind the gallery. Option A lives at /tattoo.
export const Route = createFileRoute("/tattoo-b")({
  head: () => ({
    meta: [
      { title: "LMKtattoo — Tattoo archive (option B)" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TattooPageB,
});

function TattooPageB() {
  return (
    <SiteShell suffix="tattoo">
      <section className="relative isolate overflow-hidden">
        <MountainArt seed={7} stripes density={34} className="absolute inset-0 -z-20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/40 via-background/70 to-background" />
        <div className="mx-auto max-w-screen-2xl px-5 pb-28 pt-16 md:px-8 md:pt-24">
          <TattooGallery />
        </div>
      </section>
      <AboutBanner />
    </SiteShell>
  );
}
