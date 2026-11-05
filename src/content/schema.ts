import { z } from "zod";

/**
 * The content model of the site builder. Every page is a list of blocks; every block type has
 * one schema here, one component in `src/blocks`, and one entry in the editor registry
 * (`src/blocks/registry.ts`). Page files live in `src/content/pages/<slug>.json`.
 */

export const imageSchema = z.object({
  /** "/images/..." for photos in the repo (uploads land in /images/uploads). Empty = none. */
  src: z.string().default(""),
  alt: z.string().default(""),
});
export type ImageRef = z.infer<typeof imageSchema>;

/** Shared background setting. "none" shows whatever is behind the block (page pattern, pinned art). */
export const backgroundSchema = z.enum(["black", "mountain", "photo", "none"]);
export type BlockBackground = z.infer<typeof backgroundSchema>;

const base = {
  /** Stable id so the editor can track a block while it moves around. */
  id: z.string(),
};

export const aboutBannerSchema = z.object({
  ...base,
  type: z.literal("aboutBanner"),
  label: z.string().default(""),
  heading: z.string().default(""),
  portrait: imageSchema.default({ src: "", alt: "" }),
  paragraphs: z.array(z.string()).default([]),
  facts: z.array(z.object({ term: z.string(), detail: z.string() })).default([]),
  /** Crop the photo to the screen height so the whole banner shows on load. */
  fitScreen: z.boolean().default(false),
  /** Hold the photo still while the next block scrolls over it. */
  pinned: z.boolean().default(false),
  /** Use the page's main heading (h1). Only one block per page should do this. */
  mainHeading: z.boolean().default(false),
});

export const imageHeaderSchema = z.object({
  ...base,
  type: z.literal("imageHeader"),
  label: z.string().default(""),
  heading: z.string().default(""),
  image: imageSchema.default({ src: "", alt: "" }),
  /** Hold the photo still while the next block scrolls over it. */
  pinned: z.boolean().default(true),
});

export const pageIntroSchema = z.object({
  ...base,
  type: z.literal("pageIntro"),
  label: z.string().default(""),
  heading: z.string().default(""),
  text: z.string().default(""),
  layout: z.enum(["center", "split"]).default("center"),
  background: backgroundSchema.default("none"),
  backgroundImage: imageSchema.default({ src: "", alt: "" }),
});

export const stepsSchema = z.object({
  ...base,
  type: z.literal("steps"),
  label: z.string().default(""),
  heading: z.string().default(""),
  intro: z.string().default(""),
  steps: z.array(z.object({ title: z.string(), text: z.string() })).default([]),
  /** "pinned-mountain": the mountain art stays put behind this block and the next one. */
  background: z.enum(["black", "mountain", "pinned-mountain", "photo", "none"]).default("black"),
  backgroundImage: imageSchema.default({ src: "", alt: "" }),
  /** Start over the bottom of the block above and scroll over it (tablet and up). */
  overlap: z.boolean().default(false),
  buttonLabel: z.string().default(""),
  /** "#gallery" scrolls to a block on the page; "/tattoo" opens another page. */
  buttonLink: z.string().default(""),
});

export const galleryWorkSchema = z.object({
  id: z.string(),
  category: z.string().default(""),
  alt: z.string().default(""),
  /** Without a photo the gallery shows mountain placeholder art. */
  src: z.string().default(""),
});

export const gallerySchema = z.object({
  ...base,
  type: z.literal("gallery"),
  label: z.string().default(""),
  title: z.string().default("Gallery"),
  intro: z.string().default(""),
  /** Word used in screen-reader labels, e.g. "tattoo". */
  noun: z.string().default("work"),
  /** Link target for buttons elsewhere on the page ("#gallery"). */
  anchor: z.string().default("gallery"),
  background: backgroundSchema.default("black"),
  backgroundImage: imageSchema.default({ src: "", alt: "" }),
  works: z.array(galleryWorkSchema).default([]),
});

