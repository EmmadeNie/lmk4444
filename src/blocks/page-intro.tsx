import type { BlockOf } from "@/content/schema";
import { BlockBackdrop, Lines } from "./shared";

/** Page title block: a label, a big heading and a short text, centred or side by side. */
export function PageIntroBlock({ block }: { block: BlockOf<"pageIntro"> }) {
  return (
    <section
      className={`relative isolate overflow-hidden ${block.background === "black" ? "bg-background" : ""}`}
    >
      <BlockBackdrop background={block.background} image={block.backgroundImage} />
      <PageIntroContent
        label={block.label}
        heading={block.heading}
        text={block.text}
        layout={block.layout}
      />
    </section>
  );
}

/** The intro text itself, shared with blocks that open with an intro (projects, shop). */
export function PageIntroContent({
  label,
  heading,
  text,
  layout,
  note,
  aside,
  labelClass = "text-discipline",
}: {
  label: string;
  heading: string;
  text: string;
  layout: "center" | "split";
  /** Small line under a centred intro, e.g. "3 entries". */
  note?: string;
  /** Extra element next to the text in the side-by-side layout, e.g. the cart button. */
  aside?: React.ReactNode;
  labelClass?: string;
}) {
  if (layout === "center") {
    return (
      <div className="mx-auto flex max-w-screen-2xl flex-col items-center px-5 pb-14 pt-16 text-center md:px-8 md:pt-24">
        {label ? (
          <span className={`mb-4 text-xs font-semibold uppercase ${labelClass}`}>{label}</span>
        ) : null}
        <h1 className="font-display text-5xl uppercase leading-none sm:text-7xl">
          <Lines text={heading} />
        </h1>
        {text ? <p className="mt-5 max-w-lg text-base text-muted-foreground">{text}</p> : null}
        {note ? (
          <span className="mt-7 text-xs font-semibold uppercase text-metadata">{note}</span>
        ) : null}
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-screen-2xl px-5 pb-14 pt-16 md:px-8 md:pt-24">
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 md:col-span-8">
          {label ? (
            <span className={`text-xs font-semibold uppercase ${labelClass}`}>{label}</span>
          ) : null}
          <h1 className="mt-5 font-display text-6xl uppercase leading-[0.9] sm:text-7xl">
            <Lines text={heading} />
          </h1>
        </div>
        <div className="col-span-12 flex items-end justify-between gap-4 md:col-span-4">
          {text ? <p className="max-w-xs text-muted-foreground">{text}</p> : <span />}
          {aside}
        </div>
      </div>
    </div>
  );
}
