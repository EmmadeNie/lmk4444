import { MountainArt } from "@/components/mountain-art";

/** The original homepage hero art and statement, used as a closing band on gallery pages. */
export function MountainBanner() {
  return (
    <section className="relative isolate overflow-hidden border-y border-structure/60">
      <MountainArt seed={7} stripes density={34} className="absolute inset-0 -z-20" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/75 to-background/10 md:bg-gradient-to-r md:from-background/90 md:via-background/55 md:to-transparent" />
      <div className="mx-auto grid min-h-[70svh] max-w-screen-2xl grid-cols-12 gap-4 px-5 pb-12 pt-10 md:min-h-[75vh] md:px-8 md:pb-24 md:pt-14">
        <div className="col-span-12 flex flex-col justify-end py-6 md:col-span-7 md:justify-center md:py-12 lg:col-span-6">
          <span className="mb-5 text-xs font-semibold uppercase text-metadata">
            LMK / Interdisciplinary artist
          </span>
          <h2 className="break-words font-display text-5xl uppercase leading-[0.92] sm:text-5xl lg:text-6xl">
            Discipline
            <br />
            as <span className="text-discipline">constraint</span>
          </h2>
          <p className="mt-8 max-w-md text-lg leading-relaxed text-muted-foreground">
            A practice moving between permanent lines, spatial work, independent projects, and
            limited objects.
          </p>
        </div>
      </div>
    </section>
  );
}
