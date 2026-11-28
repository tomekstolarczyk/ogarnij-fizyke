import type { ReactNode } from "react";

// "Kiedy jest matura z fizyki 2027?" -> "kiedy-jest-matura-z-fizyki-2027"
// For #anchors of headings. NFD splits "ą" into "a" + a combining mark, which
// we then drop; "ł" isn't a letter with a mark, so it needs its own rule.
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ł/g, "l")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// The "## " sections of a Markdown text, for a table of contents. The ids are
// the same ones BookChapter gives those headings on the page.
export function sectionsOf(markdown: string): { id: string; title: string }[] {
  return [...markdown.matchAll(/^## (.+)$/gm)].map((match) => {
    const title = match[1].trim();
    return { id: slugify(title), title };
  });
}

// The plain text of a heading's children as react-markdown passes them: a
// string, or an array of strings and elements. Text inside elements (bold,
// math) is skipped; our headings are plain text.
export function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return "";
}
