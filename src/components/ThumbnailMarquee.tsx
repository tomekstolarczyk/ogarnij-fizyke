import YouTubeThumbnail from "@/components/YouTubeThumbnail";
import { topics } from "@/data/topics";

// Every video of the course, in course order, dealt into two rows
const videos = topics.flatMap((topic) => topic.videos);
const rows = [0, 1].map((row) => videos.filter((_, index) => index % 2 === row));

// Two endless, slightly tilted rows of thumbnails moving in opposite
// directions: everything on the channel, at a glance. Pure CSS animation
// (animate-marquee): each row holds its thumbnails twice and slides by half
// its width, so the loop has no visible jump. Stops on hover, and doesn't
// move at all for people who turned on "reduce motion".
// aria-hidden: just decoration, every video is listed on the topic pages.
export default function ThumbnailMarquee() {
  return (
    <section aria-hidden="true" className="relative overflow-hidden border-y border-ink/8 bg-surface/60 py-9">
      <div className="flex rotate-[-1.5deg] flex-col gap-4">
        {rows.map((row, rowIndex) => (
          <div
            key={rowIndex}
            className={`flex w-max gap-4 hover:[animation-play-state:paused] motion-safe:animate-marquee ${
              rowIndex === 1 ? "[animation-direction:reverse]" : ""
            }`}
          >
            {[...row, ...row].map((video, index) => (
              <div
                key={index}
                className="relative aspect-video w-52 shrink-0 overflow-hidden rounded-xl shadow-[0_10px_24px_-12px_rgb(0_0_0/0.55)] ring-1 ring-ink/10 sm:w-64"
              >
                <YouTubeThumbnail
                  youtubeId={video.youtubeId}
                  quality="hq"
                  sizes="(min-width: 640px) 256px, 208px"
                />
              </div>
            ))}
          </div>
        ))}
      </div>
      {/* Thumbnails fade into the page at both edges */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-linear-to-r from-background to-transparent sm:w-24" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-background to-transparent sm:w-24" />
    </section>
  );
}
