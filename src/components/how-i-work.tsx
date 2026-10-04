import type { ReactNode } from "react";
import { MountainArt } from "@/components/mountain-art";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { tattooProcess } from "@/lib/lmk-data";

/**
 * How LMK works as a tattoo artist. Two looks: over the mountain art (closing the
 * tattoo gallery) or on plain black. With `overlap`, the section slides up over the
 * banner above it as you scroll (tablet and up). `children` render under the intro.
 */
export function HowIWork({
  variant = "mountain",
  overlap = false,
  children,
}: {
  variant?: "mountain" | "black";
  overlap?: boolean;
  children?: ReactNode;
}) {
  const ref = useScrollProgress<HTMLElement>("--how-p");

  return (
    <section
      ref={ref}
      className={`relative isolate overflow-hidden border-y border-structure/60 ${variant === "black" ? "bg-background" : ""} ${overlap ? "z-10 md:-mt-32 md:[transform:translate3d(0,max(0rem,calc(var(--how-p,0)*-8rem)),0)] md:will-change-transform" : ""}`}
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
            {tattooProcess.label}
          </span>
          <h2 className="break-words font-display text-5xl uppercase leading-[0.92] lg:text-6xl">
            {tattooProcess.heading}
          </h2>
          <p className="mt-8 max-w-md text-lg leading-relaxed text-muted-foreground">
            {tattooProcess.intro}
          </p>
          {children}
        </div>
        <ol className="col-span-12 border-t border-structure/60 lg:col-span-6 lg:col-start-7">
          {tattooProcess.steps.map((step, index) => (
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
