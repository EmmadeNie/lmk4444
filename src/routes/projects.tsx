import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { tattoos } from "@/lib/lmk-data";

export const Route = createFileRoute("/projects")({
  head: () => ({ meta: [
    { title: "LMKprojects — Complete index" },
    { name: "description", content: "The cross-disciplinary project index for LMK, spanning tattoo, installations, and ongoing studies." },
    { property: "og:title", content: "LMKprojects — Complete index" },
    { property: "og:description", content: "A cross-disciplinary index of work by LMK." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ProjectsPage,
});

const projects = [
  { no: "001", title: "Tattoo archive", discipline: "Tattoo", status: "10 works", to: "/tattoo" as const, image: tattoos[7].src },
  { no: "002", title: "Installation archive", discipline: "Installation", status: "Open archive", to: "/installations" as const },
  { no: "003", title: "Independent studies", discipline: "Mixed media", status: "Ongoing" },
];

function ProjectsPage() {
  return <SiteShell suffix="projects"><section className="mx-auto max-w-screen-2xl px-5 pb-28 pt-16 md:px-8 md:pt-24"><div className="grid grid-cols-12 gap-4"><h1 className="col-span-12 font-display text-5xl uppercase leading-none sm:text-7xl md:col-span-8">All work<br />one index</h1><p className="col-span-12 max-w-sm self-end text-muted-foreground md:col-span-4">A shared register across disciplines. Each entry keeps its own context while remaining part of the larger practice.</p></div><div className="mt-20 border-t border-structure">{projects.map((project) => { const content = <div className="group grid grid-cols-12 items-center border-b border-structure/60 py-7 transition-colors hover:bg-structure/10"><span className="col-span-2 text-xs text-muted-foreground">{project.no}</span><div className="col-span-7"><h2 className="font-display text-xl uppercase sm:text-3xl">{project.title}</h2><span className="text-xs uppercase text-discipline">{project.discipline}</span></div><div className="col-span-3 flex items-center justify-end gap-3 text-right text-xs uppercase text-metadata"><span>{project.status}</span>{project.to ? <ArrowUpRight size={16} /> : null}</div></div>; return project.to ? <Link key={project.no} to={project.to}>{content}</Link> : <div key={project.no}>{content}</div>; })}</div><div className="mt-20 ml-auto w-full max-w-2xl overflow-hidden"><img src={tattoos[5].src} alt={tattoos[5].alt} className="aspect-[4/3] w-full object-cover" /></div></section></SiteShell>;
}