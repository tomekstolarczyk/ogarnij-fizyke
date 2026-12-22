"use client";

import Button from "@/components/ui/Button";
import { useDone } from "@/lib/useDone";

export type FilmLink = { id: string; title: string; topic: string }; // topic: its slug

// "Start with kinematics", and for those who come back: straight to the film
// after the last one they've ticked off
export default function StartButton({ films }: { films: FilmLink[] }) {
  const { done } = useDone();
  const last = films.findLastIndex((film) => done.has(film.id));
  const next = last >= 0 ? films[last + 1] : undefined;
  return next ? (
    <Button href={`/dzialy/${next.topic}?film=${next.id}#filmy`} size="lg">
      Dalej: {next.title}
    </Button>
  ) : (
    <Button href="/dzialy/kinematyka" size="lg">
      Zacznij od kinematyki
    </Button>
  );
}
