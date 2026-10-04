import { createFileRoute } from "@tanstack/react-router";
import { MountainBanner } from "@/components/mountain-banner";
import { SiteShell } from "@/components/site-shell";
import { TattooGallery } from "@/components/tattoo-gallery";

export const Route = createFileRoute("/tattoo")({
  head: () => ({ meta: [
    { title: "LMKtattoo — Tattoo archive" },
    { name: "description", content: "An image-led archive of fine-line, geometric, figurative, botanical, typographic, and blackwork tattoos by LMK." },
    { property: "og:title", content: "LMKtattoo — Tattoo archive" },
    { property: "og:description", content: "Selected tattoo work by LMK." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: TattooPage,
});

function TattooPage() {
  return <SiteShell suffix="tattoo"><section className="mx-auto max-w-screen-2xl overflow-hidden px-5 pb-28 pt-16 md:px-8 md:pt-24"><TattooGallery /></section><MountainBanner /></SiteShell>;
}