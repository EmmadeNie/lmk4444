import artwork from "./pages/artwork.json";
import home from "./pages/home.json";
import installations from "./pages/installations.json";
import projects from "./pages/projects.json";
import shop from "./pages/shop.json";
import tattooB from "./pages/tattoo-b.json";
import tattoo from "./pages/tattoo.json";
import { pageSchema, type PageContent } from "./schema";

/**
 * Every editable page: its content file, its address on the site and its name in the editor.
 * Adding a page = a new JSON file here, a new entry below and a route file that renders it.
 */
export const sitePages = [
  { slug: "home", path: "/", name: "Home", raw: home },
  { slug: "artwork", path: "/artwork", name: "Artwork", raw: artwork },
  { slug: "tattoo", path: "/tattoo", name: "Tattoo", raw: tattoo },
  { slug: "installations", path: "/installations", name: "Installations", raw: installations },
  { slug: "projects", path: "/projects", name: "Projects", raw: projects },
  { slug: "shop", path: "/shop", name: "Shop", raw: shop },
  { slug: "tattoo-b", path: "/tattoo-b", name: "Tattoo (option B)", raw: tattooB },
] as const;

export type PageSlug = (typeof sitePages)[number]["slug"];

export function isPageSlug(value: string): value is PageSlug {
  return sitePages.some((page) => page.slug === value);
}

const parsed = new Map<PageSlug, PageContent>();

/** The published content of a page, as built into the site. */
export function getPage(slug: PageSlug): PageContent {
  let page = parsed.get(slug);
  if (!page) {
    const entry = sitePages.find((candidate) => candidate.slug === slug);
    page = pageSchema.parse(entry?.raw ?? {});
    parsed.set(slug, page);
  }
  return page;
}

export function pageInfo(slug: PageSlug) {
  return sitePages.find((page) => page.slug === slug)!;
}

/** Head tags for a page route, from the page's title and description. */
export function pageHead(slug: PageSlug) {
  const page = getPage(slug);
  const meta: Array<Record<string, string>> = [{ title: page.title }];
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
