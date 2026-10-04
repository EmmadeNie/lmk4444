import { createFileRoute } from "@tanstack/react-router";
import { useMountainPattern } from "@/components/mountain-pattern";
import { InstallationList } from "@/components/installation-list";
import { SiteShell } from "@/components/site-shell";

export const Route = createFileRoute("/installations")({
  head: () => ({ meta: [
    { title: "LMKinstallations — Spatial work" },
    { name: "description", content: "The developing archive for installations and spatial work by LMK." },
    { property: "og:title", content: "LMKinstallations — Spatial work" },
    { property: "og:description", content: "The developing installation archive by LMK." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: InstallationsPage,
});

function InstallationsPage() {
  const pattern = useMountainPattern();
  return <SiteShell suffix="installations" background={pattern}><section className="mx-auto min-h-[calc(100vh-5rem)] max-w-screen-2xl px-5 py-16 md:px-8 md:py-24"><div className="grid grid-cols-12 gap-4"><div className="col-span-12 md:col-span-8"><span className="text-xs font-semibold uppercase text-metadata">02 / Space</span><h1 className="mt-5 font-display text-5xl uppercase leading-[0.92] sm:text-7xl">Work made<br />for a place</h1></div><p className="col-span-12 mt-6 max-w-sm self-end text-lg text-muted-foreground md:col-span-4">This section is reserved for LMK’s installation and spatial practice. Click an installation to see images.</p></div><div className="sticky top-28 z-10 mt-16 flex justify-center"><div className="bg-background/90 px-8 py-6 text-center"><span className="font-display text-3xl uppercase">Installation archive</span><p className="mt-4 text-sm text-muted-foreground">Project documentation can be added here.</p></div></div><InstallationList /></section></SiteShell>;
}