import { matura } from "@/data/matura";
import { linkPreview, linkPreviewSize } from "@/lib/linkPreview";

// Link preview of the whole site (pages without their own use this one).
// The file name is a Next convention: it adds the <meta property="og:image"> tags.
export const alt = "Ogarnij Fizykę: darmowy kurs fizyki do matury";
export const size = linkPreviewSize;
export const contentType = "image/png";

export default function Image() {
  return linkPreview({
    title: "Cała fizyka",
    accent: `do matury ${matura.year}. Za darmo.`,
    note: "filmy, notatki i zadania",
    artefact: "fizyka-atomowa",
  });
}
