import { pageSchema, siteSchema, type PageContent, type SitePage } from "./schema";
import siteFile from "./site.json";

/**
 * The site's pages. `site.json` lists them (menu order, names, status); each page's blocks live in
 * `pages/<slug>.json`. Both are edited in /admin, so adding a page needs no code: every JSON file
 * in `pages/` is picked up when the site is built.
 */
export const site = siteSchema.parse(siteFile);

const files = import.meta.glob<unknown>("./pages/*.json", { eager: true, import: "default" });

/** Raw page files by slug. */
export const pageFiles: Record<string, unknown> = Object.fromEntries(
  Object.entries(files).map(([path, raw]) => [path.replace(/^.*\/(.+)\.json$/, "$1"), raw]),
);

const parsed = new Map<string, PageContent>();

/** The published content of a page as built into the site, or null if it has no file. */
export function getPage(slug: string): PageContent | null {
  if (!(slug in pageFiles)) return null;
  let page = parsed.get(slug);
  if (!page) {
    page = pageSchema.parse(pageFiles[slug]);
    parsed.set(slug, page);
  }
  return page;
}

export function pageEntry(slug: string): SitePage | undefined {
  return site.pages.find((page) => page.slug === slug);
}

export function pagePath(slug: string) {
  return slug === "home" ? "/" : `/${slug}`;
}

/** A page visitors may open: listed in site.json, not offline, and with content. */
export function livePage(slug: string): PageContent | null {
  const entry = pageEntry(slug);
  if (!entry || (entry.status === "offline" && slug !== "home")) return null;
  return getPage(slug);
}

/** Pages in the site menu, in menu order. */
export const menuPages = site.pages.filter(
  (page) => page.status === "menu" && page.slug !== "home",
);

/** Head tags for a page route, from the page's title and description. */
export function pageHead(slug: string) {
  const page = getPage(slug);
  if (!page) return { meta: [{ title: "Page not found" }] };
  const meta: Array<Record<string, string>> = [
    { title: page.title || pageEntry(slug)?.name || "LMK" },
  ];
  if (page.description) meta.push({ name: "description", content: page.description });
  if (page.hidden) meta.push({ name: "robots", content: "noindex" });
  else {
    meta.push(
      { property: "og:title", content: page.title },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    );
    if (page.description) meta.push({ property: "og:description", content: page.description });
  }
  return { meta };
}

/** A page's content for the editor: the built-in version, or an empty page if it's new. */
export function pageOrEmpty(slug: string): PageContent {
  return getPage(slug) ?? pageSchema.parse({ title: pageEntry(slug)?.name ?? "" });
}

/** Name and address of a page for the editor. */
export function pageInfo(slug: string) {
  return { slug, name: pageEntry(slug)?.name ?? slug, path: pagePath(slug) };
}
