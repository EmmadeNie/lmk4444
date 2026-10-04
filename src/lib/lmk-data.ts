import aboutPortrait from "@/assets/lmk-about-portrait.jpg";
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

export const sampleProducts = [
  { id: "S01", name: "Studio print 01", kind: "Archival print · sample", price: 80 },
  { id: "S02", name: "Object study 01", kind: "Small edition · sample", price: 140 },
  { id: "S03", name: "Studio garment 01", kind: "Cotton · sample", price: 95 },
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
