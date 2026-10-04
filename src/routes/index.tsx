import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { MountainArt } from "@/components/mountain-art";
import { SiteShell } from "@/components/site-shell";
import { about } from "@/lib/lmk-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LMK — Interdisciplinary artist" },
      {
        name: "description",
        content: "LMK creates work across tattoo, installation, projects, and limited editions.",
      },
      { property: "og:title", content: "LMK — Interdisciplinary artist" },
      {
        property: "og:description",
        content: "Tattoo, installation, projects, and limited editions by LMK.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <SiteShell>
      <section className="relative isolate overflow-hidden border-b border-structure/60">
        <MountainArt seed={7} stripes density={34} className="absolute inset-0 -z-20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/75 to-background/10 md:bg-gradient-to-r md:from-background/90 md:via-background/55 md:to-transparent" />
        <div className="mx-auto grid min-h-[calc(100svh-5rem)] max-w-screen-2xl grid-cols-12 gap-4 px-5 pb-12 pt-10 md:min-h-[calc(100vh-5rem)] md:px-8 md:pb-24 md:pt-14">
          <div className="col-span-12 flex flex-col justify-end py-6 md:col-span-7 md:justify-center md:py-12 lg:col-span-6">
            <span className="mb-5 text-xs font-semibold uppercase text-metadata">
              LMK / Interdisciplinary artist
            </span>
            <h1 className="break-words font-display text-5xl uppercase leading-[0.92] sm:text-5xl lg:text-6xl">
              Discipline
              <br />
              as <span className="text-discipline">constraint</span>
            </h1>
            <p className="mt-8 max-w-md text-lg leading-relaxed text-muted-foreground">
              A practice moving between permanent lines, spatial work, independent projects, and
              limited objects.
            </p>
            <Link
              to="/projects"
              className="mt-10 inline-flex w-fit items-center gap-3 bg-discipline px-4 py-3 text-sm font-semibold uppercase text-primary-foreground transition-colors hover:bg-interactive"
            >
              View all projects <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-screen-2xl px-5 py-16 md:px-8 md:py-28">
        <div className="grid grid-cols-12 gap-y-10 md:gap-x-8">
          <div className="col-span-12 md:col-span-5 lg:col-span-4">
            <div className="relative aspect-[4/5] overflow-hidden border border-structure">
              <MountainArt seed={41} look={3} density={18} className="absolute inset-0" />
              <span className="absolute bottom-3 left-3 bg-background/80 px-2 py-1 text-xs uppercase text-metadata">
                Portrait placeholder
              </span>
            </div>
          </div>
          <div className="col-span-12 flex flex-col justify-center md:col-span-7 md:col-start-7 lg:col-span-6 lg:col-start-6">
            <span className="text-xs font-semibold uppercase text-discipline">{about.label}</span>
            <h2 className="mt-5 font-display text-4xl uppercase md:text-5xl">{about.heading}</h2>
            <div className="mt-8 space-y-5 text-lg leading-relaxed text-muted-foreground">
              {about.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <dl className="mt-10 border-t border-structure">
              {about.facts.map(([term, detail]) => (
                <div
                  key={term}
                  className="grid grid-cols-12 gap-4 border-b border-structure/60 py-4"
                >
                  <dt className="col-span-5 text-xs uppercase text-metadata sm:col-span-4">
                    {term}
                  </dt>
                  <dd className="col-span-7 text-sm font-semibold uppercase sm:col-span-8">
                    {detail}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
