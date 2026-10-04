import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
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

// Sets --about-p on the section: -1 as it enters from below, 0 centred, 1 as it leaves above.
function useScrollProgress<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const progress = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      el.style.setProperty("--about-p", Math.max(-1, Math.min(1, -progress)).toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return ref;
}

function Index() {
  const aboutRef = useScrollProgress<HTMLElement>();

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
          </div>
        </div>
      </section>

      <section
        id="about"
        ref={aboutRef}
        tabIndex={0}
        className="group relative overflow-hidden border-b border-structure/60 outline-none"
      >
        <div className="overflow-hidden">
          <img
            src={about.portrait.src}
            alt={about.portrait.alt}
            className="block h-auto w-full scale-[1.15] will-change-transform"
            style={{ transform: "translate3d(0, calc(var(--about-p, 0) * 6%), 0)" }}
          />
        </div>

        <div className="px-5 pb-6 pt-8 transition-all duration-500 md:absolute md:inset-x-0 md:bottom-0 md:bg-gradient-to-t md:from-background/90 md:to-transparent md:p-8 md:pt-24 lg:p-12 lg:pt-32">
          <div className="md:[transform:translate3d(0,calc(var(--about-p,0)*-4rem),0)] md:will-change-transform">
            <span className="text-xs font-semibold uppercase text-discipline">{about.label}</span>
            <h2 className="mt-4 font-display text-4xl uppercase md:text-5xl">{about.heading}</h2>
          </div>
        </div>

        <div className="px-5 pb-14 md:pointer-events-none md:absolute md:bottom-10 md:right-10 md:max-h-[calc(100%-5rem)] md:w-[22rem] md:translate-y-16 md:overflow-y-auto md:border md:border-structure/60 md:bg-background/85 md:p-10 md:opacity-0 md:backdrop-blur-md md:transition-all md:duration-700 md:ease-out md:group-hover:pointer-events-auto md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus:translate-y-0 md:group-focus:opacity-100 lg:bottom-16 lg:right-16 lg:w-[26rem] lg:p-12">
          <div className="space-y-6 text-base leading-loose text-muted-foreground">
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <dl className="mt-10 space-y-5">
            {about.facts.map(([term, detail]) => (
              <div key={term}>
                <dt className="text-xs uppercase text-metadata">{term}</dt>
                <dd className="mt-1 text-sm font-semibold uppercase">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </SiteShell>
  );
}
