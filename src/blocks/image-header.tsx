import type { BlockOf } from "@/content/schema";
import { imageUrl } from "@/lib/image-url";
import { Lines } from "./shared";

/**
 * Full-width photo header with a label and the page title over a dark fade. When pinned, the
 * photo stays put under the menu while the next blocks scroll over it.
 */
export function ImageHeaderBlock({
  block,
  overlapped = false,
}: {
  block: BlockOf<"imageHeader">;
  /** Lift the title clear of a block that slides up over the header. */
  overlapped?: boolean;
}) {
  return (
    <section
      className={`${block.pinned ? "sticky top-20" : "relative"} overflow-hidden border-b border-structure/60`}
    >
      {block.image.src ? (
        <img
          src={imageUrl(block.image.src)}
          alt={block.image.alt}
          className="block h-[72svh] w-full object-cover md:h-[calc(100svh-5rem)]"
        />
      ) : (
        <div className="h-[72svh] w-full bg-card md:h-[calc(100svh-5rem)]" />
      )}
      <div
        className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 to-transparent px-5 pb-8 pt-32 max-md:from-background max-md:via-background/70 md:px-8 md:pt-24 lg:px-12 ${overlapped ? "md:pb-40 lg:pb-44" : "md:pb-16 lg:pb-20"}`}
      >
        {block.label ? (
          <span className="text-xs font-semibold uppercase text-discipline max-md:text-foreground/85">
            {block.label}
          </span>
        ) : null}
        <h1 className="mt-4 font-display text-6xl uppercase leading-[0.9] md:text-5xl">
          <Lines text={block.heading} />
        </h1>
      </div>
    </section>
  );
}
