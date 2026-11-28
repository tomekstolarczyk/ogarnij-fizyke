import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BookChapter from "@/components/BookChapter";
import CourseNav from "@/components/CourseNav";
import Emphasized from "@/components/Emphasized";
import TopicChip from "@/components/TopicChip";
import TopicCourse from "@/components/TopicCourse";
import { groups, topics } from "@/data/topics";
import { getChapter } from "@/lib/book";
import { findTopic, getTopic, isRecorded, moduleNumber, topicSummary } from "@/lib/course";

// [slug] in the folder name: this one file renders every topic page.
// /dzialy/kinematyka -> params = { slug: "kinematyka" }

// Runs at build time: the list of slugs to prerender as static HTML, so each
// topic page is a ready file on Vercel, not computed on every visit
export function generateStaticParams() {
  return topics.map((topic) => ({ slug: topic.slug }));
}

// Browser tab title and Google description, per topic
export async function generateMetadata({
  params,
}: PageProps<"/dzialy/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const topic = findTopic(slug);
  if (!topic) return {};
  return {
    title: `${topic.name} · Ogarnij Fizykę`,
    description: `${topic.name} do matury z fizyki: filmy, odręczne notatki i zadania z arkuszy CKE.`,
  };
}

// One module of the course: videos to click through, plus the book chapter,
// notes and exercises, all switched inside TopicCourse.
// Why the <Suspense>: when you click a link, Next wants to show the new page
// instantly. It prefetches one shared "shell" for ALL topic pages, built
// without knowing the slug. Everything that needs the slug goes inside
// <Suspense>; the shell shows the skeleton in its place for the split second
// until the real topic arrives. On a direct visit the HTML is already complete
// (generateStaticParams), so you never see the skeleton there.
export default function TopicPage({ params }: PageProps<"/dzialy/[slug]">) {
  return (
    <Suspense fallback={<TopicSkeleton />}>
      <TopicContent params={params} />
    </Suspense>
  );
}

// Faint placeholder blocks roughly where the title, player and sidebar will be
function TopicSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl animate-pulse px-4 py-8 sm:px-6">
      <div className="h-4 w-48 rounded bg-ink/6" />
      <div className="mt-6 h-16 w-2/3 max-w-lg rounded-xl bg-ink/6" />
      <div className="mt-9 grid gap-8 lg:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="aspect-video rounded-3xl bg-ink/6" />
        <div className="hidden h-96 rounded-[22px] bg-ink/6 lg:block" />
      </div>
    </div>
  );
}

async function TopicContent({
  params,
}: {
  params: PageProps<"/dzialy/[slug]">["params"];
}) {
  // params is a Promise in this Next version, hence the await
  const { slug } = await params;
  const topic = findTopic(slug);
  if (!topic) notFound(); // a made-up URL shows the 404 page

  const group = groups[topic.group];
  const prerequisites = topic.requires.map(getTopic);
  const chapter = getChapter(topic.slug); // null until the chapter is written

  return (
    // isolate: the squared paper (-z-10) stays inside the article
    <article className="relative isolate">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-136 bg-grid mask-[linear-gradient(black,transparent)]"
      />

      <div className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6">
        <nav aria-label="Okruszki" className="flex items-center gap-2 pt-6 text-sm text-muted">
          <Link href="/dzialy" className="font-semibold transition-colors hover:text-foreground">
            ← Cała fizyka
          </Link>
          <span className="text-ink/25">/</span>
          <span>
            dział {moduleNumber(topic)} z {topics.length}
          </span>
        </nav>

        {/* Header: compact, so the player is visible without much scrolling */}
        <header className="mt-5 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full border-2 border-ink px-3 py-0.5 text-xs font-bold tracking-wider uppercase"
                style={{ backgroundColor: group.color }}
              >
                {group.name}
              </span>
              <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-background">
                {isRecorded(topic) ? topicSummary(topic) : "nagrywam"}
              </span>
            </div>
            <h1 className="mt-4 font-display text-[clamp(2.9rem,7vw,5.2rem)] leading-[0.92] font-extrabold tracking-[-0.045em]">
              {topic.name}{" "}
              <span aria-hidden="true" className="inline-block -rotate-12 text-[0.62em]">
                {topic.emoji}
              </span>
            </h1>
            <p className="mt-4 leading-relaxed text-muted sm:text-lg">
              <Emphasized text={topic.description} />
            </p>
          </div>

          {prerequisites.length === 0 ? (
            // The very start of the course: no "first learn" list, just encouragement
            <div className="hidden items-center gap-3 pb-1 sm:flex">
              <span className="-rotate-6 font-hand text-[28px] leading-none font-bold text-pen-red">
                zacznij tutaj!
              </span>
              <span className="rotate-2 rounded-xl border-2 border-ink bg-marker-yellow px-3 py-2 text-sm leading-tight font-bold sticker">
                to pierwszy dział:
                <br />
                nic nie musisz umieć wcześniej
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3 pb-1">
              <span className="-rotate-3 font-hand text-[26px] leading-none font-bold text-pen-red">
                najpierw ogarnij:
              </span>
              {prerequisites.map((required) => (
                <TopicChip key={required.slug} topic={required} />
              ))}
            </div>
          )}
        </header>

        {/* The book is rendered here, on the server, and handed to the client
            component as a finished piece of UI */}
        <div className="mt-9">
          <TopicCourse
            topic={topic}
            number={moduleNumber(topic)}
            book={chapter ? <BookChapter markdown={chapter} /> : null}
          />
        </div>

        <div className="mt-20">
          <CourseNav topic={topic} />
        </div>
      </div>
    </article>
  );
}
