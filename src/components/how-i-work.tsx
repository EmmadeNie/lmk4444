import type { ReactNode } from "react";
import { MountainArt } from "@/components/mountain-art";
import { tattooProcess } from "@/lib/lmk-data";

type ProcessContent = {
  label: string;
  heading: string;
  intro: string;
  steps: readonly { title: string; text: string }[];
};

/**
 * Numbered overview block: by default how LMK works as a tattoo artist, or any other
 * `content` with the same shape. Looks: over the mountain art, on plain black, or
 * `bare` (no background of its own, for a page that pins the art behind it).
 * With `overlap`, the section starts over the bottom of the banner above it and
 * scrolls over it (tablet and up; pair with a pinned banner). `children` render
 * under the intro.
 */
export function HowIWork({
  variant = "mountain",
  overlap = false,
  content = tattooProcess,
  children,
}: {
  variant?: "mountain" | "black" | "bare";
  overlap?: boolean;
  content?: ProcessContent;
  children?: ReactNode;
}) {
  return (
    <section
      className={`relative isolate overflow-hidden border-y border-structure/60 ${variant === "black" ? "bg-background" : ""} ${overlap ? "z-10 md:-mt-32" : ""}`}
    >
      {variant === "mountain" ? (
        <>
          <MountainArt seed={7} stripes density={34} className="absolute inset-0 -z-20" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/80 to-background/30 md:bg-gradient-to-r md:from-background/90 md:via-background/70 md:to-background/20" />
        </>
      ) : null}
      <div className="mx-auto grid min-h-[70svh] max-w-screen-2xl grid-cols-12 gap-x-4 gap-y-12 px-5 py-20 md:min-h-[75vh] md:items-center md:px-8 md:py-28">
        <div className="col-span-12 lg:col-span-5">
          <span className="mb-5 block text-xs font-semibold uppercase text-metadata">
            {content.label}
          </span>
          <h2 className="break-words font-display text-5xl uppercase leading-[0.92] lg:text-6xl">
            {content.heading}
          </h2>
          <p className="mt-8 max-w-md text-lg leading-relaxed text-muted-foreground">
            {content.intro}
          </p>
          {children}
        </div>
        <ol className="col-span-12 border-t border-structure/60 lg:col-span-6 lg:col-start-7">
          {content.steps.map((step, index) => (
            <li
              key={step.title}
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
  );
}
