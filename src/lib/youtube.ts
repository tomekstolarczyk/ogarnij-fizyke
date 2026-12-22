import type { VideoKind } from "@/data/topics";

// YouTube keeps every film's thumbnail at a fixed address, in a few sizes:
//   mqdefault     320×180
//   hqdefault     480×360 (16:9 picture with black bars, so crop it to 16:9)
//   maxresdefault 1280×720 (only for HD uploads; all of Tomek's are)
// next/image shrinks them further to the size actually shown.
export type ThumbnailQuality = "mq" | "hq" | "maxres";

export function thumbnailUrl(youtubeId: string, quality: ThumbnailQuality = "maxres") {
  return `https://i.ytimg.com/vi/${youtubeId}/${quality}default.jpg`;
}

export function watchUrl(youtubeId: string) {
  return `https://www.youtube.com/watch?v=${youtubeId}`;
}

export const videoKindNames: Record<VideoKind, string> = {
  theory: "teoria",
  exercise: "zadanie",
  full: "całość",
};
