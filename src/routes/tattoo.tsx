import { createFileRoute } from "@tanstack/react-router";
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
  return <SiteShell suffix="tattoo"><section className="mx-auto max-w-screen-2xl px-5 pb-28 pt-16 md:px-8 md:pt-24"><div className="mb-16 grid grid-cols-12 gap-4"><span className="col-span-12 text-xs font-semibold uppercase text-discipline md:col-span-2">01 / Ink</span><div className="col-span-12 md:col-span-8"><h1 className="font-display text-5xl uppercase leading-none sm:text-7xl">Tattoo<br />archive</h1><p className="mt-8 max-w-xl text-lg text-muted-foreground">Selected work across line, form, type, image, and blackwork. Choose a category or open any photograph for a closer view.</p></div><span className="col-span-12 text-right text-xs text-metadata md:col-span-2">10 works</span></div><TattooGallery /></section></SiteShell>;
}