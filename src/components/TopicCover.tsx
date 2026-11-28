import YouTubeThumbnail from "@/components/YouTubeThumbnail";
import { groups, type Topic } from "@/data/topics";
import { coverVideo } from "@/lib/course";

type Props = {
  topic: Topic;
  sizes: string; // passed on to the thumbnail
  imageClassName?: string; // e.g. a zoom on hover
};

// The picture of a topic, filling its (relative) parent: the thumbnail of
// its main video, or, before the first video, its emoji on the group's
// color with a "nagrywam" note
export default function TopicCover({ topic, sizes, imageClassName = "" }: Props) {
  const video = coverVideo(topic);

  if (!video) {
    return (
      // "55" at the end of the hex color = about 33% opacity
      <span
        className="absolute inset-0 grid place-items-center"
        style={{ backgroundColor: `${groups[topic.group].color}55` }}
      >
        <span aria-hidden="true" className="text-6xl">
          {topic.emoji}
        </span>
        <span className="absolute top-3 right-3 rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold text-background">
          nagrywam
        </span>
      </span>
    );
  }

  return <YouTubeThumbnail youtubeId={video.youtubeId} sizes={sizes} className={imageClassName} />;
}
