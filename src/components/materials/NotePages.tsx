"use client";

import Image from "next/image";
import { useRef } from "react";
import { buttonClass } from "@/components/ui/Button";
import type { Notes } from "@/lib/materials";

// Handwritten notes: the scanned pages side by side. A click opens a reader
// over the whole screen, with the pages one under another like in a PDF.
export default function NotePages({ notes, title }: { notes: Notes; title: string }) {
  const reader = useRef<HTMLDialogElement>(null);
  const { pages, pdf } = notes;

  function openAt(index: number) {
    reader.current?.showModal();
    // The dialog has just appeared, so its pages can be scrolled to right away
    reader.current?.querySelectorAll("img")[index]?.scrollIntoView({ block: "start" });
  }

  return (
    <div>
      <ol className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {pages.map((src, index) => (
          <li key={src}>
            <button
              type="button"
              onClick={() => openAt(index)}
              className="group block w-full overflow-hidden rounded-lg bg-foreground transition-transform duration-500 hover:-translate-y-1.5"
            >
              {/* width and height only reserve space for an A4 page before the
                  picture loads; h-auto keeps the real shape of the scan */}
              <Image
                src={src}
                alt={`${title}, strona ${index + 1}`}
                width={1240}
                height={1754}
                sizes="(min-width: 1024px) 300px, 48vw"
                className="h-auto w-full"
              />
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-8 flex flex-wrap gap-3">
        {pages.length > 0 && (
          <button type="button" onClick={() => openAt(0)} className={buttonClass("primary", "lg")}>
            Czytaj
          </button>
        )}
        {pdf && (
          <a href={pdf} download className={buttonClass("secondary", "lg")}>
            Pobierz PDF
          </a>
        )}
      </div>

      <dialog
        ref={reader}
        aria-label={title}
        // The dialog itself is only the dark area around the pages
        onClick={(event) => event.target === event.currentTarget && reader.current?.close()}
        className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-background text-foreground transition-[opacity,display] transition-discrete duration-300 not-open:opacity-0 starting:open:opacity-0"
      >
        <div className="sticky top-0 z-10 bg-background/92 backdrop-blur-md">
          <div className="container-page flex h-16 items-center justify-between gap-4">
            <p className="truncate font-semibold">{title}</p>
            <button type="button" onClick={() => reader.current?.close()} className={buttonClass("secondary")}>
              Zamknij
            </button>
          </div>
        </div>
        <div className="mx-auto flex max-w-4xl flex-col gap-4 pb-16 sm:px-6">
          {pages.map((src, index) => (
            <Image
              key={src}
              src={src}
              alt={`${title}, strona ${index + 1}`}
              width={1240}
              height={1754}
              sizes="(min-width: 900px) 850px, 100vw"
              className="h-auto w-full scroll-mt-20 bg-foreground sm:rounded-lg"
            />
          ))}
        </div>
      </dialog>
    </div>
  );
}
