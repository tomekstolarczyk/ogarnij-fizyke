import Link from "next/link";
import Artefact from "@/components/artefacts/Artefact";
import Emphasized from "@/components/ui/Emphasized";
import { groups, topics, type Topic } from "@/data/topics";
import { getTopic, moduleNumber, topicHref } from "@/lib/course";

// First screen of a topic: its name in huge letters and its 3D object
export default function TopicHero({ topic }: { topic: Topic }) {
  // One long word ("Termodynamika") sets how big the letters can be
  const longestWord = Math.max(...topic.name.split(" ").map((word) => word.length));
  const size =
    longestWord > 13
      ? "text-[clamp(2.3rem,min(10.2vw,7.4rem),7.4rem)]"
      : longestWord > 10
        ? "text-[clamp(2.7rem,min(11.6vw,8.4rem),8.4rem)]"
        : "text-[clamp(3.2rem,min(14vw,9.5rem),9.5rem)]";

  return (
    <header className="container-page relative grid items-center pt-24 pb-8 lg:min-h-[min(100svh,56rem)] lg:grid-cols-[1.1fr_1fr] lg:pt-18">
      {/* On wide screens the object slides under the name, so the letters can stay huge */}
      <div className="relative -mx-4 -mb-10 sm:mx-auto sm:-mb-16 sm:w-4/5 lg:order-2 lg:m-0 lg:-ml-24 lg:w-auto">
        <Artefact name={topic.slug} sizes="(min-width: 1024px) 52vw, 100vw" isFirst />
      </div>

      <div className="relative z-10 lg:order-1">
        <p className="animate-rise text-[15px] text-muted tabular-nums">
          {moduleNumber(topic)} z {topics.length}
          <span className="mx-2.5 text-faint">/</span>
          {groups[topic.group]}
        </p>
        <h1 className={`headline mt-4 animate-rise [animation-delay:80ms] ${size}`}>{topic.name}</h1>
        <p className="accent-serif mt-5 animate-rise text-[clamp(1.45rem,3vw,2.2rem)] leading-[1.15] text-balance [animation-delay:160ms]">
          {topic.tagline}
        </p>
        <p className="mt-6 max-w-[34rem] animate-rise text-lg leading-relaxed text-pretty text-muted [animation-delay:240ms]">
          <Emphasized text={topic.description} />
        </p>

        <p className="mt-7 flex animate-rise flex-wrap items-center gap-x-5 gap-y-1 text-[15px] text-faint [animation-delay:320ms]">
          {topic.requires.length === 0 ? (
            "Pierwszy dział. Nic nie musisz umieć wcześniej."
          ) : (
            <>
              Najpierw ogarnij:
              {topic.requires.map(getTopic).map((required) => (
                <Link
                  key={required.slug}
                  href={topicHref(required)}
                  className="flex min-h-11 items-center font-medium text-foreground underline decoration-line-strong decoration-2 underline-offset-6 transition-colors hover:decoration-accent"
                >
                  {required.name}
                </Link>
              ))}
            </>
          )}
        </p>
      </div>
    </header>
  );
}