export const installationItemSchema = z.object({
  id: z.string(),
  title: z.string().default(""),
  caption: z.string().default(""),
  images: z.array(imageSchema).default([]),
  /** Placeholder images shown while there are no real photos yet. */
  placeholderImages: z.number().int().min(0).max(12).default(0),
  /** YouTube, Vimeo or a direct video file link. */
  videoUrl: z.string().default(""),
  /** Show a video placeholder while there is no video link yet. */
  videoPlaceholder: z.boolean().default(false),
});

export const installationsSchema = z.object({
  ...base,
  type: z.literal("installations"),
  label: z.string().default(""),
  heading: z.string().default(""),
  text: z.string().default(""),
  archiveTitle: z.string().default("Installation archive"),
  archiveText: z.string().default(""),
  items: z.array(installationItemSchema).default([]),
});

export const projectItemSchema = z.object({
  id: z.string(),
  no: z.string().default(""),
  title: z.string().default(""),
  tags: z.array(z.string()).default([]),
  status: z.string().default(""),
  /** Page it opens, e.g. "/tattoo". Empty = not clickable. */
  link: z.string().default(""),
  image: imageSchema.default({ src: "", alt: "" }),
});

export const projectIndexSchema = z.object({
  ...base,
  type: z.literal("projectIndex"),
  label: z.string().default(""),
  heading: z.string().default(""),
  text: z.string().default(""),
  items: z.array(projectItemSchema).default([]),
});

export const productSchema = z.object({
  id: z.string(),
  name: z.string().default(""),
  kind: z.string().default(""),
  price: z.number().min(0).default(0),
  image: imageSchema.default({ src: "", alt: "" }),
});

export const productsSchema = z.object({
  ...base,
  type: z.literal("products"),
  label: z.string().default(""),
  heading: z.string().default(""),
  text: z.string().default(""),
  items: z.array(productSchema).default([]),
});

export const blockSchema = z.discriminatedUnion("type", [
  aboutBannerSchema,
  imageHeaderSchema,
  pageIntroSchema,
  stepsSchema,
  gallerySchema,
  installationsSchema,
  projectIndexSchema,
  productsSchema,
]);

export type Block = z.infer<typeof blockSchema>;
export type BlockType = Block["type"];
export type BlockOf<T extends BlockType> = Extract<Block, { type: T }>;

export const pageSchema = z.object({
  /** Browser tab and search result title. */
  title: z.string().default(""),
  description: z.string().default(""),
  /** Small word after the LMK logo, e.g. "tattoo". */
  logoSuffix: z.string().default(""),
  /** "pattern" puts the repeating mountain ridges behind the whole page. */
  background: z.enum(["plain", "pattern"]).default("plain"),
  /** Hide from search engines (design options and drafts). */
  hidden: z.boolean().default(false),
  blocks: z.array(blockSchema).default([]),
});

export type PageContent = z.infer<typeof pageSchema>;

/**
 * Where a page shows up. "menu": in the site menu. "unlisted": works through its address but isn't
 * in the menu. "offline": nobody can open it (only the editor).
 */
export const pageStatusSchema = z.enum(["menu", "unlisted", "offline"]);
export type PageStatus = z.infer<typeof pageStatusSchema>;

/** Page addresses: lowercase letters, numbers and dashes, like "paintings" or "tattoo-b". */
export const slugSchema = z
  .string()
  .min(1)
  .max(40)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

/** Addresses that belong to the site itself and can't be used for a page. */
export const reservedSlugs = ["admin", "art", "api", "images", "assets", "uploads", "home"];

/** The list of pages: their order in the menu, names and status. Lives in src/content/site.json. */
export const siteSchema = z
  .object({
    pages: z
      .array(
        z.object({
          slug: slugSchema,
          /** Name in the menu and in the editor. */
          name: z.string().min(1).max(60),
          status: pageStatusSchema.default("menu"),
        }),
      )
      .min(1),
  })
  .refine((site) => site.pages.some((page) => page.slug === "home"), "The Home page is missing.")
  .refine(
    (site) => new Set(site.pages.map((page) => page.slug)).size === site.pages.length,
    "Two pages have the same address.",
  );

export type SiteContent = z.infer<typeof siteSchema>;
export type SitePage = SiteContent["pages"][number];
