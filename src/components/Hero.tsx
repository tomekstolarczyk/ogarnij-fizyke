import Link from "next/link";
import CoursePreview from "@/components/CoursePreview";
import MaturaCountdown from "@/components/MaturaCountdown";
import SocialIcon from "@/components/SocialIcon";
import { matura } from "@/data/matura";
import { channelStats, siteLinks } from "@/data/site";
import { topics } from "@/data/topics";
import { topicHref } from "@/lib/course";

// Top of the landing page: the promise on the left, the course itself on the right
export default function Hero() {
  return (
    // isolate: the squared paper (-z-10) stays inside this section
    <section className="relative isolate">
      {/* Squared paper fading out towards the edges */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-grid mask-[radial-gradient(ellipse_90%_75%_at_50%_10%,black_35%,transparent_80%)]"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-x-14 gap-y-16 px-4 pt-10 pb-20 sm:px-6 lg:grid-cols-[1fr_1.02fr] lg:pt-16 lg:pb-24">
        <div className="motion-safe:animate-rise">
          <p className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-surface px-3.5 py-1.5 text-[13px] font-medium shadow-sm">
            {/* Green dot with a pulsing ring: "live" */}
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full rounded-full bg-brand opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2 rounded-full bg-brand" />
            </span>
            Matura {matura.year} · <MaturaCountdown variant="inline" />
          </p>

          <h1 className="mt-16 font-display text-[clamp(3.2rem,8.4vw,5.9rem)] leading-[0.94] font-extrabold tracking-[-0.045em]">
            <span className="relative inline-block">
              OG
              {/* Hand-drawn marker circle around "OG" that draws itself.
                  preserveAspectRatio="none" stretches it to the text */}
              <svg
                aria-hidden="true"
                viewBox="0 0 120 70"
                preserveAspectRatio="none"
                className="pointer-events-none absolute top-[-12%] left-[-17%] h-[124%] w-[134%] overflow-visible text-brand"
              >
                <path
                  d="M72 6 C34 1 4 16 6 37 C8 59 48 67 84 60 C113 54 121 33 104 17 C91 5 60 2 34 11"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.6}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={1}
                  className="motion-safe:animate-draw"
                />
              </svg>
              {/* Handwritten note above "OG", in red pen */}
              <span
                aria-hidden="true"
                className="absolute bottom-full left-[40%] mb-2 -rotate-6 font-hand text-[clamp(1.5rem,2.6vw,2.1rem)] leading-none font-bold tracking-normal whitespace-nowrap text-pen-red"
              >
                OG, czaisz? ;)
              </span>
            </span>
            arnij{" "}
            {/* isolate + -z-10: the highlighter sits behind the word, not behind the page */}
            <span className="relative isolate inline-block whitespace-nowrap">
              fizykę
              <span
                aria-hidden="true"
                className="absolute inset-x-[-0.06em] bottom-[0.05em] -z-10 h-[0.36em] origin-left -skew-x-6 rounded-[0.1em] bg-marker-yellow motion-safe:animate-swipe"
              />
            </span>
            <br />
            <span className="font-serif text-[0.9em] font-semibold tracking-[-0.02em] italic">
              do matury.
            </span>
          </h1>

          <p className="mt-7 max-w-136 text-lg leading-relaxed text-muted sm:text-[1.2rem]">
            Cały kurs z mojego kanału w jednym miejscu:{" "}
            <strong className="font-semibold text-foreground">
              filmy, książka, notatki i zadania z arkuszy CKE
            </strong>
            . Dział po dziale, w dobrej kolejności. Za darmo.
          </p>

          <div className="mt-9 flex flex-col gap-3.5 sm:flex-row">
            {/* Pressed like a sticker: the shadow disappears on click */}
            <Link
              href={topicHref(topics[0])}
              className="group inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full border-2 border-ink bg-brand px-7 text-[17px] font-bold text-ink shadow-[4px_4px_0_var(--color-ink)] transition hover:-translate-y-0.5 hover:shadow-[5px_6px_0_var(--color-ink)] active:translate-x-1 active:translate-y-1 active:shadow-none"
            >
              Zacznij kurs{" "}
              <span aria-hidden="true" className="transition group-hover:translate-x-1">
                →
              </span>
            </Link>
            <a
              href={siteLinks.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full border-2 border-ink/10 bg-surface px-7 text-[17px] font-semibold transition hover:-translate-y-0.5 hover:border-ink/30"
            >
              <SocialIcon name="youtube" className="size-6" />
              Oglądaj na YouTube
            </a>
          </div>

          <p className="mt-6 text-sm text-muted">
            {channelStats.subscribers} subskrybentów · {channelStats.videos} filmów ·{" "}
            <span className="font-semibold text-accent">0 zł, i tak zostanie</span>
          </p>
        </div>

        <CoursePreview />
      </div>
    </section>
  );
}
