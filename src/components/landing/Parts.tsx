import Link from "next/link";
import Artefact from "@/components/artefacts/Artefact";
import Reveal from "@/components/ui/Reveal";
import SectionTitle from "@/components/ui/SectionTitle";

const parts = [
  {
    name: "filmy",
    title: "Filmy",
    text: "Teoria od zera, a zaraz po niej zadania z prawdziwych matur, rozwiązane krok po kroku.",
    href: "/dzialy",
  },
  {
    name: "notatki",
    title: "Notatki",
    text: "Pisane ręcznie, do przejrzenia na telefonie albo do wydrukowania. Właśnie powstają.",
    href: "/notatki",
  },
  {
    name: "zadania",
    title: "Zadania",
    text: "Lista do każdego działu, a do tego wszystkie arkusze CKE od 2014 roku z odpowiedziami.",
    href: "/zadania",
  },
];

// What every topic consists of: three wide rows, each a link
export default function Parts() {
  return (
    <section className="container-page py-20 sm:py-32">
      <SectionTitle title="Film, notatki, *zadania.*" className="mb-10 sm:mb-14">
        Każdy dział ma te same trzy części, w tej samej kolejności.
      </SectionTitle>
      <ul className="border-b border-line">
        {parts.map((part) => (
          <li key={part.name} className="border-t border-line">
            <Reveal>
              <Link href={part.href} className="group grid items-center gap-x-10 py-8 sm:grid-cols-[1.1fr_1fr_minmax(0,20rem)] sm:py-0">
                <h3 className="headline text-[clamp(3.2rem,8.6vw,8rem)] transition-colors duration-500 group-hover:text-accent">{part.title}</h3>
                <p className="mt-3 max-w-[26rem] text-lg leading-snug text-pretty text-muted sm:mt-0">{part.text}</p>
                <Artefact
                  name={part.name}
                  sizes="(min-width: 640px) 320px, 70vw"
                  motion="still"
                  isShared={false}
                  className="-my-2 w-3/4 transition-transform duration-700 group-hover:scale-105 max-sm:-mb-4 max-sm:ml-auto sm:-my-6 sm:w-full"
                />
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
