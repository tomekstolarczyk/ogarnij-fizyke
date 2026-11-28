import SubscribeButton from "@/components/SubscribeButton";
import type { Video } from "@/data/topics";
import { videoKinds } from "@/lib/youtube";

// Settings of the YouTube player, sent in its URL (?hl=pl&rel=0...)
// No autoplay on purpose: YouTube doesn't count autoplayed embeds as views
// ("Embedded videos that are autoplayed don't increment video views",
// support.google.com/youtube/answer/171780). The viewer clicks play inside
// YouTube's own player, so every watch counts as a view and can show ads.
const playerParams = new URLSearchParams({
  hl: "pl", // Polish player: Polish buttons and the original Polish title,
  //           not YouTube's auto-translation for English-language browsers
  rel: "0", // suggested videos at the end come only from this channel
  iv_load_policy: "3", // no info cards popping up over the video
  playsinline: "1", // iPhone: play inside the page, not forced full screen
}).toString();

// One YouTube video in a big rounded card, with its kind and title below: the
// regular youtube.com embedded player (not youtube-nocookie.com: logged-in
// viewers get personalized ads, which pay the channel more). It shows its own
// thumbnail and play button.
export default function VideoEmbed({ video }: { video: Video }) {
  const kind = videoKinds[video.kind];
  return (
    <figure>
      {/* bg-ink: no light flash while the player loads */}
      <div className="relative aspect-video overflow-hidden rounded-3xl bg-ink ring-1 ring-ink/10 lift">
        <iframe
          src={`https://www.youtube.com/embed/${video.youtubeId}?${playerParams}`}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      </div>
      {/* Title on the left, subscribe on the right, like under a YouTube
          video. basis-72 + wrap: on a narrow phone the button drops below */}
      <figcaption className="mt-5 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <span className="min-w-0 flex-1 basis-72">
          <span className={`block text-xs font-bold tracking-wider uppercase ${kind.className}`}>{kind.label}</span>
          <span className="mt-1 block text-xl leading-snug font-semibold text-balance">{video.title}</span>
        </span>
        <SubscribeButton />
      </figcaption>
    </figure>
  );
}
