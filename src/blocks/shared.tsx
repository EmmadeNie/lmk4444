import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Fragment, type MouseEvent, type ReactNode } from "react";
import { MountainArt } from "@/components/mountain-art";
import { Button } from "@/components/ui/button";
import type { ImageRef } from "@/content/schema";
import { imageUrl } from "@/lib/image-url";

/** Text with line breaks: each new line in the editor becomes a <br>. */
export function Lines({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, index) => (
        <Fragment key={index}>
          {index > 0 ? <br /> : null}
          {line}
        </Fragment>
      ))}
    </>
  );
}

/**
 * Background layer for a block: the mountain art, or one of LMK's photos darkened so text stays
 * readable. Render inside a `relative isolate` element.
 */
export function BlockBackdrop({ background, image }: { background: string; image?: ImageRef }) {
  if (background === "mountain") {
    return (
      <>
        <MountainArt seed={7} stripes density={34} className="absolute inset-0 -z-20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/80 to-background/30 md:bg-gradient-to-r md:from-background/90 md:via-background/70 md:to-background/20" />
      </>
    );
  }
  if (background === "photo" && image?.src) {
    return (
      <>
        <img
          src={imageUrl(image.src)}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/80 to-background/40 md:bg-gradient-to-r md:from-background/90 md:via-background/70 md:to-background/30" />
      </>
    );
  }
  return null;
}

/** "#gallery" smooth-scrolls to a block on the page, "/tattoo" opens a page, anything else is a web link. */
export function ActionButton({ label, link }: { label: string; link: string }) {
  if (!label || !link) return null;
  if (link.startsWith("#")) {
    const scroll = (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      document
        .getElementById(link.slice(1))
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    return (
      <Button asChild variant="outline" className="mt-10">
        <a href={link} onClick={scroll}>
          {label} <ArrowDown size={17} />
        </a>
      </Button>
    );
  }
  return (
    <Button asChild variant="outline" className="mt-10">
      <SmartLink to={link}>
        {label} <ArrowUpRight size={17} />
      </SmartLink>
    </Button>
  );
}

/** Router link for pages on this site, plain link for other websites. */
export function SmartLink({
  to,
  className,
  children,
}: {
  to: string;
  className?: string;
  children: ReactNode;
}) {
  if (to.startsWith("/")) {
    return (
      <Link to={to} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={to} className={className} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

/** Small uppercase label above a heading. */
export function Eyebrow({ text, className }: { text: string; className: string }) {
  return text ? <span className={className}>{text}</span> : null;
}
