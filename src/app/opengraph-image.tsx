import { matura } from "@/data/matura";
import { linkPreview, linkPreviewSize } from "@/lib/linkPreview";

// Link preview of the whole site (pages without their own use this one).
// The file name is a Next convention: it adds the <meta property="og:image"> tags.
export const alt = "Ogarnij Fizykę: darmowy kurs fizyki do matury";
export const size = linkPreviewSize;
export const contentType = "image/png";

export default function Image() {
  return linkPreview({
    eyebrow: `Matura ${matura.year} · 100% za darmo`,
    eyebrowColor: "#ffd43b",
    title: "OGarnij fizykę",
    accent: "do matury.",
    note: "filmy, książka i zadania ;)",
  });
}
