import type { Video, VideoKind } from "@/data/topics";

// YouTube keeps every video's thumbnail at a fixed address, in a few sizes:
//   mqdefault     320×180
//   hqdefault     480×360 (16:9 picture with black bars, so crop it to 16:9)
//   maxresdefault 1280×720 (only for HD uploads; all of Tomek's are)
// next/image shrinks them further to the size actually shown.
export type ThumbnailQuality = "mq" | "hq" | "maxres";

export function thumbnailUrl(youtubeId: string, quality: ThumbnailQuality = "maxres") {
  return `https://i.ytimg.com/vi/${youtubeId}/${quality}default.jpg`;
}

// Small colored label of a video: theory in blue pen, exercises in red pen.
// Full class names, so Tailwind finds them when it scans the code.
export const videoKinds: Record<VideoKind, { label: string; short: string; className: string }> = {
  theory: { label: "teoria", short: "teoria", className: "text-pen-blue" },
  exercise: { label: "zadania", short: "zadania", className: "text-pen-red" },
  full: { label: "całość w jednym filmie", short: "całość", className: "text-accent" },
};

// "Kinematyka Teoria #1: Wprowadzenie - droga..." -> "Wprowadzenie - droga..."
// The label next to it already says "teoria", so the prefix only takes space.
// Titles that are nothing but the prefix ("Bryła Sztywna Zadania #1") stay whole.
export function shortTitle(video: Video): string {
  const short = video.title.replace(/^.*?\b(?:Teoria|Zadania)\s*#[\d.]+\s*[:\-–]?\s*/i, "");
  return short || video.title;
}
