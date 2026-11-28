import Link from "next/link";
import { topics } from "@/data/topics";
import { hasChapter } from "@/lib/book";
import { fullVideoOf, lessonsOf, topicHref } from "@/lib/course";
import { pluralize } from "@/lib/polish";

// "12 lekcji, rozdział książki i cała kinematyka w jednym filmie, jeśli masz
// mało czasu", built from what the first topic really has
function whatsInside(): string {
  const topic = topics[0];
  const parts = [pluralize(lessonsOf(topic).length, "lekcja", "lekcje", "lekcji")];
  if (hasChapter(topic.slug)) parts.push("rozdział książki");
  let text = parts.join(", ");
  if (fullVideoOf(topic)) {
    text += ` i cała ${topic.name.toLowerCase()} w jednym filmie, jeśli masz mało czasu`;
  }
  return `${text}.`;
}

// Big green sticker at the end of the landing page: one clear next step
export default function FinalCta() {
  const first = topics[0];
  return (
    <section className="px-4 pb-20 sm:px-6 sm:pb-28">
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[36px] border-2 border-ink bg-brand px-6 py-16 text-center text-ink shadow-[6px_6px_0_var(--color-ink)] sm:py-20">
        {/* Squared paper in ink, faint, over the green */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(rgb(23_24_28/0.08)_1px,transparent_1px),linear-gradient(90deg,rgb(23_24_28/0.08)_1px,transparent_1px)] bg-size-[28px_28px] opacity-60"
        />
        <p className="font-hand text-[34px] leading-none font-bold">to co, zaczynamy?</p>
        <h2 className="mt-3 font-display text-[clamp(2.4rem,6.4vw,4.6rem)] leading-[0.95] font-extrabold tracking-[-0.045em]">
          Pierwszy dział:{" "}
          <span className="font-serif font-semibold tracking-[-0.02em] italic">{first.name}.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-lg text-ink/75">{whatsInside()}</p>
        <Link
          href={topicHref(first)}
          className="group mt-9 inline-flex min-h-14 items-center gap-2.5 rounded-full bg-ink px-8 text-[17px] font-bold text-background transition hover:-translate-y-0.5"
        >
          Zacznij kurs{" "}
          <span aria-hidden="true" className="transition group-hover:translate-x-1">
            →
          </span>
        </Link>
      </div>
    </section>
  );
}
