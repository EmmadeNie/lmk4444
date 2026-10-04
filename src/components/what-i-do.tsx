import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { practice } from "@/lib/lmk-data";

/**
 * Light, airy overview of what LMK does: a frosted panel about half a screen tall that
 * floats up over the pinned homepage photo, rising a little faster than the page.
 */
export function WhatIDo() {
  const ref = useScrollProgress<HTMLElement>("--what-p");

  return (
    <section ref={ref} className="relative z-10 px-5 py-10 md:-mt-32 md:px-8 md:pb-24 md:pt-0">
      <div className="mx-auto max-w-screen-2xl border border-white/15 bg-background/55 px-6 py-12 backdrop-blur-xl md:flex md:min-h-[50svh] md:flex-col md:justify-center md:px-14 md:py-16 md:[transform:translate3d(0,calc(var(--what-p,0)*-4rem),0)] md:will-change-transform lg:px-20">
        <div className="max-w-xl">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-discipline">
            {practice.label}
          </span>
          <h2 className="mt-5 text-4xl font-light uppercase tracking-wide md:text-5xl">
            {practice.heading}
          </h2>
          <p className="mt-5 font-light leading-relaxed text-muted-foreground md:text-lg">
            {practice.intro}
          </p>
        </div>
        <ul className="mt-12 grid gap-10 md:mt-16 md:grid-cols-3 md:gap-12">
          {practice.steps.map((step, index) => (
            <li key={step.title}>
              <span className="text-xs tabular-nums text-metadata">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 text-sm font-semibold uppercase tracking-[0.15em]">
                {step.title}
              </h3>
              <p className="mt-3 text-sm font-light leading-relaxed text-muted-foreground">
                {step.text}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
