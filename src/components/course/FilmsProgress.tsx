"use client";

import { useDone } from "@/lib/useDone";

type Props = {
  ids: string[]; // films of the topic
  summary: string; // "12 filmów, 3 h 18 min", shown until something is watched
};

// Line under a topic's name. Once you've watched something it counts your
// films instead, with a green line growing along the bottom of the tile.
export default function FilmsProgress({ ids, summary }: Props) {
  const { done } = useDone();
  const watched = ids.filter((id) => done.has(id)).length;
  return (
    <>
      <span className="mt-2 block text-sm text-muted sm:text-[15px]">
        {watched > 0 ? `${watched} z ${ids.length} obejrzane` : summary}
      </span>
      <span
        aria-hidden="true"
        style={{ width: ids.length > 0 ? `${(watched / ids.length) * 100}%` : 0 }}
        className="absolute bottom-0 left-0 h-0.5 bg-accent transition-[width] duration-700"
      />
    </>
  );
}
