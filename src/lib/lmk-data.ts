import tattoo1 from "@/assets/lmk-tattoo-1.jpeg.asset.json";
import tattoo2 from "@/assets/lmk-tattoo-2.jpeg.asset.json";
import tattoo3 from "@/assets/lmk-tattoo-3.jpeg.asset.json";
import tattoo4 from "@/assets/lmk-tattoo-4.jpeg.asset.json";
import tattoo5 from "@/assets/lmk-tattoo-5.jpeg.asset.json";
import tattoo6 from "@/assets/lmk-tattoo-6.jpeg.asset.json";
import tattoo7 from "@/assets/lmk-tattoo-7.jpeg.asset.json";
import tattoo8 from "@/assets/lmk-tattoo-8.jpeg.asset.json";
import tattoo9 from "@/assets/lmk-tattoo-9.jpeg.asset.json";
import tattoo10 from "@/assets/lmk-tattoo-10.jpeg.asset.json";
import type { GalleryWork } from "@/components/work-gallery";

export type TattooCategory = "Geometric" | "Typography" | "Figurative" | "Botanical" | "Blackwork";

export const tattoos = [
  { id: "T01", src: tattoo1.url, category: "Geometric" as const, alt: "Fine-line nested square tattoo" },
  { id: "T02", src: tattoo2.url, category: "Typography" as const, alt: "Small scientific formula tattoo" },
  { id: "T03", src: tattoo3.url, category: "Typography" as const, alt: "Scientific notation tattoo near the elbow" },
  { id: "T04", src: tattoo4.url, category: "Figurative" as const, alt: "Small hand-drawn face tattoo" },
  { id: "T05", src: tattoo5.url, category: "Figurative" as const, alt: "Fine-line winged creature tattoo" },
  { id: "T06", src: tattoo6.url, category: "Figurative" as const, alt: "Blackwork figure with flying birds tattoo" },
  { id: "T07", src: tattoo7.url, category: "Typography" as const, alt: "Layered FOCUS lettering tattoo" },
  { id: "T08", src: tattoo8.url, category: "Botanical" as const, alt: "Large fine-line botanical back tattoo" },
  { id: "T09", src: tattoo9.url, category: "Figurative" as const, alt: "Abstract falling figures tattoo" },
  { id: "T10", src: tattoo10.url, category: "Blackwork" as const, alt: "Geometric blackwork armband tattoo" },
] as const;

// Placeholder paintings: no photos yet, so the gallery shows mountain art until real works are added.
// To add a painting, import its image like the tattoos above and set `src`.
export const paintings: readonly GalleryWork[] = [
  { id: "P01", category: "Oil", alt: "Placeholder for painting P01" },
  { id: "P02", category: "Acrylic", alt: "Placeholder for painting P02" },
  { id: "P03", category: "Oil", alt: "Placeholder for painting P03" },
  { id: "P04", category: "Watercolour", alt: "Placeholder for painting P04" },
  { id: "P05", category: "Study", alt: "Placeholder for painting P05" },
  { id: "P06", category: "Acrylic", alt: "Placeholder for painting P06" },
  { id: "P07", category: "Oil", alt: "Placeholder for painting P07" },
  { id: "P08", category: "Study", alt: "Placeholder for painting P08" },
];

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
  to?: "/tattoo" | "/paintings" | "/installations";
  image?: { src: string; alt: string };
};

export const projects: readonly LmkProject[] = [
  { no: "001", title: "Tattoo archive", tags: ["Tattoo", "Fine line"], status: "10 works", to: "/tattoo", image: { src: tattoos[7].src, alt: tattoos[7].alt } },
  { no: "002", title: "Paintings", tags: ["Painting"], status: `${paintings.length} works`, to: "/paintings" },
  { no: "003", title: "Installation archive", tags: ["Installation", "Spatial"], status: "Open archive", to: "/installations" },
  { no: "004", title: "Independent studies", tags: ["Mixed media"], status: "Ongoing" },
];
