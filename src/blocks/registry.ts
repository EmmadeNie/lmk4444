import { blockSchema, type Block, type BlockType } from "@/content/schema";

/**
 * What the editor knows about each block type: its name, a one-line description, the fields
 * LMK can fill in and what a new block starts with. Adding a block type = a schema in
 * `src/content/schema.ts`, a component in `src/blocks`, a case in `page-view.tsx` and an entry here.
 */

export type Option = { value: string; label: string };

type Shown = { showIf?: (value: Record<string, unknown>) => boolean };

export type Field = Shown &
  (
    | { kind: "text"; key: string; label: string; help?: string; placeholder?: string }
    | { kind: "textarea"; key: string; label: string; help?: string; rows?: number }
    | { kind: "number"; key: string; label: string; help?: string }
    | { kind: "toggle"; key: string; label: string; help?: string }
    | { kind: "select"; key: string; label: string; help?: string; options: Option[] }
    /** An { src, alt } photo with upload. */
    | { kind: "image"; key: string; label: string; help?: string }
    /** A plain photo address (the alt text is a separate field). */
    | { kind: "imageSrc"; key: string; label: string; help?: string }
    /** A list of words, typed comma-separated. */
    | { kind: "tags"; key: string; label: string; help?: string }
    /** A list of paragraphs. */
    | { kind: "paragraphs"; key: string; label: string; help?: string }
    | {
        kind: "list";
        key: string;
        label: string;
        help?: string;
        /** Name of one item, e.g. "step". */
        noun: string;
        title: (item: Record<string, unknown>, index: number) => string;
        thumbnail?: (item: Record<string, unknown>) => string;
        fields: Field[];
        create: () => Record<string, unknown>;
        /** Upload several photos at once, each becoming a new item. */
        bulkPhotos?: (src: string, name: string, index: number) => Record<string, unknown>;
      }
  );

export type BlockDefinition = {
  type: BlockType;
  name: string;
  description: string;
  fields: Field[];
  create: () => Record<string, unknown>;
};

const backgrounds: Option[] = [
  { value: "black", label: "Black" },
  { value: "mountain", label: "Mountain art" },
  { value: "photo", label: "Photo" },
  { value: "none", label: "See-through" },
];

const backgroundFields = (options: Option[] = backgrounds, help?: string): Field[] => [
  { kind: "select", key: "background", label: "Background", options, ...(help ? { help } : {}) },
  {
    kind: "image",
    key: "backgroundImage",
    label: "Background photo",
    help: "Darkened so the text stays readable.",
    showIf: (block) => block["background"] === "photo",
  },
];

