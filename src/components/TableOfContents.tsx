type Props = {
  sections: { id: string; title: string }[];
};

// "Na tej stronie": numbered links to the sections of a long page, like the
// sidebar of a documentation site. Plain #links, the browser does the jump.
export default function TableOfContents({ sections }: Props) {
  return (
    <ol className="space-y-0.5 text-sm leading-snug">
      {sections.map((section, index) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            className="flex gap-2.5 rounded-lg px-2 py-1.5 text-muted transition-colors hover:bg-ink/5 hover:text-foreground"
          >
            <span className="pt-px font-display text-xs font-extrabold text-accent">
              {String(index + 1).padStart(2, "0")}
            </span>
            {section.title}
          </a>
        </li>
      ))}
    </ol>
  );
}
