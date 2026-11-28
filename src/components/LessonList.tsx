import YouTubeThumbnail from "@/components/YouTubeThumbnail";
import type { Video } from "@/data/topics";
import { pluralize } from "@/lib/polish";
import { videoKinds } from "@/lib/youtube";

type Props = {
  lessons: Video[]; // theory and exercise videos, in course order
  full: Video[]; // "the whole topic in one video", shown separately on top
  currentId: string | null; // the video in the player right now (if films are open)
  onSelect: (video: Video) => void;
  className?: string;
};

// "Spis lekcji" of one topic: every lesson to click through, like a YouTube
// playlist, with thumbnails
export default function LessonList({ lessons, full, currentId, onSelect, className = "" }: Props) {
  // One row of the list; the playing one gets "▶ teraz" instead of its number
  const row = (video: Video, label: string) => {
    const isCurrent = video.youtubeId === currentId;
    const kind = videoKinds[video.kind];
    return (
      <li key={video.youtubeId}>
        <button
          type="button"
          onClick={() => onSelect(video)}
          aria-current={isCurrent ? "true" : undefined}
          className={`flex w-full items-center gap-3 rounded-xl p-1.5 pr-2 text-left transition ${
            isCurrent ? "bg-brand/12 ring-2 ring-brand" : "hover:bg-background"
          }`}
        >
          <span className="relative aspect-video w-23 shrink-0 overflow-hidden rounded-lg ring-1 ring-ink/10">
            <YouTubeThumbnail youtubeId={video.youtubeId} quality="mq" sizes="92px" />
            <span
              className={`absolute bottom-1 left-1 rounded-[4px] px-1 text-[10px] leading-4 font-bold ${
                isCurrent ? "bg-brand text-ink" : "bg-ink/80 text-white"
              }`}
            >
              {isCurrent ? "▶ teraz" : label}
            </span>
          </span>
          <span className="min-w-0">
            <span className={`block text-[10px] font-bold tracking-wider uppercase ${kind.className}`}>
              {kind.label}
            </span>
            {/* line-clamp-2: long YouTube titles stop after two lines with "..." */}
            <span
              className={`line-clamp-2 text-[13px] leading-snug ${
                isCurrent ? "font-semibold" : "font-medium text-foreground/85"
              }`}
            >
              {video.title}
            </span>
          </span>
        </button>
      </li>
    );
  };

  return (
    <nav
      aria-label="Spis lekcji działu"
      className={`flex flex-col rounded-[22px] border border-ink/10 bg-surface lift ${className}`}
    >
      <div className="flex items-baseline justify-between border-b border-border px-4 py-3.5">
        <h2 className="font-display text-lg font-bold tracking-tight">Spis lekcji</h2>
        <span className="text-xs font-medium text-muted">
          {pluralize(lessons.length, "lekcja", "lekcje", "lekcji")}
        </span>
      </div>

      {lessons.length === 0 && full.length === 0 ? (
        <p className="px-4 py-5 text-sm text-muted">Nagrywam. Lekcje pojawią się tutaj.</p>
      ) : (
        // min-h-0 + overflow: on desktop the list scrolls inside the sticky sidebar
        <div className="min-h-0 overflow-y-auto overscroll-contain p-2">
          {full.length > 0 && (
            <>
              <p className="px-2 pt-1 pb-1 font-hand text-[22px] leading-none font-bold text-pen-red">
                masz mało czasu?
              </p>
              <ul className="mb-2 border-b border-dashed border-ink/15 pb-2">
                {full.map((video) => row(video, "★"))}
              </ul>
            </>
          )}
          <ol className="space-y-0.5">
            {lessons.map((video, index) => row(video, String(index + 1).padStart(2, "0")))}
          </ol>
        </div>
      )}
    </nav>
  );
}
