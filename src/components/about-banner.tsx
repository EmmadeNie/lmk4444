import { useEffect, useRef } from "react";
import { about } from "@/lib/lmk-data";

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

/**
 * Full-width portrait banner with the About me intro. The bio box rises in on hover
 * (desktop) and sits under the photo on phones. Used as the homepage banner and as
 * the closing band of the gallery pages.
 */
export function AboutBanner({
  headingLevel = "h2",
  fitScreen = false,
}: {
  headingLevel?: "h1" | "h2";
  /** On tablet and up, crop the photo to the screen height so the whole banner shows on load. */
  fitScreen?: boolean;
}) {
  const ref = useScrollProgress<HTMLElement>();
  const Heading = headingLevel;

  return (
    <section
      ref={ref}
      tabIndex={0}
      className="group relative overflow-hidden border-b border-structure/60 outline-none"
    >
      <div className={`overflow-hidden ${fitScreen ? "md:h-[calc(100svh-5rem)]" : ""}`}>
        <img
          src={about.portrait.src}
          alt={about.portrait.alt}
          className={`block h-auto w-full scale-[1.15] will-change-transform ${fitScreen ? "md:h-full md:object-cover" : ""}`}
          style={{ transform: "translate3d(0, calc(var(--about-p, 0) * 6%), 0)" }}
        />
      </div>

      <div className="px-5 pb-6 pt-8 transition-all duration-500 md:absolute md:inset-x-0 md:bottom-0 md:bg-gradient-to-t md:from-background/90 md:to-transparent md:p-8 md:pb-16 md:pt-24 lg:p-12 lg:pb-20 lg:pt-32">
        <div className="md:[transform:translate3d(0,calc(var(--about-p,0)*-2.5rem),0)] md:will-change-transform">
          <span className="text-xs font-semibold uppercase text-discipline">{about.label}</span>
          <Heading className="mt-4 font-display text-4xl uppercase md:text-5xl">
            {about.heading}
          </Heading>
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
  );
}
