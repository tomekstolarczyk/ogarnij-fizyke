import Link from "next/link";
import Emphasized from "@/components/Emphasized";
import TopicCover from "@/components/TopicCover";
import type { Topic } from "@/data/topics";
import { courseNeighbours, moduleNumber, topicHref, topicSummary } from "@/lib/course";

// Bottom of a topic page: a big card with the next topic, and a small link back
export default function CourseNav({ topic }: { topic: Topic }) {
  const { previous, next } = courseNeighbours(topic);

  return (
    <nav aria-label="Nawigacja kursu">
      {next ? (
        <>
          <p className="-rotate-2 font-hand text-[32px] leading-none font-bold text-pen-blue">
            ogarnięte? lecimy dalej ↓
          </p>
          <Link
            href={topicHref(next)}
            className="group mt-5 grid overflow-hidden rounded-[28px] border-2 border-ink bg-surface sticker transition hover:-translate-y-1 sm:grid-cols-[20rem_1fr]"
          >
            {/* The grid stretches this box to the card's height on desktop */}
            <div className="relative aspect-video sm:aspect-auto sm:min-h-44">
              <TopicCover topic={next} sizes="(min-width: 640px) 320px, 100vw" />
            </div>
            <div className="flex flex-col justify-center gap-1.5 p-6 sm:p-8">
              <p className="text-xs font-bold tracking-wider text-muted uppercase">
                Następny dział · {moduleNumber(next)}
              </p>
              <p className="font-display text-[2.2rem] leading-none font-extrabold tracking-tight group-hover:text-accent">
                {next.name} <span aria-hidden="true">{next.emoji}</span>
              </p>
              <p className="text-muted">
                <Emphasized text={next.description} />
              </p>
              <p className="text-sm font-semibold">{topicSummary(next)}</p>
            </div>
          </Link>
        </>
      ) : (
        // The last topic of the course
        <Link
          href="/dzialy"
          className="flex flex-col gap-1 rounded-[28px] border-2 border-ink bg-brand px-6 py-7 sticker transition hover:-translate-y-1 sm:px-8"
        >
          <span className="font-hand text-[30px] leading-none font-bold">to już ostatni dział!</span>
          <span className="font-display text-2xl font-extrabold tracking-tight">
            Wróć do spisu treści <span aria-hidden="true">→</span>
          </span>
        </Link>
      )}

      {previous && (
        <Link
          href={topicHref(previous)}
          className="mt-6 inline-flex text-sm font-semibold text-muted transition-colors hover:text-foreground"
        >
          ← poprzedni dział: {previous.name}
        </Link>
      )}
    </nav>
  );
}
