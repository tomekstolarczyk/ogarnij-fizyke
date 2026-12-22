import type { CSSProperties } from "react";

// *word* in serif italic, one string per line of thought
const text =
  "Na YouTubie jest już wszystko, *tylko weź to ułóż.* Tutaj jest ułożone. Lecisz dział po dziale, od kinematyki do fizyki jądrowej. Najpierw film, potem notatki, potem zadania. Nic nie planujesz, *po prostu ogarniasz.*";

// The words light up while they travel through the middle of the screen
const START = 22; // % of the way through the screen
const END = 58;

export default function Statement() {
  const words = splitWords(text);
  return (
    <section className="container-page py-28 sm:py-44">
      <p
        data-lit-text
        className="headline max-w-[18em] text-[clamp(2rem,5.2vw,4.6rem)] leading-[1.04] tracking-[-0.035em] text-pretty"
      >
        {words.map(({ word, isAccent }, index) => {
          const from = START + ((END - START) * index) / words.length;
          return (
            <span
              key={index}
              data-word
              className={isAccent ? "accent-serif" : ""}
              style={{ "--from": `${from}%`, "--to": `${from + 5}%` } as CSSProperties}
            >
              {word}{" "}
            </span>
          );
        })}
      </p>
    </section>
  );
}

// "to *jest ok*" -> to, jest (accent), ok (accent)
function splitWords(source: string): { word: string; isAccent: boolean }[] {
  return source
    .split("*")
    .flatMap((piece, index) =>
      piece
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => ({ word, isAccent: index % 2 === 1 })),
    );
}
