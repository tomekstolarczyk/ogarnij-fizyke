"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Light from "@/components/ui/Light";

export type IndexItem = {
  slug: string;
  number: string;
  name: string;
  tagline: string;
  isRecorded: boolean;
  meta: string; // "12 filmów, 3 h 18 min" or "w drodze"
  object: ReactNode; // the big 3D object for the stage
  thumbnail: ReactNode; // the small one next to the name on phones
};

// All topics as one long list of big names. On wide screens the 3D object of
// the topic in the middle of the screen (or under the mouse) stands next to it.
export default function CourseIndex({ items }: { items: IndexItem[] }) {
  const [scrolled, setScrolled] = useState(0); // the row in the middle of the screen
  const [hovered, setHovered] = useState<number | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const current = hovered ?? scrolled;

  useEffect(() => {
    const rows = [...(list.current?.children ?? [])];
    // A row is "scrolled to" when it crosses a thin strip in the middle of the screen
    const observer = new IntersectionObserver(
      (entries) => {
        const entered = entries.find((entry) => entry.isIntersecting);
        if (entered) setScrolled(rows.indexOf(entered.target));
      },
      { rootMargin: "-50% 0px -49% 0px" },
    );
    rows.forEach((row) => observer.observe(row));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="grid gap-x-10 lg:grid-cols-[1.15fr_1fr]">
      <ol ref={list} onPointerLeave={() => setHovered(null)}>
        {items.map((item, index) => (
          <li key={item.slug} className="border-t border-line last:border-b">
            <Link
              href={`/dzialy/${item.slug}`}
              onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(index)}
              onFocus={() => setHovered(index)}
              onBlur={() => setHovered(null)}
              className={`group flex items-center gap-4 py-3 transition-opacity lg:gap-6 lg:py-4 ${current === index ? "" : "lg:opacity-35"}`}
            >
              <span className="w-7 shrink-0 text-sm text-faint tabular-nums">{item.number}</span>
              <span className="min-w-0 flex-1">
                <span className="headline block text-[clamp(1.6rem,3.7vw,3.4rem)] leading-[1.02] text-pretty transition-transform duration-500 lg:group-hover:translate-x-2">
                  {item.name}
                </span>
                <span className="mt-1.5 flex items-center gap-2 text-sm text-faint lg:hidden">
                  <Light isOn={item.isRecorded} className="size-2" />
                  {item.meta}
                </span>
              </span>
              <Light isOn={item.isRecorded} className="size-2.5 max-lg:hidden" />
              <span className="-my-3 size-20 shrink-0 lg:hidden">{item.thumbnail}</span>
            </Link>
          </li>
        ))}
      </ol>

      <div className="hidden lg:block" aria-hidden="true">
        <div className="sticky top-0 flex h-svh flex-col items-center justify-center pt-10">
          {/* key: a new object is a new element, so the entrance plays again */}
          <div key={items[current].slug} className="w-full animate-appear">
            <div className="mx-auto w-[min(100%,62vh)]">{items[current].object}</div>
            <p className="accent-serif mx-auto mt-2 max-w-[24ch] text-center text-[clamp(1.35rem,2vw,1.8rem)] leading-tight text-balance">
              {items[current].tagline}
            </p>
            <p className="mt-3 text-center text-[15px] text-muted">{items[current].meta}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
