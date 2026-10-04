import aboutPortrait from "@/assets/lmk-about-portrait.jpg";
import artBanner from "@/assets/lmk-art-banner.jpg";
import tattoo1 from "@/assets/lmk-tattoo-1.jpeg";
import tattoo2 from "@/assets/lmk-tattoo-2.jpeg";
import tattoo3 from "@/assets/lmk-tattoo-3.jpeg";
import tattoo4 from "@/assets/lmk-tattoo-4.jpeg";
import tattoo5 from "@/assets/lmk-tattoo-5.jpeg";
import tattoo6 from "@/assets/lmk-tattoo-6.jpeg";
import tattoo7 from "@/assets/lmk-tattoo-7.jpeg";
import tattoo8 from "@/assets/lmk-tattoo-8.jpeg";
import tattoo9 from "@/assets/lmk-tattoo-9.jpeg";
import tattoo10 from "@/assets/lmk-tattoo-10.jpeg";
import type { GalleryWork } from "@/components/work-gallery";

export type TattooCategory = "Geometric" | "Typography" | "Figurative" | "Botanical" | "Blackwork";

export const tattoos = [
  { id: "T01", src: tattoo1, category: "Geometric" as const, alt: "Fine-line nested square tattoo" },
  { id: "T02", src: tattoo2, category: "Typography" as const, alt: "Small scientific formula tattoo" },
  { id: "T03", src: tattoo3, category: "Typography" as const, alt: "Scientific notation tattoo near the elbow" },
  { id: "T04", src: tattoo4, category: "Figurative" as const, alt: "Small hand-drawn face tattoo" },
  { id: "T05", src: tattoo5, category: "Figurative" as const, alt: "Fine-line winged creature tattoo" },
  { id: "T06", src: tattoo6, category: "Figurative" as const, alt: "Blackwork figure with flying birds tattoo" },
  { id: "T07", src: tattoo7, category: "Typography" as const, alt: "Layered FOCUS lettering tattoo" },
  { id: "T08", src: tattoo8, category: "Botanical" as const, alt: "Large fine-line botanical back tattoo" },
  { id: "T09", src: tattoo9, category: "Figurative" as const, alt: "Abstract falling figures tattoo" },
  { id: "T10", src: tattoo10, category: "Blackwork" as const, alt: "Geometric blackwork armband tattoo" },
] as const;

// Placeholder artworks: no photos yet, so the Art gallery shows mountain art until real works are added.
// To add an artwork, import its image like the tattoos above and set `src`.
export const artworks: readonly GalleryWork[] = [
  { id: "A01", category: "Painting", alt: "Placeholder for artwork A01" },
  { id: "A02", category: "Drawing", alt: "Placeholder for artwork A02" },
  { id: "A03", category: "Painting", alt: "Placeholder for artwork A03" },
  { id: "A04", category: "Print", alt: "Placeholder for artwork A04" },
  { id: "A05", category: "Mixed media", alt: "Placeholder for artwork A05" },
  { id: "A06", category: "Drawing", alt: "Placeholder for artwork A06" },
  { id: "A07", category: "Painting", alt: "Placeholder for artwork A07" },
  { id: "A08", category: "Study", alt: "Placeholder for artwork A08" },
  { id: "A09", category: "Print", alt: "Placeholder for artwork A09" },
  { id: "A10", category: "Mixed media", alt: "Placeholder for artwork A10" },
];

export const sampleProducts = [
  { id: "S01", name: "Studio print 01", kind: "Archival print · sample", price: 80 },
  { id: "S02", name: "Object study 01", kind: "Small edition · sample", price: 140 },
  { id: "S03", name: "Studio garment 01", kind: "Cotton · sample", price: 95 },
];
export type Installation = {
  id: string;
  title: string;
  /** Short line under the title in the preview. Placeholder until the real text is supplied. */
  caption: string;
  /** Number of placeholder images in the preview, until real photos are supplied. */
  images: number;
  /** Shows a video placeholder in the preview. */
  video?: boolean;
};

export const installations: readonly Installation[] = [
  { id: "podium-loveland", title: "Podium Loveland", caption: "Stage installation · placeholder text", images: 4 },
  { id: "projection-mapping-collective", title: "Projection mapping Collective", caption: "Projection mapping · placeholder text", images: 3, video: true },
  // Placeholder examples so the scroll can be judged; replace with real installations.
  { id: "example-light-room", title: "Light room", caption: "Example installation · placeholder", images: 3 },
  { id: "example-mountain-pavilion", title: "Mountain pavilion", caption: "Example installation · placeholder", images: 4 },
  { id: "example-garden-shrine", title: "Garden shrine", caption: "Example installation · placeholder", images: 2 },
  { id: "example-night-market", title: "Night market wall", caption: "Example installation · placeholder", images: 3, video: true },
];

