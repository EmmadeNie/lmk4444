import { describe, expect, it } from "vitest";
import { blockDefinitions, createBlock } from "@/blocks/registry";
import { getPage, sitePages } from "@/content/pages";
import { blockSchema, pageSchema } from "@/content/schema";

describe("Site content", () => {
  it.each(sitePages.map((page) => [page.slug, page.raw] as const))(
    "page %s matches the content model exactly",
    (_slug, raw) => {
      // Parsing must not add or drop anything, so the editor saves files that look the same.
      expect(pageSchema.parse(raw)).toEqual(raw);
    },
  );

  it("gives every block on a page its own id", () => {
    for (const { slug } of sitePages) {
      const ids = getPage(slug).blocks.map((block) => block.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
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
