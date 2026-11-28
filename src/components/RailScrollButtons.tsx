"use client";

type Props = {
  targetId: string; // id of the horizontally scrolling row
};

// ← → buttons for a row that scrolls sideways. Phones swipe it with a finger;
// a mouse has no sideways swipe, hence the buttons (hidden on phones).
export default function RailScrollButtons({ targetId }: Props) {
  const scroll = (direction: -1 | 1) => {
    const rail = document.getElementById(targetId);
    if (!rail) return;
    // Jump by most of the visible width; no smooth glide for people who
    // asked their system to reduce motion
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollBy({ left: direction * rail.clientWidth * 0.8, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const button =
    "hidden size-11 place-items-center rounded-full border-2 border-ink bg-surface text-lg font-bold transition hover:bg-ink hover:text-background sm:grid";

  return (
    <>
      <button type="button" onClick={() => scroll(-1)} aria-label="Przewiń w lewo" className={button}>
        ←
      </button>
      <button type="button" onClick={() => scroll(1)} aria-label="Przewiń w prawo" className={button}>
        →
      </button>
    </>
  );
}
