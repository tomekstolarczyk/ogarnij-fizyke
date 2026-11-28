import Link from "next/link";
import TopicCover from "@/components/TopicCover";
import { groups, type Topic } from "@/data/topics";
import { isRecorded, moduleNumber, topicHref, topicSummary } from "@/lib/course";

type Props = {
  topic: Topic;
  sizes: string; // how wide the cover shows, for the thumbnail
  badge?: string; // yellow sticker on the cover, e.g. "zacznij tutaj ✋"
  className?: string; // width, set by the shelf or the grid around it
};

// A topic as a card: cover with its number, group, name and what's inside.
// Used on the landing page shelf and in the table of contents (/dzialy).
export default function TopicCard({ topic, sizes, badge, className = "" }: Props) {
  const group = groups[topic.group];
  const recorded = isRecorded(topic);

  return (
    <Link href={topicHref(topic)} className={`group block ${className}`}>
      <div className="relative">
        <div
          className={`relative aspect-video overflow-hidden rounded-2xl ${
            recorded ? "ring-1 ring-ink/10 lift" : "border-2 border-dashed border-ink/20"
          }`}
        >
          <TopicCover
            topic={topic}
            sizes={sizes}
            imageClassName="transition duration-500 group-hover:scale-105"
          />
          <span className="absolute top-3 left-3 rounded-lg border-2 border-ink bg-surface px-2 py-0.5 font-display text-sm font-extrabold sticker">
            {moduleNumber(topic)}
          </span>
        </div>
        {badge && (
          <span className="absolute -right-2 -bottom-3 -rotate-4 rounded-full border-2 border-ink bg-marker-yellow px-3 py-0.5 text-[13px] font-bold sticker">
            {badge}
          </span>
        )}
      </div>

      <div className="mt-4 px-1">
        <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-muted uppercase">
          <span
            className="size-2.5 shrink-0 rounded-full border border-ink/60"
            style={{ backgroundColor: group.color }}
          />
          {group.name}
        </p>
        <h3
          className={`mt-1 line-clamp-2 font-display text-xl leading-tight font-bold tracking-tight ${
            recorded ? "group-hover:text-accent" : "text-muted"
          }`}
        >
          {topic.name}
        </h3>
        <p className="mt-1 text-sm text-muted">{topicSummary(topic)}</p>
      </div>
    </Link>
  );
}
