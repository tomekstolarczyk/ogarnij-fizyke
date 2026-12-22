import { matura } from "@/data/matura";
import { linkPreview, linkPreviewSize } from "@/lib/linkPreview";

// Link preview of the matura guide
export const alt = `Matura z fizyki ${matura.year}: wszystko, co musisz wiedzieć`;
export const size = linkPreviewSize;
export const contentType = "image/png";

export default function Image() {
  return linkPreview({
    title: `Matura z fizyki`,
    accent: `${matura.day} ${matura.year}, ${matura.time}`,
    note: "wszystko, co musisz wiedzieć",
    artefact: "zadania",
  });
}