export type LmkProject = {
  no: string;
  title: string;
  tags: readonly string[];
  status: string;
  to?: "/tattoo" | "/installations";
  image?: { src: string; alt: string };
};

export const projects: readonly LmkProject[] = [
  { no: "001", title: "Tattoo archive", tags: ["Tattoo", "Fine line"], status: "10 works", to: "/tattoo", image: { src: tattoos[7].src, alt: tattoos[7].alt } },
  { no: "002", title: "Installation archive", tags: ["Installation", "Spatial"], status: "Open archive", to: "/installations" },
  { no: "003", title: "Independent studies", tags: ["Mixed media"], status: "Ongoing" },
];

export const about = {
  label: "About me",
  heading: "Hi, I'm LMK",
  portrait: { src: aboutPortrait, alt: "LMK in profile, lit by blue light through haze" },
  paragraphs: [
    "Placeholder bio. I'm an interdisciplinary artist working across tattoo, installation, independent projects, and limited editions.",
    "Placeholder bio. Replace this with a few lines about where you work, how you got here, and what drives the practice.",
  ],
  facts: [
    ["Based in", "City, Country"],
    ["Practice", "Tattoo, installation, projects"],
    ["Contact", "hello@example.com"],
  ],
} as const;

export const tattooProcess = {
  label: "How I work",
  heading: "Certified tattoo artist",
  intro:
    "Every piece is done with care, safety and hygiene first. All the inks and products I use are organic. I don't like to hurt people, and honestly, I'm not a fan of blood, so I work gently and with care for your skin. No unnecessary bleeding, no deep wounds, and clear aftercare so your tattoo heals beautifully.",
  steps: [
    {
      title: "My designs",
      text: "Choose one of my own designs, ready to be placed on your skin.",
    },
    {
      title: "Made for you",
      text: "Or I draw something new, tailored to what you have in mind. Already know what you want? Bring your references.",
    },
    {
      title: "Something unique",
      text: "I'm a designer at heart. Give me the freedom and I'll create a one-of-a-kind piece, just for you.",
    },
    {
      title: "Your story",
      text: "Tell me your story and I'll design a piece based on it.",
    },
    {
      title: "Price on request",
      text: "Every tattoo is different, so we agree on the price together.",
    },
  ],
} as const;

/** Homepage overview of everything LMK does. Placeholder copy, to be refined with LMK. */
export const practice = {
  label: "What I do",
  heading: "Artist first",
  intro:
    "Everything starts with art. Drawing, designing and making things is at the heart of all my work, whether it ends up on paper, on skin or in a space.",
  steps: [
    {
      title: "Artist",
      text: "Art comes first. I draw, paint and design, and every other discipline grows from there.",
    },
    {
      title: "Tattoo",
      text: "Certified tattoo artist. My own designs or a piece made just for you, done with care, safety and organic products.",
    },
    {
      title: "Installations",
      text: "Spatial work that turns a room into an experience, from small interventions to large installations.",
    },
  ],
} as const;

/** Art page intro: how LMK works as an artist. Placeholder copy, to be refined with LMK. */
export const artProcess = {
  banner: { src: artBanner, alt: "LMK holding a bundle of paint brushes in yellow light" },
  label: "How I work",
  heading: "Art comes first",
  intro:
    "Drawing, painting and designing are where everything I make begins. I work from intuition, nature and the stories around me, and let each piece find its own form.",
  steps: [
    {
      title: "Sketchbook",
      text: "Every work starts on paper: quick lines, studies and ideas collected along the way.",
    },
    {
      title: "Painting",
      text: "Colour, layers and texture. I work on canvas, paper and whatever surface the idea asks for.",
    },
    {
      title: "Mixed media",
      text: "Prints, collage and found materials. I like to cross techniques and see what happens.",
    },
    {
      title: "Commissions",
      text: "Want a piece for your home or space? Tell me what you have in mind and I'll make something just for you.",
    },
    {
      title: "Price on request",
      text: "Original works and commissions are priced individually. Ask me about available pieces.",
    },
  ],
} as const;