export function newId(prefix = "b") {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

const str = (value: unknown) => (typeof value === "string" ? value : "");

export const blockDefinitions: BlockDefinition[] = [
  {
    type: "aboutBanner",
    name: "About me banner",
    description: "Big portrait photo with a heading. The bio and facts rise in on hover.",
    fields: [
      { kind: "text", key: "label", label: "Small label", placeholder: "About me" },
      { kind: "text", key: "heading", label: "Heading" },
      { kind: "image", key: "portrait", label: "Photo" },
      { kind: "paragraphs", key: "paragraphs", label: "Bio" },
      {
        kind: "list",
        key: "facts",
        label: "Facts",
        noun: "fact",
        title: (item) => `${str(item["term"])}: ${str(item["detail"])}`,
        fields: [
          { kind: "text", key: "term", label: "Name", placeholder: "Based in" },
          { kind: "text", key: "detail", label: "Value", placeholder: "Amsterdam" },
        ],
        create: () => ({ term: "", detail: "" }),
      },
      {
        kind: "toggle",
        key: "fitScreen",
        label: "Fill the screen",
        help: "Crop the photo to the screen height.",
      },
      {
        kind: "toggle",
        key: "pinned",
        label: "Photo stays still",
        help: "The next block scrolls over the photo.",
      },
      {
        kind: "toggle",
        key: "mainHeading",
        label: "Main heading of the page",
        help: "Turn on for one block per page, for search engines.",
      },
    ],
    create: () => ({
      label: "About me",
      heading: "Hi, I'm LMK",
      portrait: { src: "", alt: "" },
      paragraphs: ["A few lines about you."],
      facts: [],
      fitScreen: true,
      pinned: true,
      mainHeading: false,
    }),
  },
  {
    type: "imageHeader",
    name: "Photo header",
    description: "Full-width photo with the page title over it.",
    fields: [
      { kind: "text", key: "label", label: "Small label", placeholder: "00 / Artwork" },
      {
        kind: "textarea",
        key: "heading",
        label: "Heading",
        rows: 2,
        help: "A new line starts a new line on the site.",
      },
      { kind: "image", key: "image", label: "Photo" },
      {
        kind: "toggle",
        key: "pinned",
        label: "Photo stays still",
        help: "The next block scrolls over the photo.",
      },
    ],
    create: () => ({ label: "", heading: "Title", image: { src: "", alt: "" }, pinned: true }),
  },
  {
    type: "pageIntro",
    name: "Page intro",
    description: "Small label, big heading and a short text. Centred or side by side.",
    fields: [
      { kind: "text", key: "label", label: "Small label" },
      {
        kind: "textarea",
        key: "heading",
        label: "Heading",
        rows: 2,
        help: "A new line starts a new line on the site.",
      },
      { kind: "textarea", key: "text", label: "Text", rows: 3 },
      {
        kind: "select",
        key: "layout",
        label: "Layout",
        options: [
          { value: "center", label: "Centred" },
          { value: "split", label: "Side by side" },
        ],
      },
      ...backgroundFields(),
    ],
    create: () => ({
      label: "",
      heading: "Heading",
      text: "",
      layout: "center",
      background: "none",
      backgroundImage: { src: "", alt: "" },
    }),
  },
  {
    type: "steps",
    name: "Numbered steps",
    description: "Heading and intro with a numbered list, like How I work and What I do.",
    fields: [
      { kind: "text", key: "label", label: "Small label", placeholder: "How I work" },
      { kind: "textarea", key: "heading", label: "Heading", rows: 2 },
      { kind: "textarea", key: "intro", label: "Intro", rows: 4 },
      {
        kind: "list",
        key: "steps",
        label: "Steps",
        noun: "step",
        title: (item, index) => `${String(index + 1).padStart(2, "0")} ${str(item["title"])}`,
        fields: [
          { kind: "text", key: "title", label: "Title" },
          { kind: "textarea", key: "text", label: "Text", rows: 3 },
        ],
        create: () => ({ title: "New step", text: "" }),
      },
      {
        kind: "text",
        key: "buttonLabel",
        label: "Button text",
        help: "Leave empty for no button.",
      },
      {
        kind: "text",
        key: "buttonLink",
        label: "Button link",
        help: "#gallery jumps to the gallery on this page, /tattoo opens a page, or paste a web address.",
        showIf: (block) => Boolean(block["buttonLabel"]),
      },
      ...backgroundFields(
        [...backgrounds, { value: "pinned-mountain", label: "Mountain art, stays still" }],
        "“Stays still”: the art stays put while this block and the next scroll over it.",
      ),
      {
        kind: "toggle",
        key: "overlap",
        label: "Slide over the block above",
        help: "Use after a banner whose photo stays still.",
      },
    ],
    create: () => ({
      label: "How I work",
      heading: "Heading",
      intro: "",
      steps: [{ title: "First step", text: "" }],
      background: "black",
      backgroundImage: { src: "", alt: "" },
      overlap: false,
      buttonLabel: "",
      buttonLink: "",
    }),
  },
  {
    type: "gallery",
    name: "Gallery",
    description: "A row of photos that slides sideways. Each photo opens full screen.",
    fields: [
      { kind: "text", key: "label", label: "Small label", placeholder: "01 / Ink" },
      { kind: "text", key: "title", label: "Title" },
      { kind: "textarea", key: "intro", label: "Intro", rows: 2 },
      {
        kind: "list",
        key: "works",
        label: "Photos",
        noun: "photo",
        title: (item) => `${str(item["id"])} · ${str(item["category"]) || "No category"}`,
        thumbnail: (item) => str(item["src"]),
        fields: [
          {
            kind: "imageSrc",
            key: "src",
            label: "Photo",
            help: "Without a photo the gallery shows mountain art.",
          },
          { kind: "text", key: "id", label: "Number", help: "Shown on the card, e.g. T11." },
          { kind: "text", key: "category", label: "Category", placeholder: "Botanical" },
          {
            kind: "text",
            key: "alt",
            label: "Description",
            help: "What's in the photo, for people who can't see it.",
          },
        ],
        create: () => ({ id: "New", category: "", alt: "", src: "" }),
        bulkPhotos: (src, name, index) => ({
          id: `N${String(index + 1).padStart(2, "0")}`,
          category: "",
          alt: name,
          src,
        }),
      },
      {
        kind: "text",
        key: "noun",
        label: "One work is called",
        help: "Used for screen readers, e.g. tattoo.",
      },
      {
        kind: "text",
        key: "anchor",
        label: "Jump name",
        help: "Buttons linking to #gallery scroll here.",
      },
      ...backgroundFields(),
    ],
    create: () => ({
      label: "",
      title: "Gallery",
      intro: "",
      noun: "work",
      anchor: "gallery",
      background: "black",
      backgroundImage: { src: "", alt: "" },
      works: [],
    }),
  },
  {
    type: "installations",
    name: "Installations",
    description: "Intro that stays put while installations scroll endlessly beneath it.",
    fields: [
      { kind: "text", key: "label", label: "Small label" },
      { kind: "textarea", key: "heading", label: "Heading", rows: 2 },
      { kind: "textarea", key: "text", label: "Text", rows: 3 },
      { kind: "text", key: "archiveTitle", label: "Title box" },
      { kind: "text", key: "archiveText", label: "Title box text" },
      {
        kind: "list",
        key: "items",
        label: "Installations",
        noun: "installation",
        title: (item) => str(item["title"]) || "Untitled",
        thumbnail: (item) => {
          const images = item["images"] as Array<{ src: string }> | undefined;
          return images?.find((image) => image.src)?.src ?? "";
        },
        fields: [
          { kind: "text", key: "title", label: "Title" },
          { kind: "text", key: "caption", label: "Caption" },
          {
            kind: "list",
            key: "images",
            label: "Photos",
            noun: "photo",
            title: (item, index) => str(item["alt"]) || `Photo ${index + 1}`,
            thumbnail: (item) => str(item["src"]),
            fields: [
              { kind: "imageSrc", key: "src", label: "Photo" },
              { kind: "text", key: "alt", label: "Description" },
            ],
            create: () => ({ src: "", alt: "" }),
            bulkPhotos: (src, name) => ({ src, alt: name }),
          },
          {
            kind: "text",
            key: "videoUrl",
            label: "Video link",
            help: "YouTube, Vimeo or a video file.",
          },
          {
            kind: "number",
            key: "placeholderImages",
            label: "Placeholder pictures",
            help: "Shown until there are real photos.",
          },
          {
            kind: "toggle",
            key: "videoPlaceholder",
            label: "Video placeholder",
            help: "Shown until there is a video link.",
          },
        ],
        create: () => ({
          id: newId("installation"),
          title: "New installation",
          caption: "",
          images: [],
          placeholderImages: 0,
          videoUrl: "",
          videoPlaceholder: false,
        }),
      },
    ],
    create: () => ({
      label: "",
      heading: "Installations",
      text: "",
      archiveTitle: "Installation archive",
      archiveText: "",
      items: [],
    }),
  },
  {
    type: "projectIndex",
    name: "Project list",
    description: "Rows that light up on hover, with a photo that follows the mouse.",
    fields: [
      { kind: "text", key: "label", label: "Small label" },
      { kind: "textarea", key: "heading", label: "Heading", rows: 2 },
      { kind: "textarea", key: "text", label: "Text", rows: 3 },
      {
        kind: "list",
        key: "items",
        label: "Projects",
        noun: "project",
        title: (item) => `${str(item["no"])} ${str(item["title"])}`,
        thumbnail: (item) => (item["image"] as { src?: string } | undefined)?.src ?? "",
        fields: [
          { kind: "text", key: "title", label: "Title" },
          { kind: "text", key: "no", label: "Number", placeholder: "004" },
          { kind: "tags", key: "tags", label: "Tags", help: "Separate with commas." },
          { kind: "text", key: "status", label: "Status", placeholder: "Ongoing" },
          {
            kind: "text",
            key: "link",
            label: "Opens page",
            help: "e.g. /tattoo. Leave empty if it doesn't open anything.",
          },
          { kind: "image", key: "image", label: "Photo" },
        ],
        create: () => ({
          id: newId("project"),
          no: "",
          title: "New project",
          tags: [],
          status: "",
          link: "",
          image: { src: "", alt: "" },
        }),
      },
    ],
    create: () => ({ label: "", heading: "Projects", text: "", items: [] }),
  },
  {
    type: "products",
    name: "Shop products",
    description: "Product cards with prices and a cart.",
    fields: [
      { kind: "text", key: "label", label: "Small label" },
      { kind: "textarea", key: "heading", label: "Heading", rows: 2 },
      { kind: "textarea", key: "text", label: "Text", rows: 3 },
      {
        kind: "list",
        key: "items",
        label: "Products",
        noun: "product",
        title: (item) => `${str(item["name"])} · €${String(item["price"] ?? 0)}`,
        thumbnail: (item) => (item["image"] as { src?: string } | undefined)?.src ?? "",
        fields: [
          { kind: "text", key: "name", label: "Name" },
          { kind: "text", key: "kind", label: "Type", placeholder: "Archival print" },
          { kind: "number", key: "price", label: "Price (€)" },
          { kind: "image", key: "image", label: "Photo" },
        ],
        create: () => ({
          id: newId("product"),
          name: "New product",
          kind: "",
          price: 0,
          image: { src: "", alt: "" },
        }),
      },
    ],
    create: () => ({ label: "", heading: "Shop", text: "", items: [] }),
  },
];

export function definitionOf(type: BlockType) {
  return blockDefinitions.find((definition) => definition.type === type)!;
}

/** A new block of a type, filled with starting content. */
export function createBlock(type: BlockType): Block {
  return blockSchema.parse({ ...definitionOf(type).create(), type, id: newId(type) });
}

/** A short line to recognise a block in the list. */
export function blockSummary(block: Block): string {
  const record = block as unknown as Record<string, unknown>;
  const text = str(record["heading"]) || str(record["title"]) || str(record["label"]);
  return text.replace(/\n/g, " ");
}
