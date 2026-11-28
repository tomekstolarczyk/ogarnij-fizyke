import Image from "next/image";
import { thumbnailUrl, type ThumbnailQuality } from "@/lib/youtube";

type Props = {
  youtubeId: string;
  sizes: string; // how wide it shows, so Next picks a small enough file
  quality?: ThumbnailQuality;
  preload?: boolean; // visible right away: load it first, not lazily
  className?: string;
};

// A video's thumbnail filling its parent box. The parent sets the size and
// must be `relative`: `fill` makes the image absolute with inset 0.
// object-cover crops the black bars of the "hq" thumbnails.
// alt="" on purpose: the video's title is always written next to it.
export default function YouTubeThumbnail({
  youtubeId,
  sizes,
  quality = "maxres",
  preload = false,
  className = "",
}: Props) {
  return (
    <Image
      src={thumbnailUrl(youtubeId, quality)}
      alt=""
      fill
      sizes={sizes}
      preload={preload}
      className={`object-cover ${className}`}
    />
  );
}
