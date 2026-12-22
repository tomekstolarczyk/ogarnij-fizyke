"use client";

import { useEffect, useRef, useState } from "react";

export type Section = { id: string; label: string; isReady: boolean };

// Bar with the sections of a topic that sticks under the header. The dot shows
// where you are now.
export default function SectionNav({ sections }: { sections: Section[] }) {
  const [current, setCurrent] = useState<string | null>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    // A section is "current" while it crosses a thin strip 30% from the top
    const observer = new IntersectionObserver(
      (entries) => {
        const entered = entries.find((entry) => entry.isIntersecting);
        if (entered) setCurrent(entered.target.id);
      },
      { rootMargin: "-30% 0px -69% 0px" },
    );
    for (const { id } of sections) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [sections]);

  // On a phone the bar is wider than the screen: keep the current link visible
  useEffect(() => {
    const link = list.current?.querySelector<HTMLElement>("[aria-current]");
    if (link) list.current?.scrollTo({ left: link.offsetLeft - 24, behavior: "smooth" });
  }, [current]);

  return (
    <nav aria-label="Sekcje działu" className="sticky top-16 z-40 border-y border-line bg-background/92 backdrop-blur-md lg:top-18">
      <ul ref={list} className="container-page relative flex gap-1 overflow-x-auto [scrollbar-width:none]">
        {sections.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              aria-current={current === section.id ? "true" : undefined}
              className="flex min-h-13 items-center gap-2.5 pr-5 text-[15px] font-medium whitespace-nowrap text-muted transition-colors hover:text-foreground aria-current:text-foreground"
            >
              <span
                aria-hidden="true"
                className={`size-1.5 rounded-full transition-colors ${current === section.id ? "bg-accent" : "bg-line-strong"}`}
              />
              {section.label}
              {!section.isReady && <span className="font-normal text-faint">w drodze</span>}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
