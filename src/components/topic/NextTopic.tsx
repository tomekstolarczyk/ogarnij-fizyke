import Link from "next/link";
import Artefact from "@/components/artefacts/Artefact";
import type { Topic } from "@/data/topics";
import { courseNeighbours, moduleNumber, topicHref } from "@/lib/course";

// The way on: the next topic's object and name, across the whole width
export default function NextTopic({ topic }: { topic: Topic }) {
  const { previous, next } = courseNeighbours(topic);
  const target = next ?? null;
  return (
    <nav aria-label="Następny dział" className="border-t border-line">
      {target ? (
        <Link href={topicHref(target)} className="group container-page grid items-center py-10 sm:grid-cols-[1fr_minmax(0,24rem)] sm:py-4">
          <div className="relative z-10">
            <p className="text-[15px] text-faint tabular-nums">Następny dział, {moduleNumber(target)}</p>
            <p className="headline mt-3 text-[clamp(2.6rem,8vw,6.5rem)] transition-colors group-hover:text-accent">{target.name}</p>
          </div>
          <Artefact name={target.slug} sizes="(min-width: 640px) 384px, 80vw" motion="hover" className="-my-6 max-sm:mx-auto max-sm:w-4/5" />
        </Link>
      ) : (
        <Link href="/zadania" className="group container-page block py-24">
          <p className="text-[15px] text-faint">To był ostatni dział</p>
          <p className="headline mt-3 text-[clamp(2.6rem,8vw,6.5rem)] transition-colors group-hover:text-accent">
            Teraz <span className="accent-serif">arkusze.</span>
          </p>
        </Link>
      )}
      {previous && (
        <p className="container-page border-t border-line py-4 text-[15px]">
          <Link href={topicHref(previous)} className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-foreground">
            Poprzedni dział: {previous.name}
          </Link>
        </p>
      )}
    </nav>
  );
}
