import Image from "next/image";
import Link from "next/link";
import YouTubeThumbnail from "@/components/YouTubeThumbnail";
import { topics } from "@/data/topics";
import { fullVideoOf, lessonsOf, topicHref } from "@/lib/course";
import { shortTitle, videoKinds } from "@/lib/youtube";

// The four tabs of a topic page, in miniature. Full class names, so
// Tailwind finds them.
const tabs = [
  { emoji: "🎬", label: "Filmy", color: "bg-marker-coral" },
  { emoji: "📖", label: "Książka", color: "bg-marker-purple" },
  { emoji: "✍️", label: "Notatki", color: "bg-marker-yellow" },
  { emoji: "🎯", label: "Zadania", color: "bg-marker-blue" },
];

// The first topic of the course as a small browser window, next to the
// headline: instead of describing the course, show it. The whole window links
// to that topic. Built from topics.ts, so it follows the real lessons.
export default function CoursePreview() {
  const topic = topics[0];
  const lessons = lessonsOf(topic).slice(0, 5);
  const full = fullVideoOf(topic);
  const featured = full ?? lessons[0];

  return (
    <div className="relative mx-auto w-full max-w-[37rem] motion-safe:animate-rise motion-safe:[animation-delay:150ms]">
      <p
        aria-hidden="true"
        className="absolute -top-12 left-2 hidden -rotate-3 font-hand text-2xl font-bold text-pen-blue lg:block"
      >
        tak wygląda każdy dział ↘
      </p>

      <Link
        href={topicHref(topic)}
        aria-label={`Otwórz dział: ${topic.name}`}
        className="relative block overflow-hidden rounded-[26px] border border-ink/10 bg-surface lift transition hover:-translate-y-1"
      >
        {/* Browser bar */}
        <div className="flex items-center gap-1.5 border-b border-border bg-background/70 px-4 py-3">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
          <span className="mx-auto truncate rounded-full bg-surface px-4 py-1 text-xs text-muted ring-1 ring-border">
            ogarnijfizyke.pl{topicHref(topic)}
          </span>
          <span className="w-8" />
        </div>

        <div className="grid gap-3 p-3 sm:grid-cols-[1fr_12rem]">
          <div className="min-w-0">
            {featured && (
              <div className="relative aspect-video overflow-hidden rounded-2xl bg-ink">
                <YouTubeThumbnail
                  youtubeId={featured.youtubeId}
                  sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 90vw"
                  preload
                />
                {/* YouTube-like play button */}
                <span className="absolute inset-0 grid place-items-center">
                  <span className="grid h-11 w-16 place-items-center rounded-[14px] bg-[#ff0033] shadow-lg">
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 fill-white">
                      <path d="M8 5.5v13l10.5-6.5z" />
                    </svg>
                  </span>
                </span>
              </div>
            )}
            <p className="mt-2.5 line-clamp-2 px-1 text-[13px] leading-snug font-semibold">
              {featured?.title}
            </p>
            <div className="mt-3 grid grid-cols-4 gap-1.5 text-[10.5px] font-bold">
              {tabs.map((tab, index) => (
                <span
                  key={tab.label}
                  // The first tab is "pressed": no shadow, moved into its place
                  className={`flex flex-col items-center gap-0.5 rounded-lg border-[1.5px] border-ink py-1.5 ${tab.color} ${
                    index === 0 ? "translate-x-[2px] translate-y-[2px]" : "shadow-[2px_2px_0_var(--color-ink)]"
                  }`}
                >
                  <span aria-hidden="true" className="text-base leading-none">
                    {tab.emoji}
                  </span>
                  {tab.label}
                </span>
              ))}
            </div>
          </div>

          {/* Lesson list, like the sidebar of a topic page */}
          <div className="hidden min-w-0 rounded-2xl bg-background p-2 sm:block">
            <p className="px-1.5 pt-1 pb-2 text-[10px] font-bold tracking-wider text-muted uppercase">
              Spis lekcji
            </p>
            <ol className="space-y-0.5 text-[11.5px] leading-snug">
              {full && (
                <li className="flex gap-2 rounded-lg bg-brand/15 px-1.5 py-1.5 ring-1 ring-brand/70">
                  <span className="w-4 shrink-0 font-bold text-accent">★</span>
                  <span className="min-w-0">
                    <span className="block text-[9px] font-bold tracking-wider text-accent uppercase">
                      {videoKinds.full.short}
                    </span>
                    <span className="line-clamp-2">{full.title}</span>
                  </span>
                </li>
              )}
              {lessons.map((lesson, index) => (
                <li
                  key={lesson.youtubeId}
                  className={`flex gap-2 px-1.5 py-1.5 ${index === lessons.length - 1 ? "opacity-60" : ""}`}
                >
                  <span className="w-4 shrink-0 text-muted">{String(index + 1).padStart(2, "0")}</span>
                  <span className="min-w-0">
                    <span
                      className={`block text-[9px] font-bold tracking-wider uppercase ${videoKinds[lesson.kind].className}`}
                    >
                      {videoKinds[lesson.kind].short}
                    </span>
                    <span className="line-clamp-2">{shortTitle(lesson)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Link>

      {/* Polaroid taped over the end of the lesson list (phones: hidden, the
          face is already in the thumbnail) */}
      <figure className="absolute -right-5 -bottom-20 hidden w-36 rotate-[6deg] rounded-[5px] bg-paper p-2 pb-0 shadow-[0_18px_36px_-14px_rgb(0_0_0/0.45)] ring-1 ring-ink/5 motion-safe:animate-float sm:block lg:-right-10 lg:w-40">
        <span
          aria-hidden="true"
          className="absolute -top-3 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-3 rounded-[2px] bg-marker-yellow/75"
        />
        <Image
          src="/images/tomek.jpg"
          alt="Tomek Stolarczyk"
          width={800}
          height={925}
          sizes="160px"
          className="aspect-square w-full rounded-[3px] object-cover object-[50%_35%]"
        />
        <figcaption className="py-1 text-center font-hand text-xl leading-tight font-bold">
          to ja, Tomek!
        </figcaption>
        <span className="absolute bottom-10 -left-14 -rotate-10 rounded-full border-2 border-ink bg-marker-blue px-3 py-1 text-[13px] font-bold whitespace-nowrap sticker">
          student MiNI PW
        </span>
      </figure>
    </div>
  );
}
