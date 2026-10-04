import { createFileRoute } from "@tanstack/react-router";
import { useRef } from "react";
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
  const intro = useRef<HTMLDivElement>(null);
  return <SiteShell suffix="installations" background={pattern}><section className="mx-auto min-h-[calc(100vh-5rem)] max-w-screen-2xl px-5 md:px-8">{/* The intro stays put while the installations scroll underneath. */}<div ref={intro} className="sticky top-20 z-10 grid grid-cols-12 gap-4 pb-6 pt-10 md:pt-16"><div className="col-span-12 md:col-span-8"><span className="text-xs font-semibold uppercase text-metadata">02 / Space</span><h1 className="mt-4 font-display text-4xl uppercase leading-[0.92] sm:text-7xl">Work made<br />for a place</h1></div><p className="col-span-12 mt-2 max-w-sm self-end text-base text-muted-foreground md:col-span-4 md:mt-6 md:text-lg">This section is reserved for LMK’s installation and spatial practice. Click an installation to see images.</p></div><InstallationList stickyTop={intro} /></section></SiteShell>;
}