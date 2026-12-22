"use client";

import { useSyncExternalStore } from "react";
import { matura } from "@/data/matura";
import { pluralForm } from "@/lib/polish";

const DAY = 24 * 60 * 60 * 1000;

// Whole days left until the exam starts, rounded up: the day before it's 1
function daysLeft(): number {
  return Math.max(0, Math.ceil((Date.parse(matura.start) - Date.now()) / DAY));
}
// The number changes once a day, so there is nothing to listen to
const subscribe = () => () => {};

// The page is built once, so a number counted on the server would freeze on
// the day of the build. Every visitor's browser counts from its own today;
// until then `null` keeps the place empty.
function useDaysLeft(): number | null {
  return useSyncExternalStore(subscribe, daysLeft, () => null);
}

// "148 dni" in huge letters
export function DaysLeft({ className = "" }: { className?: string }) {
  const days = useDaysLeft();
  return (
    <span className={`tabular-nums transition-opacity duration-700 ${days === null ? "opacity-0" : ""} ${className}`}>
      {days ?? 100} {pluralForm(days ?? 100, "dzień", "dni", "dni")}
    </span>
  );
}

// One dot for every day left, in weeks from top to bottom. The first one,
// today, is the green light; it moves on by itself every day.
export function DayDots() {
  const days = useDaysLeft() ?? 0;
  return (
    <div aria-hidden="true" className="grid min-h-40 grid-flow-col grid-rows-7 content-start justify-start gap-[clamp(0.38rem,1vw,1.1rem)]">
      {Array.from({ length: Math.min(days, 366) }, (_, day) => (
        <span
          key={day}
          className={`size-[clamp(0.45rem,1.15vw,1.25rem)] rounded-full ${
            day === 0
              ? "animate-pulse bg-accent shadow-[0_0_18px_var(--color-accent)] motion-reduce:animate-none"
              : day === days - 1
                ? "bg-foreground"
                : "bg-foreground/20"
          }`}
        />
      ))}
    </div>
  );
}
