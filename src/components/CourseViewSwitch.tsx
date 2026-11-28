import Link from "next/link";

type View = "list" | "map";

const views: { view: View; label: string; href: string }[] = [
  { view: "list", label: "Spis treści", href: "/dzialy" },
  { view: "map", label: "Mapa", href: "/mapa" },
];

// Two-way switch between the two views of the whole course. It looks like a
// toggle, but each half is a plain link to its own page: both views get their
// own URL, and the heavy map code loads only on the map page.
// `active` = the page we're on. Without it (landing page) the table of
// contents is just highlighted as the main way in, but not marked as current.
export default function CourseViewSwitch({ active }: { active?: View }) {
  const highlighted = active ?? "list";
  return (
    <nav
      aria-label="Widok kursu"
      className="inline-flex rounded-full border-2 border-ink bg-surface p-1 text-sm font-bold"
    >
      {views.map((item) => (
        <Link
          key={item.view}
          href={item.href}
          aria-current={item.view === active ? "page" : undefined}
          className={`rounded-full px-4 py-1.5 transition-colors ${
            item.view === highlighted ? "bg-ink text-background" : "text-muted hover:text-foreground"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
