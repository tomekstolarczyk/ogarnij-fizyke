"use client";

import { useEffect, useRef, useState } from "react";

type Props = { name: string; trigger: "auto" | "hover" };

// Four seconds of the object in motion, over its still picture. The film is
// downloaded only when it is really needed, plays only on screen, and never
// for visitors who asked their system for less motion.
export default function ArtefactLoop({ name, trigger }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // play() is refused e.g. in iPhone's low power mode; then the picture stays
    const play = () => void video.play().catch(() => {});

    if (trigger === "hover") {
      const area = video.closest(".group") ?? video;
      const stop = () => {
        video.pause();
        setIsPlaying(false);
      };
      area.addEventListener("pointerenter", play);
      area.addEventListener("pointerleave", stop);
      return () => {
        area.removeEventListener("pointerenter", play);
        area.removeEventListener("pointerleave", stop);
      };
    }

    const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : video.pause()), {
      threshold: 0.25,
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [trigger]);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      onPlaying={() => setIsPlaying(true)}
      // A film can't be transparent, so its edges fade out into the page
      className={`pointer-events-none absolute inset-0 size-full mask-[radial-gradient(closest-side,black_88%,transparent)] transition-opacity duration-500 ${
        isPlaying ? "opacity-100" : "opacity-0"
      }`}
    >
      <source src={`/artefacts/${name}.av1.mp4`} type='video/mp4; codecs="av01.0.05M.08"' />
      <source src={`/artefacts/${name}.mp4`} type="video/mp4" />
    </video>
  );
}
