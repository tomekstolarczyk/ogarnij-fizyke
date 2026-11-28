import Image from "next/image";
import type { Topic } from "@/data/topics";

// "Notatki i wzory" panel: handwritten note pages to look through, plus the PDF.
// Before the scans are in: a page of lined paper saying they're coming.
export default function TopicNotes({ topic }: { topic: Topic }) {
  if (topic.notes.length === 0) {
    return (
      <div className="grid place-items-center overflow-hidden rounded-3xl border-2 border-dashed border-ink/15 bg-surface/70 px-6 py-16">
        {/* Lines every 32px, handwriting on the same 32px rhythm */}
        <div className="relative w-full max-w-sm rotate-[-1.5deg] rounded-sm bg-paper bg-[repeating-linear-gradient(transparent_0_31px,rgb(51_84_209/0.16)_31px_32px)] bg-position-[0_14px] px-6 pt-7 pb-5 shadow-[0_18px_36px_-18px_rgb(0_0_0/0.45)] ring-1 ring-ink/5">
          <span
            aria-hidden="true"
            className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-2 bg-marker-yellow/75"
          />
          <p className="font-hand text-[30px] leading-8 font-bold text-pen-blue">Notatki do tego działu</p>
          <p className="font-hand text-[25px] leading-8 text-pen-blue">właśnie je skanuję...</p>
          <p className="font-hand text-[25px] leading-8 text-pen-red">będą tu + PDF do pobrania!</p>
        </div>
        <span className="mt-8 rounded-full bg-ink px-3 py-1 text-xs font-bold text-background">wkrótce</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10">
      {topic.notes.map((note) => (
        <div key={note.title}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-xl font-bold tracking-tight">{note.title}</h3>
            {note.pdf && (
              <a
                href={note.pdf}
                download
                className="inline-flex min-h-10 items-center gap-2 rounded-full border-2 border-ink bg-marker-yellow px-4 text-sm font-bold sticker transition hover:-translate-y-0.5"
              >
                Pobierz PDF <span aria-hidden="true">↓</span>
              </a>
            )}
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-4">
            {note.images.map((src, index) => (
              // Click a page to open it full size in a new tab
              <a
                key={src}
                href={src}
                target="_blank"
                rel="noopener noreferrer"
                className="overflow-hidden rounded-xl border border-ink/10 bg-paper lift transition hover:-translate-y-1"
              >
                {/* width/height only tell the browser the shape (A4 scan)
                    to reserve space before loading; h-auto keeps the real one */}
                <Image
                  src={src}
                  alt={`${note.title}, strona ${index + 1}`}
                  width={1240}
                  height={1754}
                  className="h-auto w-full"
                />
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
