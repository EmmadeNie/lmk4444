import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { MountainArt } from "@/components/mountain-art";
import { SiteShell } from "@/components/site-shell";
import { projects, type LmkProject } from "@/lib/lmk-data";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "LMKprojects — Complete index" },
      {
        name: "description",
        content:
          "The cross-disciplinary project index for LMK, spanning tattoo, installations, and ongoing studies.",
      },
      { property: "og:title", content: "LMKprojects — Complete index" },
      { property: "og:description", content: "A cross-disciplinary index of work by LMK." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProjectsPage,
});

type Hover = { index: number; x: number; y: number };

function ProjectsPage() {
  const [hover, setHover] = useState<Hover | null>(null);

  const track = (index: number) => (event: MouseEvent) =>
    setHover({ index, x: event.clientX, y: event.clientY });
  const hovered = hover ? projects[hover.index] : undefined;

  return (
    <SiteShell suffix="projects">
      <section className="mx-auto grid max-w-screen-2xl gap-6 px-5 pb-12 pt-12 md:px-8 md:pb-20 md:pt-24">
        <h1 className="font-display text-[clamp(4.5rem,17vw,15.5rem)] leading-[0.82] tracking-[-0.035em]">
          Projects
        </h1>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <p className="max-w-md text-lg text-muted-foreground">
            A shared register across disciplines. Each entry keeps its own context while remaining
            part of the larger practice.
          </p>
          <span className="text-xs font-semibold uppercase tracking-wider text-metadata">
            {projects.length} entries
          </span>
        </div>
      </section>

      <ul className="border-t border-structure/70 pb-28" onMouseLeave={() => setHover(null)}>
        {projects.map((project, index) => (
          <li
            key={project.no}
            className="group border-b border-structure/70"
            onMouseEnter={track(index)}
            onMouseMove={track(index)}
          >
            <ProjectRow project={project} />
          </li>
        ))}
      </ul>

      {hovered?.image && hover ? (
        <img
          src={hovered.image.src}
          alt=""
          aria-hidden="true"
          className="pointer-events-none fixed z-30 hidden aspect-[3/4] w-[clamp(15rem,24vw,23.75rem)] -translate-x-1/2 -translate-y-1/2 object-cover shadow-2xl [@media(hover:hover)]:md:block"
          style={{ left: `min(calc(100vw - 13rem), ${hover.x + 160}px)`, top: hover.y }}
        />
      ) : hovered && hover ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-30 hidden aspect-[3/4] w-[clamp(15rem,24vw,23.75rem)] -translate-x-1/2 -translate-y-1/2 shadow-2xl [@media(hover:hover)]:md:block"
          style={{ left: `min(calc(100vw - 13rem), ${hover.x + 160}px)`, top: hover.y }}
        >
          <MountainArt seed={Number(hovered.no) * 17} look={Number(hovered.no)} density={18} />
        </div>
      ) : null}
    </SiteShell>
  );
}

function ProjectRow({ project }: { project: LmkProject }) {
  const content = (
    <div className="mx-auto grid max-w-screen-2xl grid-cols-[4.75rem_minmax(0,1fr)] items-start gap-x-6 gap-y-3 px-5 py-5 md:min-h-28 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:px-8">
      <div className="row-span-2 aspect-[3/4] w-[4.75rem] overflow-hidden bg-card md:hidden">
        {project.image ? (
          <img
            src={project.image.src}
            alt={project.image.alt}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <MountainArt seed={Number(project.no) * 17} look={Number(project.no)} density={10} />
        )}
      </div>
      <h2 className="min-w-0 self-end text-2xl font-medium uppercase leading-tight tracking-[0.04em] sm:text-3xl md:self-auto lg:text-[2.5rem]">
        {project.title}
      </h2>
      <div className="flex flex-wrap items-center gap-2.5 md:justify-end">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="whitespace-nowrap border border-foreground/20 px-3 pb-1 pt-1.5 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground transition-colors group-hover:border-primary-foreground/45 group-hover:text-primary-foreground group-focus-within:border-primary-foreground/45 group-focus-within:text-primary-foreground"
          >
            {tag}
          </span>
        ))}
        <span className="whitespace-nowrap text-sm font-medium uppercase tracking-[0.12em] text-metadata tabular-nums transition-colors group-hover:text-primary-foreground group-focus-within:text-primary-foreground md:min-w-[7.5em] md:text-right">
          {project.status}
        </span>
        <span className="w-4 text-muted-foreground transition-[color,transform] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-foreground">
          {project.to ? <ArrowUpRight size={16} /> : null}
        </span>
      </div>
    </div>
  );
  const band =
    "block transition-colors duration-200 group-hover:bg-discipline group-hover:text-primary-foreground focus-visible:bg-discipline focus-visible:text-primary-foreground focus-visible:outline-none";

  return project.to ? (
    <Link to={project.to} className={band}>
      {content}
    </Link>
  ) : (
    <div className={band}>{content}</div>
  );
}
