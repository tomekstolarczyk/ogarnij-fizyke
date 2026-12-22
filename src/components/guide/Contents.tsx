"use client";

import { useEffect, useState } from "react";

type Props = { sections: { id: string; title: string }[] };

// Table of contents next to a long text; the section you are reading is lit
export default function Contents({ sections }: Props) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const headings = sections.map(({ id }) => document.getElementById(id)).filter((heading) => heading !== null);
    // The observer wakes us up when a heading crosses the line 30% from the
    // top. You are reading the last section whose heading is above that line.
    const observer = new IntersectionObserver(
      () => {
        const line = window.innerHeight * 0.3 + 1;
        setCurrent(headings.findLast((heading) => heading.getBoundingClientRect().top < line)?.id ?? null);
      },
      { rootMargin: "0px 0px -70% 0px" },
    );
    headings.forEach((heading) => observer.observe(heading));
    return () => observer.disconnect();
  }, [sections]);

  return (
    <ul>
      {sections.map((section) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            aria-current={current === section.id ? "true" : undefined}
            className="group flex items-baseline gap-3 py-2 text-[15px] leading-snug text-muted transition-colors hover:text-foreground aria-current:text-foreground"
          >
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 -translate-y-0.5 rounded-full bg-line-strong transition-all duration-500 group-aria-current:bg-accent group-aria-current:shadow-[0_0_10px_var(--color-accent)]"
            />
            {section.title}
          </a>
        </li>
      ))}
    </ul>
  );
}
