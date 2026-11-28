import type { Metadata } from "next";
import CourseViewSwitch from "@/components/CourseViewSwitch";
import TopicCard from "@/components/TopicCard";
import { topics } from "@/data/topics";

export const metadata: Metadata = {
  title: "Cała fizyka · Ogarnij Fizykę",
  description:
    "Cały kurs fizyki do matury, dział po dziale: książka, filmy, odręczne notatki i zadania z arkuszy CKE.",
};

// Table of contents of the course: all topics in course order, as cards
export default function CoursePage() {
  return (
    // isolate: the squared paper (-z-10) stays inside this block
    <div className="relative isolate">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-136 bg-grid mask-[linear-gradient(black,transparent)]"
      />

      <div className="mx-auto w-full max-w-6xl px-4 pt-12 pb-20 sm:px-6 sm:pt-16">
        <p className="inline-flex rounded-full bg-ink px-3 py-1 text-xs font-bold tracking-wider text-background uppercase">
          Kurs · {topics.length} działów
        </p>
        <h1 className="mt-4 font-display text-[clamp(2.6rem,7vw,5rem)] leading-[0.95] font-extrabold tracking-[-0.045em]">
          Cała fizyka. <span className="font-serif font-semibold tracking-[-0.02em] italic">Po kolei.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
          Cały materiał do matury, dział po dziale. W każdym dziale: filmy z teorią i zadaniami,
          rozdział książki, odręczne notatki i lista zadań z arkuszy CKE. Idź po kolei, a niczego nie
          zgubisz.
        </p>
        <div className="mt-7">
          <CourseViewSwitch active="list" />
        </div>

        <ol className="mt-12 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic, index) => (
            <li key={topic.slug}>
              <TopicCard
                topic={topic}
                sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                badge={index === 0 ? "zacznij tutaj ✋" : undefined}
              />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
