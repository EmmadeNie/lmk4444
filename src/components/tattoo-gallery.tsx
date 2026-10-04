import { WorkGallery } from "@/components/work-gallery";
import { tattoos } from "@/lib/lmk-data";

export function TattooGallery() {
  return (
    <WorkGallery
      works={tattoos}
      label="01 / Ink"
      title="Gallery"
      intro="Selected tattoo work across line, form, type, image, and blackwork."
      noun="tattoo"
    />
  );
}
