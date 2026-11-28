"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { matura } from "@/data/matura";
import { pluralForm } from "@/lib/polish";

const DAY_MS = 24 * 60 * 60 * 1000;

// Whole days left until the exam starts, rounded up: the day before it's 1
function daysUntilMatura(): number {
  return Math.ceil((Date.parse(matura.start) - Date.now()) / DAY_MS);
}

// useSyncExternalStore wants to know how to get told about changes. The
// number changes once a day, so we don't listen for anything: an empty
// subscription that returns an empty "unsubscribe".
const subscribe = () => () => {};

// Before the browser has counted (the HTML from the server): three invisible
// digits hold the place, so the layout doesn't jump when the number appears
const placeholder = <span className="invisible">000</span>;

type Props =
  // "zostało 172 dni", for a line of text (the pill in the hero)
  | { variant: "inline" }
  // The huge number on the blackboard; children go under "dni do matury"
  | { variant: "big"; children?: ReactNode };

// Days left to the physics matura. A client component on purpose: the page is
// built once, at deploy time, so a number computed on the server would stay
// frozen on that day. Here every visitor's browser counts from their own today.
export default function MaturaCountdown(props: Props) {
  // useSyncExternalStore: reads a value from outside React (here: the clock).
  // Two ways to read it: in the browser (the real count) and on the server
  // (null, since the server doesn't know the visitor's today). React shows
  // the server value first, then swaps in the browser one, without errors.
  const days = useSyncExternalStore(subscribe, daysUntilMatura, () => null);
  const isOver = days !== null && days <= 0;
  const dayWord = days === 1 ? "dzień" : "dni";

  if (props.variant === "inline") {
    if (isOver) return <>trzymam kciuki! 🤞</>;
    // "został 1 dzień", "zostały 172 dni", "zostało 165 dni"
    const verb = days === null ? "zostało" : pluralForm(days, "został", "zostały", "zostało");
    return (
      <>
        {verb} <b className="font-bold tabular-nums">{days ?? placeholder}</b> {dayWord}
      </>
    );
  }

  return (
    <div className="flex flex-wrap items-end gap-x-10 gap-y-6">
      <div className="relative">
        {/* tabular-nums: all digits the same width, so nothing jumps */}
        <p className="font-display text-[clamp(7rem,24vw,14rem)] leading-[0.78] font-extrabold tracking-[-0.06em] tabular-nums">
          {isOver ? "0" : (days ?? placeholder)}
        </p>
        {/* Wavy yellow chalk line under the number */}
        <svg
          aria-hidden="true"
          viewBox="0 0 300 20"
          preserveAspectRatio="none"
          className="absolute -bottom-5 left-0 h-4 w-full text-marker-yellow"
        >
          <path
            d="M4 12 C70 4 140 18 210 9 S280 6 296 10"
            fill="none"
            stroke="currentColor"
            strokeWidth={5}
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="pb-2">
        <p className="font-serif text-[clamp(2rem,4.4vw,3.2rem)] leading-none font-semibold italic">
          {isOver ? "matura już była. Trzymam kciuki! 🤞" : `${dayWord} do matury`}
        </p>
        {props.children}
      </div>
    </div>
  );
}
