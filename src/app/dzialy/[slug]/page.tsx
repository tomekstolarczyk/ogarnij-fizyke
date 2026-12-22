import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import InTheMaking, { type PartId } from "@/components/materials/InTheMaking";
import NotePages from "@/components/materials/NotePages";
import TaskLists from "@/components/materials/TaskLists";
import Lessons, { type Lesson } from "@/components/topic/Lessons";
import NextTopic from "@/components/topic/NextTopic";
import SectionNav from "@/components/topic/SectionNav";
import TopicHero from "@/components/topic/TopicHero";
import TopicJsonLd from "@/components/topic/TopicJsonLd";
import SectionTitle from "@/components/ui/SectionTitle";
import chapters from "@/data/chapters.json";
import { topics, type Video } from "@/data/topics";
import { findTopic, fullVideoOf, lessonsOf } from "@/lib/course";
import { tasksInVideo } from "@/lib/exams";
import { notesOf, taskListsOf } from "@/lib/materials";

// [slug] in the folder name: this one file renders every topic page.
// /dzialy/kinematyka -> params = { slug: "kinematyka" }

// Runs at build time: the list of slugs to prerender as static HTML, so each
// topic page is a ready file on Vercel, not computed on every visit
export function generateStaticParams() {
  return topics.map((topic) => ({ slug: topic.slug }));
}

export async function generateMetadata({ params }: PageProps<"/dzialy/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const topic = findTopic(slug);
  if (!topic) return {};
  return {
    title: `${topic.name} do matury z fizyki: filmy, notatki, zadania`,
    description: `${topic.description.replaceAll("*", "")} Dział darmowego kursu fizyki do matury.`,
    alternates: { canonical: `/dzialy/${topic.slug}` },
  };
}

// Why the <Suspense>: when you click a link, Next wants to show the new page
// instantly. It prefetches one shared "shell" for ALL topic pages, built
// without knowing the slug. Everything that needs the slug goes inside
// <Suspense>; the shell shows an empty dark screen for the split second until
// the real topic arrives. On a direct visit the HTML is already complete
// (generateStaticParams).
export default function TopicPage({ params }: PageProps<"/dzialy/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-svh" />}>
      <TopicContent params={params} />
    </Suspense>
  );
}

async function TopicContent({ params }: { params: PageProps<"/dzialy/[slug]">["params"] }) {
  // params is a Promise in this Next version, hence the await
  const { slug } = await params;
  const topic = findTopic(slug);
  if (!topic) notFound(); // a made-up URL shows the 404 page

  const lessons = lessonsOf(topic).map(toLesson);
  const full = fullVideoOf(topic);
  const notes = notesOf(slug);
  const taskLists = taskListsOf(slug);

  // Every topic has the same three parts. Those that exist get a full section,
  // the rest a card at the bottom that says what is coming.
  const parts: { id: PartId; label: string; isReady: boolean }[] = [
    { id: "filmy", label: "Filmy", isReady: lessons.length > 0 },
    { id: "notatki", label: "Notatki", isReady: notes !== null },
    { id: "zadania", label: "Zadania", isReady: taskLists.length > 0 },
  ];
  const missing = parts.filter((part) => !part.isReady).map((part) => part.id);
  // Space above a section, and where a #link to it stops: below the sticky bar
  const section = "container-page scroll-mt-28 pt-24 sm:pt-32";

  return (
    <article>
      <TopicJsonLd topic={topic} />
      <TopicHero topic={topic} />
      <SectionNav sections={parts} />

      {lessons.length > 0 && (
        <section id="filmy" className="container-page scroll-mt-28 pt-10 sm:pt-14">
          <h2 className="sr-only">Filmy</h2>
          <Lessons lessons={lessons} full={full && toLesson(full)} />
        </section>
      )}

      {notes && (
        <section id="notatki" className={section}>
          <SectionTitle title="Notatki, *pisane ręcznie.*" className="mb-10 sm:mb-12" />
          <NotePages notes={notes} title={`Notatki: ${topic.name}`} />
        </section>
      )}

      {taskLists.length > 0 && (
        <section id="zadania" className={section}>
          <SectionTitle title="Zadania, *twoja kolej.*" className="mb-10 sm:mb-12" />
          <TaskLists lists={taskLists} />
        </section>
      )}

      <div className={`container-page pb-24 sm:pb-32 ${lessons.length > 0 ? "pt-20 sm:pt-28" : "pt-10 sm:pt-14"}`}>
        <InTheMaking parts={missing} />
      </div>

      <NextTopic topic={topic} />
    </article>
  );
}

function toLesson(video: Video): Lesson {
  // TypeScript sees JSON as fixed keys, but we look films up by any id
  const marks = (chapters as Record<string, (string | number)[][]>)[video.youtubeId] ?? [];
  return {
    video,
    chapters: marks.map(([seconds, title]) => ({ seconds: Number(seconds), title: String(title) })),
    solves: tasksInVideo(video.youtubeId),
  };
}
