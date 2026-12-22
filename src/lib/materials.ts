import fs from "node:fs";
import path from "node:path";

// Notes and task lists are plain files dropped into public/. Nothing in the
// code has to change: the next build finds them and the pages show them.
//
//   public/notes/<slug>/01.jpg, 02.jpg, ...      pages of handwritten notes, in this order
//   public/notes/<slug>/notatki.pdf              the same notes to print (optional)
//   public/tasks/<slug>/lista-1.pdf              one file = one task list
//   public/tasks/<slug>/lista-1-odpowiedzi.pdf   its answers (optional)
//
// While a folder is missing or empty, the page shows a "being made" card.

export type Notes = { pages: string[]; pdf: string | null };
export type TaskList = { title: string; href: string; answersHref: string | null };

const ANSWERS = "-odpowiedzi.pdf";
// "2.jpg" before "10.jpg": numbers are compared as numbers, not letter by letter
const byName = new Intl.Collator("pl", { numeric: true }).compare;

// File names in public/<folder>/<slug>, as addresses on the site. Only for
// slugs from topics.ts, never raw user input, so nobody can sneak in "../".
function filesIn(folder: "notes" | "tasks", slug: string): string[] {
  const directory = path.join(process.cwd(), "public", folder, slug);
  if (!fs.existsSync(directory)) return [];
  return fs
    .readdirSync(directory)
    .sort(byName)
    .map((name) => `/${folder}/${slug}/${encodeURIComponent(name)}`);
}

export function notesOf(slug: string): Notes | null {
  const files = filesIn("notes", slug);
  const pages = files.filter((file) => /\.(jpe?g|png|webp|avif)$/i.test(file));
  const pdf = files.find((file) => /\.pdf$/i.test(file)) ?? null;
  return pages.length > 0 || pdf ? { pages, pdf } : null;
}

export function taskListsOf(slug: string): TaskList[] {
  const files = filesIn("tasks", slug).filter((file) => file.endsWith(".pdf"));
  return files
    .filter((file) => !file.endsWith(ANSWERS))
    .map((href) => {
      const answersHref = href.replace(/\.pdf$/, ANSWERS);
      return { title: titleOf(href), href, answersHref: files.includes(answersHref) ? answersHref : null };
    });
}

// "/tasks/dynamika/lista-1.pdf" -> "Lista 1"
function titleOf(href: string): string {
  const name = decodeURIComponent(path.basename(href, ".pdf")).replace(/[-_]+/g, " ");
  return name.charAt(0).toUpperCase() + name.slice(1);
}
