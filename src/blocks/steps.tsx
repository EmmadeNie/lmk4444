import { MountainArt } from "@/components/mountain-art";
import type { BlockOf } from "@/content/schema";
import { ActionButton, BlockBackdrop, Lines } from "./shared";

/**
 * Numbered overview block ("How I work", "What I do"). Backgrounds: plain black, the mountain
 * art, one of LMK's photos, none (shows what's behind), or `pinned-mountain`: the mountain art
 * stays put under the header while this block and the next one scroll over it.
 * With `overlap`, the block starts over the bottom of the block above and scrolls over it
 * (tablet and up; pair with a pinned banner).
 */
export function StepsBlock({ block }: { block: BlockOf<"steps"> }) {
  const { background, overlap } = block;
  return (
    <>
      {background === "pinned-mountain" ? (
        <div
          aria-hidden
          className="sticky top-20 -mb-[calc(100svh-5rem)] h-[calc(100svh-5rem)] overflow-hidden"
        >
          <MountainArt seed={7} stripes density={34} className="absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/30 md:bg-gradient-to-r md:from-background/90 md:via-background/70 md:to-background/20" />
        </div>
      ) : null}
      <section
        className={`relative isolate overflow-hidden border-y border-structure/60 ${background === "black" ? "bg-background" : ""} ${overlap ? "z-10 md:-mt-32" : ""}`}
      >
        <BlockBackdrop background={background} image={block.backgroundImage} />
        <div className="mx-auto grid min-h-[70svh] max-w-screen-2xl grid-cols-12 gap-x-4 gap-y-12 px-5 py-20 md:min-h-[75vh] md:items-center md:px-8 md:py-28">
          <div className="col-span-12 lg:col-span-5">
            {block.label ? (
              <span className="mb-5 block text-xs font-semibold uppercase text-metadata">
                {block.label}
              </span>
            ) : null}
            <h2 className="break-words font-display text-5xl uppercase leading-[0.92] lg:text-6xl">
              <Lines text={block.heading} />
            </h2>
            {block.intro ? (
              <p className="mt-8 max-w-md text-lg leading-relaxed text-muted-foreground">
                {block.intro}
              </p>
            ) : null}
            <ActionButton label={block.buttonLabel} link={block.buttonLink} />
          </div>
          <ol className="col-span-12 border-t border-structure/60 lg:col-span-6 lg:col-start-7">
            {block.steps.map((step, index) => (
              <li
                key={index}
                className="grid grid-cols-[3rem_minmax(0,1fr)] gap-4 border-b border-structure/60 py-7"
              >
                <span className="pt-1 text-xs font-semibold text-discipline tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wide">{step.title}</h3>
                  <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
