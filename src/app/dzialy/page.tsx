import type { Metadata } from "next";
import StartButton from "@/components/course/StartButton";
import TopicTile from "@/components/course/TopicTile";
import PageHeader from "@/components/ui/PageHeader";
import { groups, topics, type Group } from "@/data/topics";
import { lessonsOf } from "@/lib/course";
import { pluralize } from "@/lib/polish";

export const metadata: Metadata = {
  title: "Kurs fizyki do matury: 17 działów po kolei",
  description:
    "Cały program matury rozszerzonej z fizyki w 17 działach, od kinematyki do fizyki relatywistycznej. Filmy, notatki i zadania za darmo.",
  alternates: { canonical: "/dzialy" },
};

// Width of each tile on a wide screen, in twelfths of the row. Every part of
// the course fills its rows completely, so the tiles change size on the way.
const widths: Record<number, string[]> = {
  2: ["lg:col-span-6", "lg:col-span-6"],
  3: ["lg:col-span-4", "lg:col-span-4", "lg:col-span-4"],
  4: ["lg:col-span-3", "lg:col-span-3", "lg:col-span-3", "lg:col-span-3"],
  5: ["lg:col-span-4", "lg:col-span-4", "lg:col-span-4", "lg:col-span-6", "lg:col-span-6"],
};

export default function TopicsPage() {
  const films = topics.flatMap((topic) =>
    lessonsOf(topic).map((video) => ({ id: video.youtubeId, title: video.title, topic: topic.slug })),
  );
  return (
    <div className="pb-24 sm:pb-36">
      <PageHeader title="Cały *kurs.*">
        <p>
          {pluralize(topics.length, "dział", "działy", "działów")} po kolei, od zera. Zielone światło znaczy, że filmy już są. Resztę
          nagrywam.
        </p>
        <p className="mt-8">
          <StartButton films={films} />
        </p>
      </PageHeader>

      {(Object.keys(groups) as Group[]).map((group) => {
        const members = topics.filter((topic) => topic.group === group);
        return (
          <section key={group} className="container-page pt-10 sm:pt-16">
            <div className="flex items-baseline justify-between gap-6 border-b border-line pb-4">
              <h2 className="accent-serif text-[clamp(1.7rem,3.2vw,2.75rem)] leading-tight">{groups[group]}</h2>
              <p className="text-[15px] text-faint">{pluralize(members.length, "dział", "działy", "działów")}</p>
            </div>
            {/* The lines between tiles are the list's own background showing
                through 1 px gaps */}
            <ul className="grid grid-cols-2 gap-px border-b border-line bg-line lg:grid-cols-12">
              {members.map((topic, index) => (
                <li key={topic.slug} className={`bg-background max-lg:last:odd:col-span-2 ${widths[members.length][index]}`}>
                  <TopicTile topic={topic} isFirst={topics.indexOf(topic) < 3} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
