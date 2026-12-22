import Link from "next/link";
import Artefact from "@/components/artefacts/Artefact";
import FilmsProgress from "@/components/course/FilmsProgress";
import Light from "@/components/ui/Light";
import type { Topic } from "@/data/topics";
import { filmsSummary, isRecorded, lessonsOf, moduleNumber, shortName, topicHref } from "@/lib/course";

// One topic in the gallery of the course: its object, name and films
export default function TopicTile({ topic, isFirst }: { topic: Topic; isFirst?: boolean }) {
  return (
    <Link href={topicHref(topic)} className="group relative flex h-full flex-col px-3 pt-4 pb-5 sm:px-6 sm:pt-6 sm:pb-7">
      <span className="flex items-center justify-between text-sm text-faint tabular-nums">
        {moduleNumber(topic)}
        <Light isOn={isRecorded(topic)} />
      </span>
      <span className="mx-auto block w-full max-w-[25rem] transition-transform duration-700 group-hover:scale-[1.06]">
        <Artefact name={topic.slug} sizes="(min-width: 1024px) 400px, (min-width: 640px) 45vw, 48vw" motion="hover" isFirst={isFirst} />
      </span>
      <span className="mt-auto pt-3">
        <span className="headline block text-[clamp(1.3rem,2.7vw,2.5rem)] leading-[1] transition-colors duration-500 group-hover:text-accent">
          {shortName(topic)}
        </span>
        <FilmsProgress ids={lessonsOf(topic).map((video) => video.youtubeId)} summary={filmsSummary(topic)} />
      </span>
    </Link>
  );
}
