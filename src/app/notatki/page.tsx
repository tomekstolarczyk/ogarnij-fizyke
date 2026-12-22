import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Artefact from "@/components/artefacts/Artefact";
import Button from "@/components/ui/Button";
import Light from "@/components/ui/Light";
import PageHeader from "@/components/ui/PageHeader";
import { formulaSheetUrl } from "@/data/matura";
import { topics, type Topic } from "@/data/topics";
import { moduleNumber, shortName, topicHref } from "@/lib/course";
import { notesOf } from "@/lib/materials";

export const metadata: Metadata = {
  title: "Notatki z fizyki do matury, pisane ręcznie",
  description:
    "Ręcznie pisane notatki z fizyki do matury rozszerzonej, osobno do każdego z 17 działów, i oficjalna karta wzorów CKE. Za darmo.",
  alternates: { canonical: "/notatki" },
};

export default function NotesPage() {
  return (
    <div className="pb-24 sm:pb-36">
      <PageHeader
        title="Notatki, *pisane ręcznie.*"
        aside={<Artefact name="notatki" sizes="40vw" motion="still" isShared={false} isFirst />}
      >
        <p>Po jednym zestawie na dział. Przejrzysz je na telefonie albo wydrukujesz i dorzucisz do segregatora.</p>
      </PageHeader>

      <ul className="container-page grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
        {/* Three places wide, so with 17 topics every row is full */}
        <li className="lg:col-span-3">
          <FormulaSheet />
        </li>
        {topics.map((topic) => (
          <li key={topic.slug}>
            <Sheet topic={topic} />
          </li>
        ))}
      </ul>
    </div>
  );
}

const sheet = "group relative flex aspect-[210/297] flex-col overflow-hidden rounded-xl transition-transform duration-500 hover:-translate-y-1.5";

// Notes of one topic, in the proportions of an A4 page: the first page of the
// scans, or a dark page with the topic's object until they are ready
function Sheet({ topic }: { topic: Topic }) {
  const cover = notesOf(topic.slug)?.pages[0];
  return (
    <Link href={`${topicHref(topic)}#notatki`} className={`${sheet} border border-line bg-surface p-4 sm:p-5`}>
      {cover ? (
        <Image src={cover} alt="" fill sizes="(min-width: 1280px) 260px, (min-width: 640px) 30vw, 46vw" className="object-cover object-top" />
      ) : (
        <span className="absolute inset-x-0 top-1/2 -translate-y-[58%] opacity-45 transition-opacity duration-500 group-hover:opacity-100">
          <Artefact name={topic.slug} sizes="260px" motion="still" isShared={false} />
        </span>
      )}
      <span className={`relative flex items-center justify-between text-sm tabular-nums ${cover ? "invisible" : "text-faint"}`}>
        {moduleNumber(topic)}
        <Light isOn={false} className="size-2" />
      </span>
      <span className={`relative mt-auto ${cover ? "-mx-4 -mb-4 bg-linear-to-t from-background from-40% p-4 pt-14 sm:-mx-5 sm:-mb-5 sm:p-5 sm:pt-16" : ""}`}>
        <span className="block text-lg leading-tight font-semibold tracking-[-0.02em] text-balance">{shortName(topic)}</span>
        <span className="mt-1 block text-sm text-faint">{cover ? "otwórz" : "w drodze"}</span>
      </span>
    </Link>
  );
}

// The one sheet that is ready from day one, because everybody gets it at the exam
function FormulaSheet() {
  return (
    <div className={`${sheet} justify-between bg-foreground p-4 text-ink sm:p-5 lg:aspect-auto lg:h-full lg:p-9`}>
      <p className="text-sm lg:text-[15px]">z CKE</p>
      <div>
        <h2 className="headline text-[1.6rem] lg:text-[clamp(3.4rem,6.4vw,6rem)]">Karta wzorów</h2>
        <p className="mt-2 text-sm leading-snug text-pretty sm:text-[15px] lg:mt-4 lg:max-w-[26rem] lg:text-lg">Tę samą dostaniesz na maturze. Ucz się z nią od początku.</p>
        <p className="mt-4 lg:mt-6">
          <Button href={formulaSheetUrl} look="dark">
            Otwórz PDF
          </Button>
        </p>
      </div>
    </div>
  );
}
