"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { menuItems } from "@/data/site";

// "menu" button and the speech-bubble panel that pops out below it: the
// navigation on phones (wide screens have the links in the header instead)
export default function SiteMenu() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // Escape closes the menu; the listener exists only while it's open
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    // relative: the bubble below is positioned against this box
    <div className="relative md:hidden">
      {/* Dimmed page behind the menu; clicking it closes the menu */}
      <div
        onClick={close}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-ink/30 transition-opacity duration-200 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* z-50: stays above the dimmed page, so it can also close the menu */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="site-menu"
        className="relative z-50 inline-flex min-h-10 items-center gap-2 rounded-full border-2 border-ink bg-surface px-3.5 text-sm font-bold"
      >
        {/* Hamburger icon: three lines, the universal "menu" sign */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
          aria-hidden="true"
          className="size-4.5"
        >
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        menu
      </button>

      {/* The bubble is always rendered and just shrinks and fades out when
          closed; origin-top-right makes it grow out of the button.
          inert: while closed, Tab and screen readers skip it. */}
      <nav
        id="site-menu"
        aria-label="Menu strony"
        inert={!open}
        className={`absolute top-full right-0 z-50 mt-3 w-[min(22rem,calc(100vw-2rem))] origin-top-right rounded-3xl border-2 border-ink bg-surface sticker transition duration-200 ease-out ${
          open ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"
        }`}
      >
        {/* Bubble tail: a rotated square peeking out above the top edge */}
        <span className="absolute top-[-7px] right-7 size-3 rotate-45 border-t-2 border-l-2 border-ink bg-surface" />

        {/* Scrolls on short screens; overscroll-contain: scrolling the list
            doesn't scroll the page behind */}
        <ul className="max-h-[calc(100dvh-6rem)] space-y-0.5 overflow-y-auto overscroll-contain p-2">
          {menuItems.map((item, index) => {
            const number = String(index + 1).padStart(2, "0"); // 1 -> "01"
            const content = (
              <>
                <span className="pt-0.5 font-display text-sm font-extrabold text-accent">{number}</span>
                <span>
                  <span className="block font-semibold">{item.label}</span>
                  <span className="block text-sm text-muted">{item.description}</span>
                </span>
              </>
            );

            if (!item.href) {
              return (
                <li key={item.label} className="flex gap-4 rounded-2xl px-3 py-2.5 opacity-50">
                  {content}
                  <span className="ml-auto self-start rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold">
                    wkrótce
                  </span>
                </li>
              );
            }

            return (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={close}
                  className="flex gap-4 rounded-2xl px-3 py-2.5 transition-colors hover:bg-background"
                >
                  {content}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
