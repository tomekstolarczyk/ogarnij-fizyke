import type { Metadata } from "next";
import Contents from "@/components/guide/Contents";
import { DaysLeft } from "@/components/landing/Countdown";
import Button from "@/components/ui/Button";
import PageHeader from "@/components/ui/PageHeader";
import Prose from "@/components/ui/Prose";
import SectionTitle from "@/components/ui/SectionTitle";
import { ckeLinks, matura } from "@/data/matura";
import { getPageContent } from "@/lib/content";
import { sectionsOf } from "@/lib/slug";

// Worded like what people type into Google
export const metadata: Metadata = {
  title: `Matura z fizyki ${matura.year}: wszystko, co musisz wiedzieć`,
  description: `Kiedy jest matura z fizyki ${matura.year}, jak wygląda arkusz, za co są punkty, jaki kalkulator możesz mieć, karta wzorów i jak się przygotować.`,
  alternates: { canonical: "/matura-2027" },
};

const facts = [
  { number: matura.day, text: `${matura.weekday}, godzina ${matura.time}` },
  { number: `${matura.durationMinutes} minut`, text: "na cały arkusz" },
  { number: `${matura.maxPoints} punktów`, text: `za ${matura.tasks} zadania` },
  { number: matura.results, text: "wyniki" },
];

// The matura guide, meant to be found on Google and to send people on to the
// course. The long text is Tomek's, in src/content/pages/matura-2027.md.
export default function MaturaPage() {
  const guide = getPageContent("matura-2027");
  const sections = [...sectionsOf(guide), { id: "cke", title: "Oficjalne materiały CKE" }];

  return (
    <>
      <PageHeader title={`Matura z fizyki *${matura.year}.*`}>
        <p>
          Wszystko, co musisz wiedzieć, na jednej stronie. Zostało Ci <DaysLeft className="font-semibold text-foreground" />.
        </p>
      </PageHeader>

      <dl className="container-page grid grid-cols-2 gap-x-6 gap-y-8 sm:gap-x-10 lg:grid-cols-4">
        {facts.map((fact) => (
          <div key={fact.number} className="flex flex-col border-t border-line-strong pt-4">
            <dt className="order-2 mt-2 text-[15px] text-muted">{fact.text}</dt>
            <dd className="headline text-[clamp(1.7rem,3.5vw,3.2rem)] whitespace-nowrap">{fact.number}</dd>
          </div>
        ))}
      </dl>

      <div className="container-page mt-20 grid gap-x-16 gap-y-12 sm:mt-28 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <nav aria-label="Spis treści">
          {/* On phones the list is folded, on wide screens it follows the text */}
          <details className="border-y border-line-strong lg:hidden">
            <summary className="flex min-h-14 items-center justify-between font-semibold">Spis treści</summary>
            <div className="pb-4">
              <Contents sections={sections} />
            </div>
          </details>
          <div className="sticky top-24 max-lg:hidden">
            <Contents sections={sections} />
          </div>
        </nav>
        <article>
          <Prose markdown={guide} />
        </article>
      </div>

      <section id="cke" className="container-page scroll-mt-20 pt-24 sm:pt-36">
        <SectionTitle title="Prosto ze *źródła.*" className="mb-10 sm:mb-14">
          Oficjalne strony i pliki CKE. Jeśli coś się zmieni, tam będzie najpierw.
        </SectionTitle>
        <ul className="border-b border-line">
          {ckeLinks.map((link) => (
            <li key={link.href} className="border-t border-line">
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid items-baseline gap-x-10 gap-y-1.5 py-6 sm:grid-cols-[1.1fr_1fr]"
              >
                <span className="headline text-[clamp(1.6rem,3vw,2.5rem)] transition-colors duration-500 group-hover:text-accent">{link.title}</span>
                <span className="text-lg leading-snug text-pretty text-muted">{link.description}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page py-24 text-center sm:py-40">
        <h2 className="headline text-[clamp(3rem,9.4vw,9rem)]">
          Dobra, teraz <span className="accent-serif">fizyka.</span>
        </h2>
        <p className="mt-10">
          <Button href="/dzialy/kinematyka" size="lg">
            Zacznij od kinematyki
          </Button>
        </p>
      </section>
    </>
  );
}
