import CourseViewSwitch from "@/components/CourseViewSwitch";
import RailScrollButtons from "@/components/RailScrollButtons";
import TopicCard from "@/components/TopicCard";
import { topics } from "@/data/topics";
import { isRecorded } from "@/lib/course";
import { pluralize } from "@/lib/polish";

const recordedCount = topics.filter(isRecorded).length;

// "17 działów. Po kolei." on the landing page: every topic in course order on
// one shelf that scrolls sideways (snap: it stops on a card, not between two)
export default function CourseRail() {
  return (
    // scroll-mt-16: when /#kurs scrolls here, stop below the sticky header
    <section id="kurs" className="scroll-mt-16 pb-20 sm:pb-28">
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6 px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="inline-flex rounded-full bg-ink px-3 py-1 text-xs font-bold tracking-wider text-background uppercase">
            Cała fizyka
          </p>
          <h2 className="mt-4 font-display text-[clamp(2.3rem,5.4vw,4rem)] leading-[0.98] font-extrabold tracking-[-0.04em]">
            {topics.length} działów.{" "}
            <span className="font-serif font-semibold tracking-[-0.02em] italic">Po kolei.</span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            W kolejności, w jakiej najlepiej się uczyć: każdy dział buduje na poprzednich.{" "}
            {pluralize(recordedCount, "dział jest", "działy są", "działów jest")} już na kanale, resztę
            nagrywam.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <CourseViewSwitch />
          <RailScrollButtons targetId="course-rail" />
        </div>
      </div>

      {/* Full width, but the first card lines up with the text above: the
          side padding is the empty space next to the 72rem container */}
      <div
        id="course-rail"
        className="mt-10 flex snap-x snap-mandatory scrollbar-none gap-5 overflow-x-auto px-4 pb-6 sm:px-6 lg:scroll-px-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] lg:px-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]"
      >
        {topics.map((topic, index) => (
          <TopicCard
            key={topic.slug}
            topic={topic}
            sizes="(min-width: 640px) 280px, 76vw"
            badge={index === 0 ? "zacznij tutaj ✋" : undefined}
            className="w-[76vw] max-w-76 shrink-0 snap-start sm:w-70"
          />
        ))}
      </div>
    </section>
  );
}
