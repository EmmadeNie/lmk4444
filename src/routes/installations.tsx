import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { MountainArt } from "@/components/mountain-art";
import { useMountainPattern } from "@/components/mountain-pattern";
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
  return <SiteShell suffix="installations" style={pattern}><section className="mx-auto min-h-[calc(100vh-5rem)] max-w-screen-2xl px-5 py-16 md:px-8 md:py-24"><div className="grid grid-cols-12 gap-4"><div className="col-span-12 md:col-span-8"><span className="text-xs font-semibold uppercase text-metadata">02 / Space</span><h1 className="mt-5 font-display text-5xl uppercase leading-[0.92] sm:text-7xl">Work made<br />for a place</h1></div><p className="col-span-12 mt-6 max-w-sm self-end text-lg text-muted-foreground md:col-span-4">This section is reserved for LMK’s installation and spatial practice. No work has been invented to fill the archive.</p></div><div className="relative mt-20 grid min-h-96 place-items-center overflow-hidden border-y border-structure bg-card"><MountainArt seed={23} variant="ridges" mood="dusk" density={24} className="absolute inset-0" /><div className="relative bg-background/80 px-8 py-6 text-center"><span className="font-display text-3xl uppercase">Installation archive</span><p className="mt-4 text-sm text-muted-foreground">Project documentation can be added here.</p></div></div><Link to="/projects" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold uppercase text-interactive">See the complete project index <ArrowRight size={16} /></Link></section></SiteShell>;
}