"use client";

import { useRef, useState, type ReactNode } from "react";
import ComingSoon from "@/components/ComingSoon";
import LessonList from "@/components/LessonList";
import TopicExercises from "@/components/TopicExercises";
import TopicNotes from "@/components/TopicNotes";
import TopicTabs, { type TabBadges, type TopicMode } from "@/components/TopicTabs";
import VideoEmbed from "@/components/VideoEmbed";
import type { Topic, Video } from "@/data/topics";

type Props = {
  topic: Topic;
  number: string; // "01": computed on the server, so the course list stays there
  // The book chapter, already rendered on the server (null = not written yet).
  // A client component can't run the Markdown/KaTeX code without shipping it
  // to the browser, so the server renders it and passes the finished result in.
  book: ReactNode | null;
};

// The interactive part of a topic page: the main panel (a video, the book,
// notes or exercises), the sticker tabs that switch it, and the lesson list.
// "use client" because it remembers what's open (state) and reacts to clicks.
export default function TopicCourse({ topic, number, book }: Props) {
  const lessons = topic.videos.filter((v) => v.kind !== "full");
  const full = topic.videos.filter((v) => v.kind === "full");

  // useState: a variable that survives re-renders; changing it via the setter
  // makes React draw the component again with the new value
  const [mode, setMode] = useState<TopicMode>("films");
  const [video, setVideo] = useState<Video | undefined>(lessons[0] ?? full[0]);

  // useRef: a handle to a real DOM element, here the main panel
  const panelRef = useRef<HTMLDivElement>(null);

  // On a phone the lesson list is below the panel; after a click there, bring
  // the panel back into view. Skipped when its top is already on screen.
  const showPanel = () => {
    const panel = panelRef.current;
    if (!panel) return;
    const top = panel.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.6) {
      panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const selectMode = (next: TopicMode) => {
    setMode(next);
    showPanel();
  };

  // Puts the video in the player; the user starts it themselves (no autoplay)
  const playVideo = (next: Video) => {
    setVideo(next);
    setMode("films");
    showPanel();
  };

  const playById = (youtubeId: string) => {
    const found = topic.videos.find((v) => v.youtubeId === youtubeId);
    if (found) playVideo(found);
  };

  // Previous / next lesson (the "full" video stands outside the lesson order)
  const lessonIndex = video ? lessons.indexOf(video) : -1;
  const previousLesson = lessonIndex > 0 ? lessons[lessonIndex - 1] : undefined;
  const nextLesson = lessonIndex >= 0 ? lessons[lessonIndex + 1] : undefined;

  const badges: TabBadges = {
    films: topic.videos.length > 0 ? String(topic.videos.length) : null,
    book: book ? "✓" : null,
    notes: topic.notes.length > 0 ? String(topic.notes.length) : null,
    exercises: topic.exercises.length > 0 ? String(topic.exercises.length) : null,
  };

  return (
    // Phone: tabs, panel, lesson list stacked. Desktop (lg): panel on the left,
    // a sticky sidebar with the tabs and the lesson list on the right.
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start lg:gap-8">
      <div className="min-w-0">
        <TopicTabs
          active={mode}
          badges={badges}
          onSelect={selectMode}
          className="mb-5 grid grid-cols-4 lg:hidden"
        />

        {/* scroll-mt-24: scrolling to the panel stops below the sticky header */}
        <div ref={panelRef} className="scroll-mt-24">
          {mode === "films" &&
            (video ? (
              <div>
                {/* key: a new video = a fresh player, not the old one reused */}
                <VideoEmbed key={video.youtubeId} video={video} />

                {lessonIndex >= 0 && (
                  <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-ink/10 bg-surface p-2.5 pl-4">
                    <div className="flex min-w-44 flex-1 items-center gap-3">
                      <span className="text-sm font-medium whitespace-nowrap text-muted">
                        lekcja <b className="text-foreground">{lessonIndex + 1}</b> z {lessons.length}
                      </span>
                      {/* How far into the topic you are */}
                      <span
                        role="progressbar"
                        aria-label="Postęp w dziale"
                        aria-valuemin={1}
                        aria-valuemax={lessons.length}
                        aria-valuenow={lessonIndex + 1}
                        className="h-2 flex-1 overflow-hidden rounded-full bg-background ring-1 ring-ink/10"
                      >
                        <span
                          className="block h-full rounded-full bg-brand transition-all"
                          style={{ width: `${((lessonIndex + 1) / lessons.length) * 100}%` }}
                        />
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={!previousLesson}
                        onClick={() => previousLesson && playVideo(previousLesson)}
                        className="min-h-11 rounded-full border-2 border-ink/10 px-4 text-sm font-semibold transition hover:border-ink/40 disabled:pointer-events-none disabled:opacity-35"
                      >
                        ← poprzednia
                      </button>
                      <button
                        type="button"
                        disabled={!nextLesson}
                        onClick={() => nextLesson && playVideo(nextLesson)}
                        className="min-h-11 rounded-full border-2 border-ink bg-brand px-5 text-sm font-bold sticker transition hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-35"
                      >
                        następna lekcja →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <ComingSoon text="Ten dział właśnie nagrywam. Filmy pojawią się tutaj i na kanale." />
            ))}

          {/* The other panels are always in the HTML and only hidden when not
              open: Google can read the book even if nobody clicked "Książka",
              and switching is instant. (The video panel above is different:
              it's removed when closed, so a playing video stops.) */}
          <div hidden={mode !== "book"}>
            {book ? (
              // A page of the book: chapter number and title in the serif of
              // the thumbnails, like a printed chapter opening
              <article className="rounded-3xl border border-ink/10 bg-paper px-6 py-9 lift sm:px-14 sm:py-14">
                <p className="text-xs font-bold tracking-wider text-muted uppercase">Rozdział {number}</p>
                <h2 className="mt-2 font-serif text-[2.6rem] leading-none font-bold">{topic.name}</h2>
                <div className="mt-8">{book}</div>
              </article>
            ) : (
              <ComingSoon text="Piszę ten rozdział: cała teoria działu opisana po ludzku, z intuicją i wzorami." />
            )}
          </div>
          <div hidden={mode !== "notes"}>
            <TopicNotes topic={topic} />
          </div>
          <div hidden={mode !== "exercises"}>
            <TopicExercises topic={topic} onShowSolution={playById} />
          </div>
        </div>
      </div>

      {/* Sticky sidebar on desktop; max-h + flex lets the lesson list scroll inside it */}
      <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)]">
        <TopicTabs
          active={mode}
          badges={badges}
          onSelect={selectMode}
          className="hidden grid-cols-2 lg:grid"
        />
        <LessonList
          lessons={lessons}
          full={full}
          currentId={mode === "films" && video ? video.youtubeId : null}
          onSelect={playVideo}
          className="min-h-0"
        />
      </aside>
    </div>
  );
}
