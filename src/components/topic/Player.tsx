import type { Video } from "@/data/topics";

// Settings of the YouTube player, sent in its URL (?hl=pl&rel=0...)
// No autoplay on purpose: YouTube doesn't count autoplayed embeds as views
// ("Embedded videos that are autoplayed don't increment video views",
// support.google.com/youtube/answer/171780). The viewer clicks play inside
// YouTube's own player, so every watch counts as a view and can show ads.
const settings = {
  hl: "pl", // Polish player: Polish buttons and the original Polish title,
  //           not YouTube's auto-translation for English-language browsers
  rel: "0", // suggested videos at the end come only from this channel
  iv_load_policy: "3", // no info cards popping up over the video
  playsinline: "1", // iPhone: play inside the page, not forced full screen
};

// The regular youtube.com player (not youtube-nocookie.com: logged-in viewers
// get personalised ads, which pay the channel more). `start` = second to begin at.
export default function Player({ video, start = 0 }: { video: Video; start?: number }) {
  const params = new URLSearchParams({ ...settings, ...(start ? { start: String(start) } : {}) });
  return (
    <div className="relative aspect-video overflow-hidden rounded-[20px] bg-surface">
      <iframe
        // key: a new film or chapter gets a fresh player. Changing only src would
        // add an entry to the browser history and break the back button.
        key={`${video.youtubeId}-${start}`}
        src={`https://www.youtube.com/embed/${video.youtubeId}?${params}`}
        title={video.title}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        className="absolute inset-0 size-full"
      />
    </div>
  );
}
