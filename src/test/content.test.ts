import { describe, expect, it } from "vitest";
import { blockDefinitions, createBlock } from "@/blocks/registry";
import { getPage, pageFiles, site } from "@/content/pages";
import { blockSchema, pageSchema } from "@/content/schema";

describe("Site content", () => {
  it.each(Object.entries(pageFiles))("page %s matches the content model exactly", (_slug, raw) => {
    // Parsing must not add or drop anything, so the editor saves files that look the same.
    expect(pageSchema.parse(raw)).toEqual(raw);
  });

  it("gives every block on a page its own id", () => {
    for (const { slug } of site.pages) {
      const ids = getPage(slug)?.blocks.map((block) => block.id) ?? [];
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("has a content file for every page in the site list, and no strays", () => {
    expect(Object.keys(pageFiles).sort()).toEqual(site.pages.map((page) => page.slug).sort());
  });

  it.each(blockDefinitions.map((definition) => definition.type))(
    "creates a valid new %s block in the editor",
    (type) => {
      const block = createBlock(type);
      expect(blockSchema.parse(block)).toEqual(block);
      // Every field in the editor points at something the block has.
      for (const field of blockDefinitions.find((d) => d.type === type)!.fields) {
        expect(block).toHaveProperty(field.key);
      }
    },
  );
});
