import type { Metadata } from "next";
import Link from "next/link";
import Artefact from "@/components/artefacts/Artefact";
import Light from "@/components/ui/Light";
import PageHeader from "@/components/ui/PageHeader";
import SectionTitle from "@/components/ui/SectionTitle";
import TextLink from "@/components/ui/TextLink";
import { exams } from "@/data/exams";
import { topics, type Topic } from "@/data/topics";
import { filmHref, moduleNumber, shortName, topicHref } from "@/lib/course";
import { clock } from "@/lib/duration";
import { tasksInVideo } from "@/lib/exams";
import { taskListsOf } from "@/lib/materials";

export const metadata: Metadata = {
  title: "Zadania z fizyki do matury: listy, arkusze i rozwiązania",
  description:
    "Zadania z fizyki do matury rozszerzonej: lista do każdego działu, arkusze CKE od 2014 roku i zadania maturalne rozwiązane krok po kroku na filmach.",
  alternates: { canonical: "/zadania" },
};

export default function TasksPage() {
  const solved = topics
    .map((topic) => ({ topic, films: topic.videos.filter((video) => video.kind === "exercise") }))
    .filter(({ films }) => films.length > 0);

  return (
    <div className="pb-24 sm:pb-36">
      <PageHeader title="Zadania, *twoja kolej.*" aside={<Artefact name="zadania" sizes="40vw" motion="still" isShared={false} isFirst />}>
        <p>Obejrzałeś film, to teraz sam. Są trzy sposoby: lista do działu, prawdziwy arkusz albo zadanie, które rozwiązuję razem z Tobą.</p>
      </PageHeader>

      <section className="container-page">
        <Link
          href="/arkusze"
          className="group grid items-end gap-x-12 gap-y-6 rounded-[28px] bg-foreground p-6 text-ink sm:p-10 lg:grid-cols-[1fr_auto]"
        >
          <span>
            <span className="headline block text-[clamp(2.8rem,8vw,7rem)]">
              Arkusze <span className="accent-serif">CKE.</span>
            </span>
            <span className="mt-4 block max-w-[30rem] text-lg leading-snug text-pretty">
              {exams.length} matur z fizyki od 2014 roku, z oficjalnymi odpowiedziami. Odhaczasz zrobione i widzisz, ile zostało.
            </span>
          </span>
          <span className="inline-flex min-h-13 items-center justify-self-start rounded-full bg-ink px-7 font-semibold text-foreground transition-colors group-hover:bg-board">
            Wybierz arkusz
          </span>
        </Link>
      </section>

      <section id="listy" className="container-page scroll-mt-20 pt-24 sm:pt-36">
        <SectionTitle title="Lista na *każdy dział.*" className="mb-10 sm:mb-14">
          Zielone światło: lista już jest. Kolejne dochodzą dział po dziale.
        </SectionTitle>
        <ul className="grid border-b border-line lg:grid-cols-2 lg:gap-x-12">
          {topics.map((topic) => (
            <ListRow key={topic.slug} topic={topic} />
          ))}
        </ul>
      </section>

      <section id="filmy" className="container-page scroll-mt-20 pt-24 sm:pt-36">
        <SectionTitle title="Zrobimy to *razem.*" className="mb-10 sm:mb-14">
          Zatrzymaj film, spróbuj sam, a potem sprawdź, jak ja to robię.
        </SectionTitle>
        {solved.map(({ topic, films }) => (
          <div key={topic.slug} className="grid gap-x-12 border-t border-line-strong pt-5 pb-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <h3 className="headline pb-4 text-[clamp(1.8rem,3.4vw,3rem)] lg:sticky lg:top-24 lg:self-start">{topic.name}</h3>
            <ul>
              {films.map((film) => (
                <li key={film.youtubeId} className="border-t border-line first:border-t-0">
                  <Link href={filmHref(topic, film)} className="group flex min-h-14 items-baseline gap-5 py-3.5">
                    <span className="flex-1 text-lg leading-snug font-medium transition-colors group-hover:text-accent">{film.title}</span>
                    <span className="text-right text-[15px] text-faint max-sm:hidden">
                      {tasksInVideo(film.youtubeId)
                        .map((task) => task.label)
                        .join(" i ")}
                    </span>
                    <span className="w-14 text-right text-[15px] text-faint tabular-nums">{clock(film.seconds)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}

// A topic with its task lists, or an unlit light until there are any
function ListRow({ topic }: { topic: Topic }) {
  const lists = taskListsOf(topic.slug);
  return (
    <li className="flex min-h-18 flex-wrap items-center gap-x-5 border-t border-line py-2">
      <span className="w-6 text-sm text-faint tabular-nums">{moduleNumber(topic)}</span>
      <Link
        href={`${topicHref(topic)}#zadania`}
        className="headline flex-1 py-2 text-[clamp(1.4rem,2.3vw,2rem)] transition-colors hover:text-accent"
      >
        {shortName(topic)}
      </Link>
      {lists.length > 0 ? (
        <span className="flex flex-wrap items-center gap-x-5 text-[15px]">
          <Light isOn className="size-2" />
          {lists.map((list) => (
            <TextLink key={list.href} href={list.href}>
              {list.title}
            </TextLink>
          ))}
        </span>
      ) : (
        <span className="flex items-center gap-2.5 text-[15px] text-faint">
          <Light isOn={false} className="size-2" />w drodze
        </span>
      )}
    </li>
  );
}
