"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Player from "@/components/topic/Player";
import Light from "@/components/ui/Light";
import type { Video } from "@/data/topics";
import { clock } from "@/lib/duration";
import { useDone } from "@/lib/useDone";
import { thumbnailUrl, videoKindNames } from "@/lib/youtube";

export type Lesson = {
  video: Video;
  chapters: { seconds: number; title: string }[];
  solves: { label: string; href: string }[]; // CKE tasks solved in the film
};

// Films of a topic: the player and the list of lessons next to it
export default function Lessons({ lessons, full }: { lessons: Lesson[]; full?: Lesson }) {
  const [picked, setPicked] = useState<Lesson | null>(null);
  const [start, setStart] = useState(0);
  const { done, toggle } = useDone();
  const player = useRef<HTMLDivElement>(null);
  // Until you pick a film yourself, it's the first one you haven't watched
  const current = picked ?? lessons.find((lesson) => !done.has(lesson.video.youtubeId)) ?? lessons[0];

  // useCallback: the same function on every render, so FilmFromUrl's effect
  // runs only when the address really changes
  const openFromUrl = useCallback(
    (id: string) => {
      const lesson = [...lessons, ...(full ? [full] : [])].find((item) => item.video.youtubeId === id);
      if (lesson) setPicked(lesson);
    },
    [lessons, full],
  );

  const { video, chapters, solves } = current;
  const next = lessons[lessons.indexOf(current) + 1];
  const watched = lessons.filter((lesson) => done.has(lesson.video.youtubeId)).length;
  const isWatched = done.has(video.youtubeId);

  function open(lesson: Lesson, second = 0) {
    setPicked(lesson);
    setStart(second);
    // On a phone the list is under the player, so go back up to it
    player.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  return (
    <div className="grid gap-x-10 gap-y-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
      {/* Suspense: the address isn't known when the page is built */}
      <Suspense>
        <FilmFromUrl onFilm={openFromUrl} />
      </Suspense>
      <div ref={player} className="scroll-mt-36">
        <Player video={video} start={start} />

        <div className="mt-6 flex flex-wrap items-start justify-between gap-x-8 gap-y-5">
          <div className="min-w-0 flex-1 basis-80">
            <p className="text-[15px] text-faint">
              {videoKindNames[video.kind]}, {clock(video.seconds)}
            </p>
            <h3 className="mt-1 text-2xl leading-tight font-semibold tracking-[-0.02em] text-balance">{video.title}</h3>
            {solves.length > 0 && (
              <p className="mt-2 flex flex-wrap gap-x-4 text-[15px] text-muted">
                {solves.map((task) => (
                  <a
                    key={task.href}
                    href={task.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 items-center underline decoration-line-strong decoration-2 underline-offset-6 transition-colors hover:text-foreground hover:decoration-accent"
                  >
                    {task.label}
                  </a>
                ))}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              aria-pressed={isWatched}
              onClick={() => {
                setPicked(current); // stay on this film, don't jump to the next unwatched one
                toggle(video.youtubeId);
              }}
              className="flex min-h-11 items-center gap-2.5 rounded-full border border-line-strong px-5 text-[15px] font-semibold transition-colors hover:border-foreground"
            >
              <Light isOn={isWatched} />
              {isWatched ? "Obejrzane" : "Odhacz"}
            </button>
            {next && (
              <button
                type="button"
                onClick={() => open(next)}
                className="min-h-11 rounded-full bg-foreground px-5 text-[15px] font-semibold text-ink transition-colors hover:bg-accent"
              >
                Następny film
              </button>
            )}
          </div>
        </div>

        {chapters.length > 1 && (
          <ul className="mt-6 grid gap-x-10 border-t border-line pt-3 sm:grid-cols-2">
            {chapters.map((chapter) => (
              <li key={chapter.seconds}>
                <button
                  type="button"
                  onClick={() => open(current, chapter.seconds)}
                  className="flex min-h-11 w-full items-baseline gap-4 py-2.5 text-left text-[15px] text-muted transition-colors hover:text-foreground"
                >
                  <span className="w-14 shrink-0 text-faint tabular-nums">{clock(chapter.seconds)}</span>
                  {chapter.title}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <div className="flex items-baseline justify-between border-b border-line pb-4">
          <p className="font-semibold">Po kolei</p>
          <p className="text-[15px] text-faint tabular-nums">
            {watched} z {lessons.length}
          </p>
        </div>
        <ol className="lg:max-h-[34rem] lg:overflow-y-auto lg:[scrollbar-color:var(--color-line-strong)_transparent] lg:[scrollbar-width:thin]">
          {lessons.map((lesson) => (
            <li key={lesson.video.youtubeId} className="border-b border-line">
              <LessonRow
                lesson={lesson}
                isCurrent={lesson === current}
                isWatched={done.has(lesson.video.youtubeId)}
                onOpen={() => open(lesson)}
              />
            </li>
          ))}
        </ol>
        {full && (
          <div className="mt-6">
            <p className="text-[15px] text-faint">Wolisz wszystko naraz? To samo w jednym filmie.</p>
            <LessonRow lesson={full} isCurrent={full === current} isWatched={done.has(full.video.youtubeId)} onOpen={() => open(full)} />
          </div>
        )}
      </div>
    </div>
  );
}

// Links from other pages can ask for a film: /dzialy/kinematyka?film=<youtubeId>
function FilmFromUrl({ onFilm }: { onFilm: (id: string) => void }) {
  const film = useSearchParams().get("film");
  useEffect(() => {
    if (film) onFilm(film);
  }, [film, onFilm]);
  return null;
}

type RowProps = { lesson: Lesson; isCurrent: boolean; isWatched: boolean; onOpen: () => void };

function LessonRow({ lesson: { video }, isCurrent, isWatched, onOpen }: RowProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-current={isCurrent ? "true" : undefined}
      className="group flex w-full items-center gap-4 py-3 text-left"
    >
      <span className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-surface">
        <Image
          src={thumbnailUrl(video.youtubeId, "mq")}
          alt=""
          fill
          sizes="112px"
          className={`object-cover transition-opacity ${isCurrent ? "" : "opacity-60 group-hover:opacity-100"}`}
        />
        <span className="absolute right-1 bottom-1 rounded bg-background/85 px-1 text-xs font-medium tabular-nums">{clock(video.seconds)}</span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-faint">{videoKindNames[video.kind]}</span>
        <span
          className={`mt-0.5 block leading-snug font-medium text-pretty transition-colors ${isCurrent ? "text-foreground" : "text-muted group-hover:text-foreground"}`}
        >
          {video.title}
        </span>
      </span>
      {(isCurrent || isWatched) && <Light isOn={isWatched} />}
    </button>
  );
}
