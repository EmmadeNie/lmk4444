import { Fragment, type ReactNode } from "react";
import { useMountainPattern } from "@/components/mountain-pattern";
import { SiteShell } from "@/components/site-shell";
import type { Block, PageContent } from "@/content/schema";
import { AboutBannerBlock } from "./about-banner";
import { GalleryBlock } from "./gallery";
import { ImageHeaderBlock } from "./image-header";
import { InstallationsBlock } from "./installations";
import { PageIntroBlock } from "./page-intro";
import { ProductsBlock } from "./products";
import { ProjectIndexBlock } from "./project-index";
import { StepsBlock } from "./steps";

/** One block, with what it needs to know about its neighbours. */
export function BlockView({ block, next }: { block: Block; next?: Block | undefined }) {
  // A banner lifts its text clear when the next block slides up over it.
  const overlapped = next?.type === "steps" && next.overlap;
  switch (block.type) {
    case "aboutBanner":
      return <AboutBannerBlock block={block} overlapped={overlapped} />;
    case "imageHeader":
      return <ImageHeaderBlock block={block} overlapped={overlapped} />;
    case "pageIntro":
      return <PageIntroBlock block={block} />;
    case "steps":
      return <StepsBlock block={block} />;
    case "gallery":
      return <GalleryBlock block={block} />;
    case "installations":
      return <InstallationsBlock block={block} />;
    case "projectIndex":
      return <ProjectIndexBlock block={block} />;
    case "products":
      return <ProductsBlock block={block} />;
  }
}

/**
 * A whole site page from its content: the shared menu and footer around the page's blocks.
 * With `markers`, an empty marker element goes before each block so the editor preview can
 * find blocks on the page (a wrapper element would break the pinned/sticky effects).
 */
export function PageView({ page, markers = false }: { page: PageContent; markers?: boolean }) {
  const blocks = page.blocks.map((block, index) => (
    <Fragment key={block.id}>
      {markers ? <span data-block-marker={block.id} className="block h-0" aria-hidden /> : null}
      <BlockView block={block} next={page.blocks[index + 1]} />
    </Fragment>
  ));
  const suffix = page.logoSuffix || undefined;
  return page.background === "pattern" ? (
    <PatternShell suffix={suffix}>{blocks}</PatternShell>
  ) : (
    <SiteShell suffix={suffix}>{blocks}</SiteShell>
  );
}

/** The repeating mountain ridges behind the whole page. */
function PatternShell({ suffix, children }: { suffix?: string | undefined; children: ReactNode }) {
  const pattern = useMountainPattern();
  return (
    <SiteShell suffix={suffix} background={pattern}>
      {children}
    </SiteShell>
  );
}
