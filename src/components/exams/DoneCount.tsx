"use client";

import { useDone } from "@/lib/useDone";

// "Zrobione: 3 z 31". The number changes the moment you tick a sheet off.
export default function DoneCount({ ids }: { ids: string[] }) {
  const { done } = useDone();
  return (
    <span className="tabular-nums">
      Zrobione: {ids.filter((id) => done.has(id)).length} z {ids.length}
    </span>
  );
}
