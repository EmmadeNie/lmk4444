import type { BlockOf } from "@/content/schema";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { imageUrl } from "@/lib/image-url";

/**
 * Full-width portrait banner with the About me intro. The bio box rises in on hover
 * (desktop) and sits under the photo on phones. Used as the homepage banner and as
 * the closing band of the gallery pages.
 */
export function AboutBannerBlock({
  block,
  overlapped = false,
}: {
  block: BlockOf<"aboutBanner">;
  /** Lift the bottom content clear of a block that slides up over the banner. */
  overlapped?: boolean;
}) {
  const { fitScreen, pinned } = block;
  const ref = useScrollProgress<HTMLElement>("--about-p");
  const Heading = block.mainHeading ? "h1" : "h2";

  return (
    <section
      ref={ref}
      tabIndex={0}
      className={`group relative overflow-clip border-b border-structure/60 outline-none ${pinned ? "md:sticky md:top-20" : ""}`}
    >
      <div
        className={`relative overflow-hidden ${fitScreen ? "h-[calc(100svh-5rem)]" : ""} ${pinned ? "max-md:sticky max-md:top-20" : ""} md:static`}
      >
        {block.portrait.src ? (
          <img
            src={imageUrl(block.portrait.src)}
            alt={block.portrait.alt}
            className={`block w-full ${pinned ? "" : "scale-[1.15] will-change-transform"} ${fitScreen ? "h-full object-cover object-[62%_center] md:object-center" : "h-auto"}`}
            style={
              pinned ? undefined : { transform: "translate3d(0, calc(var(--about-p, 0) * 6%), 0)" }
            }
          />
        ) : (
          <div className={`bg-card ${fitScreen ? "h-full" : "aspect-[16/9]"}`} />
        )}
        <div
          className={`${fitScreen ? "absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/70 to-transparent pb-10 pt-48" : "pb-6 pt-8"} px-5 transition-all duration-500 md:absolute md:inset-x-0 md:bottom-0 md:bg-gradient-to-t md:from-background/90 md:to-transparent md:p-8 md:pb-16 md:pt-24 lg:p-12 lg:pb-20 lg:pt-32 ${overlapped ? "md:pb-40 lg:pb-44" : ""}`}
        >
          <div
            className={
              pinned
                ? undefined
                : "md:[transform:translate3d(0,calc(var(--about-p,0)*-2.5rem),0)] md:will-change-transform"
            }
          >
            <span className="text-xs font-semibold uppercase text-discipline max-md:text-foreground/85">
              {block.label}
            </span>
            <Heading
              className={`mt-4 font-display uppercase md:text-5xl ${fitScreen ? "text-6xl leading-[0.9]" : "text-4xl"}`}
            >
              {block.heading}
            </Heading>
          </div>
        </div>
      </div>

      <div
        className={`px-5 pb-14 ${pinned ? "max-md:relative max-md:z-10 max-md:border-t max-md:border-structure/60 max-md:bg-background max-md:pt-12" : ""} md:pointer-events-none md:absolute md:bottom-10 md:right-10 md:max-h-[calc(100%-5rem)] md:w-[22rem] md:translate-y-16 md:overflow-y-auto md:border md:border-structure/60 md:bg-background/85 md:p-10 md:opacity-0 md:backdrop-blur-md md:transition-all md:duration-700 md:ease-out md:group-hover:pointer-events-auto md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus:translate-y-0 md:group-focus:opacity-100 lg:bottom-16 lg:right-16 lg:w-[26rem] lg:p-12 ${overlapped ? "md:bottom-36 lg:bottom-40 md:max-h-[calc(100%-11rem)]" : ""}`}
      >
        <div className="space-y-6 text-base leading-loose text-muted-foreground [&>p:first-child]:text-xl [&>p:first-child]:leading-relaxed [&>p:first-child]:text-foreground md:[&>p:first-child]:text-base md:[&>p:first-child]:leading-loose md:[&>p:first-child]:text-muted-foreground">
          {block.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
        <dl className="mt-10 grid grid-cols-2 gap-x-4 gap-y-6 border-t border-structure/60 pt-6 md:block md:space-y-5 md:border-0 md:pt-0">
          {block.facts.map((fact, index) => (
            <div key={index} className="last:col-span-2">
              <dt className="text-xs uppercase text-metadata">{fact.term}</dt>
              <dd className="mt-1 text-sm font-semibold uppercase">{fact.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
