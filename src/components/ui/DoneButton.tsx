"use client";

import Light from "@/components/ui/Light";
import { useDone } from "@/lib/useDone";

type Props = {
  id: string; // see useDone.ts
  label: string; // what a screen reader says: "Arkusz maj 2025"
  doneText: string; // "Zrobiony"
};

// Ticks something off. Remembered in this browser only.
export default function DoneButton({ id, label, doneText }: Props) {
  const { done, toggle } = useDone();
  const isDone = done.has(id);
  return (
    <button
      type="button"
      aria-pressed={isDone}
      onClick={() => toggle(id)}
      className={`flex min-h-11 items-center gap-2.5 rounded-full text-[15px] font-medium transition-colors hover:text-foreground ${isDone ? "text-foreground" : "text-faint"}`}
    >
      <Light isOn={isDone} />
      <span aria-hidden="true">{isDone ? doneText : "Odhacz"}</span>
      <span className="sr-only">
        {label}: {isDone ? doneText : "odhacz"}
      </span>
    </button>
  );
}
